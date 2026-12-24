"""Detección de Claude: procesos, ventanas y transcripts locales."""
import os
import re
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path

import psutil

from . import procs as procs_mod
from . import rustcore

GRACE = 10          # segundos que se tolera actividad reciente sin proceso (Claude recién cerrado)
BROWSERS = {"chrome", "msedge", "firefox", "brave", "opera", "vivaldi", "arc"}
_CLI_RE = re.compile(r"claude-code|\\\.local\\bin\\|\\\.claude\\|node_modules|\\npm\\", re.I)
_DESK_RE = re.compile(r"Anthropic|WindowsApps|\\Claude\\|\\Programs\\claude", re.I)
_NODE_RE = re.compile(r"claude-code|@anthropic-ai[\\/]claude", re.I)
_WEB_RE = re.compile(r"(^|\s[-–—]\s)Claude(\s[-–—]\s|$)")
_SKIP_TITLE_PROCS = BROWSERS | {"explorer", "windowsterminal", "code"}


def format_model(model_id: str) -> str:
    if not model_id:
        return ""
    s = model_id.lower()
    s = re.sub(r"^claude-", "", s)
    s = re.sub(r"\[.*\]$", "", s)
    s = re.sub(r"-\d{8}$", "", s)
    s = re.sub(r"-latest$", "", s)
    fam, nums = "", []
    for p in s.split("-"):
        if re.fullmatch(r"\d{1,2}", p):
            nums.append(p)
        elif re.fullmatch(r"[a-z]+", p) and not fam:
            fam = p.capitalize()
    name = (fam + " " + ".".join(nums)).strip() if nums else fam
    return name or model_id


def read_tail(path, size=524288) -> str:
    with open(path, "rb") as f:
        f.seek(0, os.SEEK_END)
        length = f.tell()
        f.seek(max(0, length - size))
        return f.read().decode("utf-8", errors="ignore")


_MODEL_RE = re.compile(r'"model"\s*:\s*"(claude-[^"]+)"')
_CWD_RE = re.compile(r'"cwd"\s*:\s*"((?:[^"\\]|\\.)*)"')


def parse_tail(text: str):
    """Devuelve (modelo legible, carpeta de trabajo) del final de un transcript."""
    model, cwd = "", ""
    m = _MODEL_RE.findall(text)
    if m:
        model = format_model(m[-1])
    c = _CWD_RE.findall(text)
    if c:
        cwd = c[-1].replace("\\\\", "\\").replace("\\/", "/")
    project = re.split(r"[\\/]", cwd.rstrip("\\/"))[-1] if cwd else ""
    return model, project


def window_list():
    """[(pid, título)] de ventanas visibles (solo Windows)."""
    if sys.platform != "win32":
        return []
    f = rustcore.get("window_list")
    if f:
        try:
            r = f()
            rustcore.ok("window_list")
            return r
        except Exception:
            rustcore.failed("window_list")
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.windll.user32
    out = []
    proc_t = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

    def cb(hwnd, _):
        if user32.IsWindowVisible(hwnd):
            n = user32.GetWindowTextLengthW(hwnd)
            if n:
                buf = ctypes.create_unicode_buffer(n + 1)
                user32.GetWindowTextW(hwnd, buf, n + 1)
                pid = wintypes.DWORD()
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                out.append((pid.value, buf.value))
        return True

    user32.EnumWindows(proc_t(cb), 0)
    return out


@dataclass
class ProcState:
    desktop: bool = False
    cli: bool = False
    web: bool = False
    claude_procs: list = field(default_factory=list)

    @property
    def alive(self) -> bool:
        return self.desktop or self.cli or self.web


@dataclass
class Candidate:
    source: str
    score: float
    status: str
    model: str = ""
    project: str = ""
    subagents: int = 0
    sessions: int = 0
    when: float = 0.0

    def as_dict(self):
        return {"source": self.source, "status": self.status, "model": self.model,
                "project": self.project, "subagents": self.subagents, "sessions": self.sessions}


