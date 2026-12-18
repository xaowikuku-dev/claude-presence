"""Texto de diagnóstico: qué ve la app ahora mismo."""
import os
import platform
import sys
import time

from . import media
from .detect import transcript_roots, window_list


def build_report(service, cfg: dict, version: str = "") -> str:
    en = (cfg.get("ui") or {}).get("lang") == "en"

    def L(es, eng):
        return eng if en else es

    det = service.detector
    ps = det.process_state(cfg)
    names = []
    for name, pid, path in ps.claude_procs:
        names.append(f"  {name} (PID {pid})  {path or L('(sin acceso a la ruta)', '(path not accessible)')}")
    lines = [
        "FreePresence " + (f"v{version} " if version else "") + "· " + L("diagnóstico", "diagnostics") + "  " + time.strftime("%Y-%m-%d %H:%M:%S"),
        f"Windows {platform.version()} · Python {platform.python_version()} · " + L("instalada", "installed") + f": {bool(getattr(sys, 'frozen', False))}",
        L("Revisión cada", "Check every") + f" {cfg.get('updateSeconds')} s · " + L("ahorro con batería baja", "battery saver") + f": {cfg.get('batterySaver')}"
        + " · " + L("no molestar", "do not disturb") + (f": {cfg.get('dndFrom')}–{cfg.get('dndTo')}" if cfg.get("dndEnabled") else ": " + L("no", "off")),
        L("Juegos con privacidad", "Games with privacy") + f": {len(cfg.get('gamePrivacy') or {})}",
        "",
        L("Presencia activada", "Presence enabled") + f": {cfg['enabled']}",
        L("Discord conectado", "Discord connected") + f": {service.rpc.connected}  {service.rpc.user}",
        L("Application ID en uso", "Application ID in use") + f": {service.cfg.client_id()}",
        "",
        f"Claude Desktop: {ps.desktop}   Claude Code ({L('terminal/extensión', 'terminal/extension')}): {ps.cli}   claude.ai {L('en navegador', 'in browser')}: {ps.web}",
        L("Procesos 'claude':", "'claude' processes:"),
        *(names or ["  " + L("(ninguno)", "(none)")]),
        L("Ventanas con 'Claude':", "Windows with 'Claude':"),
        *([f"  [{pid}] {t}" for pid, t in window_list() if "Claude" in t] or ["  " + L("(ninguna)", "(none)")]),
        "",
        L("Carpetas de transcripts:", "Transcript folders:"),
    ]
    for root, src in transcript_roots(cfg):
        lines.append(f"  [{src}] {root}  {L('existe', 'exists')}={os.path.isdir(root)}")
    items = det.recent_transcripts(cfg, time.time() - 6 * 3600)
    lines.append(L("Archivos modificados en las últimas 6 h", "Files modified in the last 6 h") + f": {len(items)}")
    for path, mt, src, _sub in sorted(items, key=lambda i: i[1], reverse=True)[:5]:
        lines.append(f"  {int(time.time() - mt)} s {L('atrás', 'ago')}  [{src}]  {path}")
    lines.append("")
    try:
        np = media.now_playing(cfg["musicOnly"], cfg.get("musicApps")) if cfg["showMusic"] else None
    except Exception as e:  # pragma: no cover
        np = None
        lines.append(L("Error leyendo la música", "Error reading music") + f": {e}")
    lines.append(L("Música: ", "Music: ") + (f"{np['title']} - {np['artist']}  [{media.platform_name(np.get('platform', 'other'), 'en' if en else 'es')} · {np['app']}]" if np else L("nada sonando (o Windows no lo reporta)", "nothing playing (or Windows doesn't report it)")))
    lines.append("")
    st = det.state(cfg, ps=ps)
    lines.append(L("Resultado: ", "Result: ") + (str(st.as_dict()) if st else L("no se detectó Claude", "Claude not detected")))
    return "\n".join(lines)
