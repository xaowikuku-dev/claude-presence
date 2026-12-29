/** Lo que no va a la base: quién está conectado, qué hace y los chats temporales. Todo vive solo en memoria. */
const TTL = 150e3;        // sin señales en 2,5 min = desconectado (un corte breve no borra nada)
const MAX_MSG = 60;

export class Hub {
  constructor() {
    this.live = new Map();   // fid -> {now, bg, ts}
    this.chats = new Map();  // "a|b" -> {msgs: [{f, m, t}], seen: {fid: n}}
  }
  key(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }
  on(fid) { const x = this.live.get(fid); return x && Date.now() - x.ts < TTL ? x : null; }
  drop(fid) {
    this.live.delete(fid);
    for (const k of this.chats.keys()) if (k.split("|").includes(fid)) this.chats.delete(k);
  }
  async fetch(request) {
    const b = await request.json();
    for (const [fid, x] of this.live) if (Date.now() - x.ts >= TTL) this.drop(fid);
    let out = { ok: true };
    if (b.op === "beat") this.live.set(b.fid, { now: b.now, bg: b.bg, ts: Date.now() });
    else if (b.op === "bye") this.drop(b.fid);
    else if (b.op === "cut") this.chats.delete(this.key(b.fid, b.other));
    else if (b.op === "send") {
      if (!this.on(b.other) || !this.on(b.fid)) out = { ok: false, err: "offline" };
      else {
        const k = this.key(b.fid, b.other), c = this.chats.get(k) || { msgs: [], seen: {} };
        const last = c.msgs.filter((m) => m.f === b.fid).slice(-5);
        if (last.length === 5 && Date.now() - last[0].t < 10e3) out = { ok: false, err: "slow" };
        else {
          c.msgs.push({ f: b.fid, m: b.m, t: Date.now() });
          if (c.msgs.length > MAX_MSG) c.msgs.shift();
          c.seen[b.fid] = c.msgs.length;
          this.chats.set(k, c);
        }
      }
    }
    if (b.op === "chat" || (b.op === "send" && out.ok)) {
      const c = this.chats.get(this.key(b.fid, b.other)) || { msgs: [], seen: {} };
      if (b.read !== false) c.seen[b.fid] = c.msgs.length;
      out = { ok: true, msgs: c.msgs.map((m) => ({ mine: m.f === b.fid, m: m.m })), seen: (c.seen[b.other] || 0) >= c.msgs.length, online: !!this.on(b.other) };
    }
    if (b.op === "beat" || b.op === "list") {
      out.friends = {};
      for (const f of b.of || []) {
        const x = this.on(f), c = this.chats.get(this.key(b.fid, f));
        const unread = c ? c.msgs.slice(c.seen[b.fid] || 0).filter((m) => m.f === f).length : 0;
        if (x || unread) out.friends[f] = { on: !!x, now: x?.now || null, bg: x?.bg || "", unread };
      }
    }
    return new Response(JSON.stringify(out), { headers: { "content-type": "application/json" } });
  }
}
