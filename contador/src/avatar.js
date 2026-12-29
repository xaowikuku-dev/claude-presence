/* La dirección de una foto en Discord lleva el ID de la cuenta: hacia fuera solo sale un código cifrado
 * (mismo código para la misma foto, para que se pueda guardar en caché) y la foto la sirve este worker. */
const CDN = /^https:\/\/cdn\.discordapp\.com\/avatars\/(\d+)\/([a-z0-9_]+)\.png(\?size=\d+)?$/i;
const enc = new TextEncoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const keyOf = async (env) => crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("avatar|" + env.IP_SALT)), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function avatarUrl(env, origin, discordUrl) {
  const m = CDN.exec(discordUrl || "");
  if (!m || !env.IP_SALT) return "";
  const text = enc.encode(`${m[1]}/${m[2]}`);
  const iv = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(env.IP_SALT + "|" + discordUrl))).slice(0, 12);
  const out = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyOf(env), text));
  return `${origin}/avatar/${b64(new Uint8Array([...iv, ...out]))}`;
}

export async function avatarRoute(env, token) {
  try {
    const raw = unb64(token);
    const text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, await keyOf(env), raw.slice(12)));
    const r = await fetch(`https://cdn.discordapp.com/avatars/${text}.png?size=64`, { cf: { cacheTtl: 3600 } });
    if (!r.ok) throw 0;
    return new Response(r.body, { headers: { "content-type": "image/png", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
  } catch {
    return new Response("", { status: 404 });
  }
}
