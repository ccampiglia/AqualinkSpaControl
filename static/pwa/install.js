// "Add to your phone" support for the guest and admin pages.
// Usage: SpaInstall.init({ scope: "/guest", appName: "Spa Control" }) — then any element with
// class "install-btn" becomes an install button. Buttons stay hidden when the page is already
// running as an installed app, or when this browser can't install it.
(function () {
  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isIOSSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  const isAndroid = /Android/.test(ua);
  let deferredPrompt = null;
  let appName = "this app";

  function buttons() { return document.querySelectorAll(".install-btn"); }
  function setVisible(show) { for (const b of buttons()) b.classList.toggle("hidden", !show); }
  function canOffer() { return !isStandalone() && (deferredPrompt || isIOS || isAndroid); }

  function el(tag, text, cls) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function showSheet(title, steps, note) {
    const overlay = el("div", null, "install-overlay");
    const sheet = el("div", null, "install-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", title);
    const head = el("div", null, "install-head");
    const icon = el("img"); icon.src = document.querySelector('link[rel="apple-touch-icon"]').href; icon.alt = "";
    head.append(icon, el("h2", title));
    const list = el("ol");
    for (const s of steps) {
      const li = el("li");
      li.append(document.createTextNode(s.text));
      if (s.glyph) li.append(" ", el("span", s.glyph, "install-glyph"));
      list.append(li);
    }
    const close = el("button", "Got it", "full");
    const dismiss = () => overlay.remove();
    close.addEventListener("click", dismiss);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) dismiss(); });
    document.addEventListener("keydown", function onKey(e) {
      if (e.key === "Escape") { dismiss(); document.removeEventListener("keydown", onKey); }
    });
    sheet.append(head, list);
    if (note) sheet.append(el("p", note, "muted"));
    sheet.append(close);
    overlay.append(sheet);
    document.body.append(overlay);
    close.focus();
  }

  async function onClick() {
    if (deferredPrompt) {
      const p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      const choice = await p.userChoice.catch(() => null);
      if (choice && choice.outcome === "accepted") setVisible(false);
      return;
    }
    if (isIOS) {
      showSheet(`Add ${appName} to your Home Screen`, [
        { text: isIOSSafari ? "Tap the Share button at the bottom of Safari" : "Tap the Share button in your browser", glyph: "⬆︎" },
        { text: "Scroll down and tap “Add to Home Screen”", glyph: "⊞" },
        { text: "Tap “Add” in the top-right corner" },
      ], `${appName} will appear on your Home Screen with the Sunshine Villa logo and open full-screen like an app.`);
      return;
    }
    showSheet(`Add ${appName} to your phone`, [
      { text: "Tap the browser menu in the top-right corner", glyph: "⋮" },
      { text: "Tap “Install app” or “Add to Home screen”" },
      { text: "Tap “Install” or “Add” to confirm" },
    ], `${appName} will appear on your Home screen with the Sunshine Villa logo.`);
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setVisible(canOffer());
  });
  window.addEventListener("appinstalled", () => { deferredPrompt = null; setVisible(false); });

  window.SpaInstall = {
    init(opts) {
      appName = opts.appName || appName;
      for (const b of buttons()) b.addEventListener("click", onClick);
      setVisible(canOffer());
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register(opts.scope + "/sw.js", { scope: opts.scope }).catch(() => {});
      }
    },
  };
})();
