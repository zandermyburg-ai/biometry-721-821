/* Nanette Christie's Biometry 721/821: in-app password screen. Only a salted SHA-256 hash is stored here. */
(function () {
  var HASH = "90e1948ee0d58d4b8e51e1f278f6ca1ea228f2a1a8383494c38fd855536e00f6", SALT = "biometry-721-821:", KEY = "biometryUnlock";
  var root = document.documentElement;
  if (window.BIOMETRY_GATE && window.BIOMETRY_GATE.enabled === false) return;
  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}
  root.classList.add("pwLocked");
  var st = document.createElement("style");
  st.textContent = "html.pwLocked body>*:not(#pwGate){display:none!important}" +
    "#pwGate{position:fixed;inset:0;z-index:3000;background:#1f2d3d;display:flex;align-items:center;justify-content:center;font:16px system-ui,sans-serif}" +
    "#pwGate .in{background:#fff;color:#222;border-radius:10px;padding:1.6rem 1.8rem;width:min(26rem,90%);text-align:center}" +
    "#pwGate input{width:100%;font:inherit;padding:.5rem;margin:.8rem 0;border:1px solid #bbb;border-radius:6px}" +
    "#pwGate button{font:inherit;padding:.5rem 1.2rem;border:0;border-radius:6px;background:#1f2d3d;color:#fff;cursor:pointer}" +
    "#pwErr{color:#b00;min-height:1.2em;margin-top:.5rem}";
  document.head.appendChild(st);
  function sha(t) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    });
  }
  function mount() {
    var g = document.createElement("div");
    g.id = "pwGate";
    g.innerHTML = '<form class="in"><h2 style="margin:0 0 .3rem">Nanette Christie&#39;s Biometry 721/821</h2><div>Enter the course password you were sent.</div>' +
      '<input id="pwIn" type="password" autocomplete="current-password" aria-label="Course password"><button type="submit">Open</button><div id="pwErr"></div>' +
      '<div style="font-size:.8rem;color:#666;margin-top:.8rem">Dr Nanette Christie and Prof Zander Myburg, Stellenbosch University</div></form>';
    document.body.appendChild(g);
    var inp = g.querySelector("#pwIn"); inp.focus();
    g.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      sha(SALT + inp.value.trim()).then(function (h) {
        if (h === HASH) {
          try { localStorage.setItem(KEY, HASH); } catch (x) {}
          g.remove(); root.classList.remove("pwLocked"); window.dispatchEvent(new Event("resize"));
        } else { g.querySelector("#pwErr").textContent = "That password is not right. Please try again."; inp.select(); }
      });
    });
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
