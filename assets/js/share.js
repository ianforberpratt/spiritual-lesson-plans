// Share buttons for "this week's idea for Sunday School teachers"
// (scripts/build-this-week.pl writes the buttons and the wording).
//
// On phones, the native share sheet. Elsewhere, a small menu: copy, email,
// text, WhatsApp, Facebook. Those are plain links opened only when the
// visitor picks one; nothing third-party loads, nothing is tracked or stored.
//
// Also keeps the label honest: once the featured Sunday has passed, "This
// week" reads "Recent" until the next week's file is published.
(function () {
  "use strict";
  if (window.__slpShare) return; // the script can be included more than once per page
  window.__slpShare = true;

  /* ---------- "This week" vs "Recent" ---------- */
  function relabel() {
    var now = new Date();
    Array.prototype.forEach.call(document.querySelectorAll("[data-week-sunday]"), function (el) {
      var p = (el.getAttribute("data-week-sunday") || "").split("-");
      if (p.length !== 3) return;
      // The day after the Sunday, local time.
      var after = new Date(+p[0], +p[1] - 1, +p[2] + 1);
      if (now >= after) {
        Array.prototype.forEach.call(el.querySelectorAll("[data-week-label]"), function (l) {
          l.textContent = "Recent";
        });
      }
    });
  }

  /* ---------- Menu ---------- */
  var menu = null, openFor = null;

  function close() {
    if (menu) { menu.remove(); menu = null; }
    if (openFor) { openFor.setAttribute("aria-expanded", "false"); openFor.focus(); openFor = null; }
  }

  function item(label, href, onClick) {
    var a = document.createElement(href ? "a" : "button");
    a.className = "share-menu-item";
    a.textContent = label;
    if (href) {
      a.href = href;
      if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
      a.addEventListener("click", function () { window.setTimeout(close, 50); });
    } else {
      a.type = "button";
      a.addEventListener("click", onClick);
    }
    return a;
  }

  function copy(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { window.prompt("Copy this link:", text); }
      ta.remove();
    }
  }

  function openMenu(btn, title, text, url) {
    close();
    var full = text + " " + url;
    var enc = encodeURIComponent;
    menu = document.createElement("div");
    menu.className = "share-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Share options");

    var copyBtn = item("Copy link and message", null, function () {
      copy(full, function () {
        copyBtn.textContent = "Copied ✔";
        window.setTimeout(close, 1100);
      });
    });
    menu.appendChild(copyBtn);
    menu.appendChild(item("Email", "mailto:?subject=" + enc(title) + "&body=" + enc(full)));
    menu.appendChild(item("Text message", "sms:?&body=" + enc(full)));
    menu.appendChild(item("WhatsApp", "https://wa.me/?text=" + enc(full)));
    menu.appendChild(item("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + enc(url)));

    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect();
    var top = r.bottom + window.scrollY + 8;
    var left = Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - menu.offsetWidth - 12);
    menu.style.top = top + "px";
    menu.style.left = Math.max(12, left) + "px";

    openFor = btn;
    btn.setAttribute("aria-expanded", "true");
    menu.querySelector(".share-menu-item").focus();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-share]");
    if (btn) {
      e.preventDefault();
      var title = btn.getAttribute("data-share-title") || document.title;
      var text = btn.getAttribute("data-share-text") || "";
      var url = btn.getAttribute("data-share-url") || location.href;
      var touch = window.matchMedia("(pointer: coarse)").matches;
      if (navigator.share && touch) {
        navigator.share({ title: title, text: text, url: url }).catch(function () {});
        return;
      }
      if (openFor === btn) { close(); return; }
      openMenu(btn, title, text, url);
      return;
    }
    if (menu && !menu.contains(e.target)) close();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu) close();
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-share]"), function (b) {
    b.setAttribute("aria-haspopup", "true");
    b.setAttribute("aria-expanded", "false");
  });
  relabel();
})();
