// Puente: la interfaz fue hecha para pywebview (window.pywebview.api.metodo(...)); aquí cada llamada va a Rust.
(function () {
  const call = (name, args) => window.__TAURI__.core.invoke("api_call", { name, args });
  const api = new Proxy({}, { get: (_, name) => (...args) => call(String(name), args) });
  window.pywebview = { api };
  const fire = () => window.dispatchEvent(new Event("pywebviewready"));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(fire, 0));
  else setTimeout(fire, 0);
})();
