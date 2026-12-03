// /workshop interest form. Posts JSON to /api/workshop-interest and swaps in
// a thank-you. Without JS the form posts normally and the function redirects
// back to /workshop?thanks=1, which this script (or the CSS-free fallback
// below) turns into the same thank-you. Nothing is stored in the browser.
(function () {
  "use strict";
  var form = document.querySelector("[data-ws-form]");
  var thanks = document.querySelector("[data-ws-thanks]");
  var msg = document.querySelector("[data-ws-msg]");
  if (!form || !thanks) return;

  function showThanks() {
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  }

  var params = new URLSearchParams(location.search);
  if (params.get("thanks") === "1") showThanks();
  if (params.get("error") === "1" && msg) msg.textContent = "That didn’t go through. Please check your name, email and the 18+ box, then try again.";

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    msg.textContent = "";
    var fd = new FormData(form);
    var name = (fd.get("name") || "").trim();
    var email = (fd.get("email") || "").trim();
    if (!name) { msg.textContent = "Please add your name."; form.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "That email address doesn’t look right."; form.email.focus(); return; }
    if (!form.adult.checked) { msg.textContent = "This workshop is for adults, so please confirm you’re 18 or older."; form.adult.focus(); return; }

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Sending…";

    fetch("/api/workshop-interest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        email: email,
        interest: fd.getAll("interest"),
        role: fd.get("role") || "",
        where: fd.get("where") || "",
        note: fd.get("note") || "",
        adult: true,
        hp: fd.get("hp") || ""
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) throw new Error(data.error || "Could not send that just now.");
        showThanks();
      });
    }).catch(function (err) {
      msg.textContent = (err && err.message ? err.message : "Could not send that just now.") + " You can also use the Feedback button to reach us.";
      btn.disabled = false;
      btn.textContent = "Count me in";
    });
  });
})();