def transcript_roots(cfg: dict, env=None):
    env = env if env is not None else os.environ
    roots = []
    home = env.get("USERPROFILE") or str(Path.home())
    if env.get("CLAUDE_CONFIG_DIR"):
        roots.append((os.path.join(env["CLAUDE_CONFIG_DIR"], "projects"), "code"))
    roots.append((os.path.join(home, ".claude", "projects"), "code"))
    appdata_dirs = []
    if env.get("APPDATA"):
        appdata_dirs.append(os.path.join(env["APPDATA"], "Claude"))
    local = env.get("LOCALAPPDATA")
    if local:
        pk = os.path.join(local, "Packages")
        try:
            for d in os.listdir(pk):
                if d.startswith("Claude_"):
                    appdata_dirs.append(os.path.join(pk, d, "LocalCache", "Roaming", "Claude"))
        except OSError:
            pass
    for a in appdata_dirs:
        roots.append((os.path.join(a, "local-agent-mode-sessions"), "work"))
        roots.append((os.path.join(a, "claude-code-sessions"), "code"))
    for x in str(cfg.get("extraPaths") or "").split(";"):
        if x.strip():
            roots.append((x.strip(), "code"))
    return roots


def iter_jsonl(root):
    stack = [root]
    while stack:
        d = stack.pop()
        try:
            with os.scandir(d) as it:
                for e in it:
                    try:
                        if e.is_dir(follow_symlinks=False):
                            stack.append(e.path)
                        elif e.name.endswith(".jsonl"):
                            yield e
                    except OSError:
                        continue
        except OSError:
            continue


def _short(name: str) -> str:
    name = (name or "").lower()
    return name[:-4] if name.endswith(".exe") else name


def classify(procs, wins, cfg: dict) -> ProcState:
    """Decide qué Claude está abierto de verdad.

    procs: [(pid, ppid, nombre, ruta, cmdline)]; wins: [(pid, título)] de ventanas visibles.
    La app de escritorio solo cuenta si tiene una ventana visible: al cerrarla se queda en
    segundo plano (bandeja, Remote Control…) y eso no es «Claude abierto». Las sesiones de
    Claude Code que lanza la propia app (pestaña Code, Remote Control) cuelgan de ella y
    siguen la misma regla; un Claude Code de terminal cuenta siempre.
    """
    ps = ProcState()
    win_pids = {pid for pid, _ in wins}
    names, parent, desk_pids, cli_pids = {}, {}, set(), []
    for pid, ppid, name, path, cmdline in procs:
        name = _short(name)
        names[pid] = name
        parent[pid] = ppid
        if name.startswith(("claudepresence", "freepresence")):    # la propia app (nombre nuevo y antiguo)
            continue
        if name.startswith("claude"):
            ps.claude_procs.append((name, pid, path))
            if _CLI_RE.search(path):
                cli_pids.append(pid)
            elif _DESK_RE.search(path) or pid in win_pids:
                desk_pids.add(pid)
            else:
                cli_pids.append(pid)
        elif name == "node" and _NODE_RE.search(" ".join(cmdline)):
            cli_pids.append(pid)
    desk_visible = bool(desk_pids & win_pids)
    if not desk_visible:
        for pid, title in wins:
            if names.get(pid, "") not in _SKIP_TITLE_PROCS and title == "Claude":
                desk_visible = True
                break
    ps.desktop = desk_visible

    def under_desktop(pid):
        seen = set()
        cur = parent.get(pid, 0)
        while cur and cur not in seen and len(seen) < 8:
            if cur in desk_pids:
                return True
            seen.add(cur)
            cur = parent.get(cur, 0)
        return False

    for pid in cli_pids:
        if under_desktop(pid):
            if desk_visible:
                ps.cli = True
        else:
            ps.cli = True
    if cfg.get("detectWeb"):
        for pid, title in wins:
            if names.get(pid, "") in BROWSERS and _WEB_RE.search(title):
                ps.web = True
                break
    return ps


