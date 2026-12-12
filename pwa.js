
(() => {
  "use strict";

  if (window.__MALI_PWA_READY__) return;
  window.__MALI_PWA_READY__ = true;

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  let deferredPrompt = null;

  const style = document.createElement("style");
  style.textContent = `
    #maliInstallButton {
      position: fixed;
      z-index: 99998;
      bottom: calc(18px + env(safe-area-inset-bottom));
      left: 16px;
      border: 0;
      border-radius: 14px;
      padding: 13px 18px;
      background: #102b49;
      color: white;
      font: 700 14px system-ui;
      cursor: pointer;
      box-shadow: 0 6px 22px #0002;
    }

    #maliInstallOverlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: #0008;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: system-ui;
    }

    #maliInstallPanel {
      width: min(390px, 100%);
      background: white;
      color: #102b49;
      border-radius: 20px;
      padding: 22px;
      direction: rtl;
    }

    #maliInstallPanel h2 {
      margin: 0 0 10px;
    }

    #maliInstallPanel p {
      line-height: 1.8;
    }

    #maliInstallPanel button {
      border: 0;
      border-radius: 12px;
      padding: 11px 16px;
      background: #102b49;
      color: white;
      cursor: pointer;
      margin-top: 10px;
    }

    #maliInstallPanel .muted {
      background: #eef2f6;
      color: #102b49;
    }
  `;

  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "maliInstallButton";
  button.textContent = "تثبيت تطبيق مالي";
  button.hidden = standalone;
  document.body.appendChild(button);

  const overlay = document.createElement("div");
  overlay.id = "maliInstallOverlay";

  overlay.innerHTML = `
    <section id="maliInstallPanel" role="dialog" aria-modal="true">
      <h2>تثبيت تطبيق مالي</h2>
      <div id="maliInstallInstructions"></div>
      <button id="maliInstallConfirm">حسناً</button>
      <button id="maliInstallClose" class="muted">إغلاق</button>
    </section>
  `;

  document.body.appendChild(overlay);

  const instructions =
    overlay.querySelector("#maliInstallInstructions");

  function close() {
    overlay.style.display = "none";
  }

  overlay.querySelector("#maliInstallClose")
    .addEventListener("click", close);

  overlay.querySelector("#maliInstallConfirm")
    .addEventListener("click", close);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) close();
  });

  function showHelp() {
    if (isIOS) {
      instructions.innerHTML = `
        <p>لتثبيت مالي على الآيفون أو الآيباد:</p>
        <p>1. افتح الموقع باستخدام Safari.</p>
        <p>2. اضغط زر المشاركة.</p>
        <p>3. اختر إضافة إلى الشاشة الرئيسية.</p>
        <p>4. اضغط إضافة.</p>
      `;
    } else {
      instructions.innerHTML = `
        <p>افتح قائمة المتصفح.</p>
        <p>اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.</p>
        <p>ثم اضغط تثبيت.</p>
      `;
    }

    overlay.style.display = "flex";
  }

  button.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();

      try {
        await deferredPrompt.userChoice;
      } catch (_) {}

      deferredPrompt = null;
      button.hidden = true;
    } else {
      showHelp();
    }
  });

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;

    if (!standalone) button.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    button.hidden = true;
    deferredPrompt = null;
  });

  if (isIOS && !standalone) {
    button.textContent = "طريقة تثبيت مالي";
  }

  if ("serviceWorker" in navigator &&
      /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .catch(error => console.warn(error));
    });
  }
})();
