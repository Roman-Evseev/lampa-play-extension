(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function addStyle() {
    if (document.getElementById("lampa-play-extension-style")) return;

    var style = document.createElement("style");
    style.id = "lampa-play-extension-style";
    style.textContent =
      ".lampa-play-extension-btn{" +
      "display:inline-flex;align-items:center;justify-content:center;" +
      "height:3.4em;padding:0 1.2em;margin-left:.6em;border-radius:.6em;" +
      "font-size:1em;font-weight:600;letter-spacing:.02em;cursor:pointer;" +
      "background:#2ecc71;color:#fff;border:0;outline:none;" +
      "}" +
      ".lampa-play-extension-btn:hover{filter:brightness(1.05)}" +
      ".lampa-play-extension-btn:active{transform:translateY(1px)}";

    document.head.appendChild(style);
  }

  function getActionsContainer() {
    return (
      document.querySelector(".full-start-new__buttons") ||
      document.querySelector(".full-start__buttons") ||
      document.querySelector(".full-start__actions")
    );
  }

  function findNativePlayButton(container) {
    var buttons = container.querySelectorAll("button, .button, .full-start__button, .full-start-new__button");
    for (var i = 0; i < buttons.length; i++) {
      var el = buttons[i];
      if (el.classList.contains("lampa-play-extension-btn")) continue;

      var text = (el.textContent || "").trim().toLowerCase();
      if (/^play$|watch|смотреть|воспроизвести|трейлер/.test(text)) return el;

      var iconClass = (el.className || "").toLowerCase();
      if (iconClass.indexOf("play") !== -1 || iconClass.indexOf("watch") !== -1) return el;
    }
    return null;
  }

  function injectButton() {
    var container = getActionsContainer();
    if (!container) return;
    if (container.querySelector(".lampa-play-extension-btn")) return;

    var btn = document.createElement("button");
    btn.className = "lampa-play-extension-btn selector";
    btn.type = "button";
    btn.textContent = "Play";

    btn.addEventListener("click", function () {
      var nativeBtn = findNativePlayButton(container);
      if (nativeBtn) {
        nativeBtn.click();
        return;
      }

      if (window.Lampa && Lampa.Noty && typeof Lampa.Noty.show === "function") {
        Lampa.Noty.show("Не нашёл стандартную кнопку просмотра в карточке");
      } else {
        console.warn("Lampa Play extension: native play button not found");
      }
    });

    container.appendChild(btn);
  }

  function runObserver() {
    addStyle();
    injectButton();

    var observer = new MutationObserver(function () {
      injectButton();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("hashchange", function () {
      setTimeout(injectButton, 50);
      setTimeout(injectButton, 300);
    });
  }

  ready(function () {
    if (window.Lampa && Lampa.Listener && typeof Lampa.Listener.follow === "function") {
      Lampa.Listener.follow("app", function (e) {
        if (e && e.type === "ready") runObserver();
      });
      return;
    }
    runObserver();
  });
})();