class Detector:
    def __init__(self, roots_fn=transcript_roots):
        self._roots_fn = roots_fn
        self._info_cache = {}
        self.last_activity_ts = 0.0     # mtime del transcript más reciente visto
        self.last_alive_ts = 0.0

    # ---- procesos ----
    def process_state(self, cfg: dict) -> ProcState:
        snap = procs_mod.snapshot()
        procs_mod.prune(snap)
        procs = []
        for pid, ppid, name in snap:
            short = _short(name)
            path, cmd = "", []
            if short.startswith("claude") and not short.startswith(("claudepresence",)):
                path = procs_mod.exe_of(pid, name)               # solo los procesos que importan se abren
            elif short == "node":
                cmd = procs_mod.cmdline_of(pid)
            procs.append((pid, ppid, name, path, cmd))
        ps = classify(procs, window_list(), cfg)
        if ps.alive:
            self.last_alive_ts = time.time()
        return ps

    # ---- transcripts ----
    def recent_transcripts(self, cfg: dict, min_ts: float):
        items = []
        for root, source in self._roots_fn(cfg):
            if not os.path.isdir(root):
                continue
            for e in iter_jsonl(root):
                try:
                    mt = e.stat().st_mtime
                except OSError:
                    continue
                if mt > min_ts:
                    items.append((e.path, mt, source, f"{os.sep}subagents{os.sep}" in e.path))
        return items

    def transcript_info(self, path: str, mtime: float):
        c = self._info_cache.get(path)
        if c and c[0] == mtime:
            return c[1], c[2]
        try:
            model, project = parse_tail(read_tail(path))
        except OSError:
            model, project = "", ""
        if len(self._info_cache) > 200:
            self._info_cache.clear()
        self._info_cache[path] = (mtime, model, project)
        return model, project

    # ---- estado completo ----
    def state(self, cfg: dict, now=None, ps: ProcState | None = None):
        now = time.time() if now is None else now
        ps = ps or self.process_state(cfg)
        items = self.recent_transcripts(cfg, now - 6 * 3600)
        idle = cfg["idleSeconds"]
        any_proc = ps.desktop or ps.cli
        cands = []
        newest_any = 0.0
        for src in ("code", "work"):
            if not cfg.get("detectCode" if src == "code" else "detectWork"):
                continue
            mine = [i for i in items if i[2] == src]
            main = sorted((i for i in mine if not i[3]), key=lambda i: i[1], reverse=True)
            age = now - main[0][1] if main else 1e9
            subs = [i for i in mine if i[3] and now - i[1] <= idle]
            if main:
                newest_any = max(newest_any, main[0][1])
            active = age <= idle or bool(subs)
            if not any_proc and now - self.last_alive_ts > GRACE:
                # Claude cerrado: los transcripts no cuentan (las sesiones en segundo plano,
                # como Remote Control, los siguen escribiendo aunque no haya nada abierto)
                active = False
            recent = age <= 600
            if src == "code":
                present = active or ps.cli or (ps.desktop and recent)
            else:
                present = active or (ps.desktop and recent)
            if not present:
                continue
            model = project = ""
            if main:
                model, project = self.transcript_info(main[0][0], main[0][1])
            if active:
                score, status = 4, "working"
            elif recent:
                score, status = 3, "idle"
            else:
                score, status = 2, "idle"
            sessions = sum(1 for i in main if now - i[1] <= 600)
            cands.append(Candidate(src, score, status, model, project, len(subs), sessions,
                                   main[0][1] if main else 0.0))
        if cfg.get("detectDesktop") and ps.desktop:
            cands.append(Candidate("desktop", 1, "open"))
        if ps.web:
            cands.append(Candidate("web", 1.5, "open"))
        if newest_any:
            self.last_activity_ts = max(self.last_activity_ts, newest_any)
        if not cands:
            return None
        return max(cands, key=lambda c: (c.score, c.when))
