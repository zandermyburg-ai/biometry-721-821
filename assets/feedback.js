/* Zander's Feedback and requests bar (Biometry 721/821). No secrets here. */
(function () {
  var APP = "Nanette Christie's Biometry 721/821", SLUG = "biometry-721-821", VERSION = "V1.4";
  var REPO = "https://github.com/zandermyburg-ai/app-feedback/issues/new";
  var KEY = "biometryFeedbackLog", MAILKEY = "biometryFeedbackMail";
  var DEFAULT_MAIL = "zandermyburg@sun.ac.za";
  function tabName() {
    var h = document.querySelector("h1.title, h1");
    return (h ? h.textContent.trim() : document.title) + " (" + location.pathname.replace(/^.*biometry-721-821/, "") + ")";
  }
  var css = document.createElement("style");
  css.textContent =
    "#fbBar{position:fixed;left:0;right:0;bottom:0;z-index:2000;background:#1f2d3d;color:#fff;display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;padding:.35rem .5rem;font:14px system-ui,sans-serif}" +
    "#fbBar button,#fbBox button{background:#fff;color:#1f2d3d;border:0;border-radius:4px;padding:.3rem .7rem;font:inherit;cursor:pointer}" +
    "body{padding-bottom:3rem}" +
    "#fbBox{position:fixed;inset:0;z-index:2001;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;font:14px system-ui,sans-serif}" +
    "#fbBox .in{background:#fff;color:#222;max-width:34rem;width:92%;border-radius:8px;padding:1rem 1.2rem;max-height:90vh;overflow:auto}" +
    "#fbBox label{display:block;margin:.5rem 0 .2rem;font-weight:600}#fbBox select,#fbBox textarea,#fbBox input{width:100%;font:inherit;padding:.35rem;border:1px solid #bbb;border-radius:4px}" +
    "#fbBox .row{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem}#fbBox .row button{background:#1f2d3d;color:#fff}" +
    "#fbBox details{margin-top:.8rem}#fbMsg{margin-top:.5rem;color:#2a6}" +
    "@media print{#fbBar,#fbBox{display:none!important}body{padding-bottom:0}}";
  document.head.appendChild(css);
  var bar = document.createElement("div");
  bar.id = "fbBar";
  bar.innerHTML = '<button data-t="Change this tab">Request a change to this tab</button><button data-t="New tab">Request a new tab</button><button data-t="Feedback">Feedback and requests</button>';
  var box = document.createElement("div");
  box.id = "fbBox";
  box.innerHTML = '<div class="in" role="dialog" aria-label="Feedback and requests"><h3 style="margin-top:0">Feedback and requests</h3>' +
    '<div id="fbTab" style="color:#555"></div>' +
    '<label for="fbType">Type</label><select id="fbType"><option>Feedback</option><option>Change this tab</option><option>New tab</option><option>Bug</option></select>' +
    '<label for="fbText">Your request or feedback</label><textarea id="fbText" rows="6"></textarea>' +
    '<label for="fbName">Your name (optional)</label><input id="fbName">' +
    '<div class="row"><button id="fbSend">Submit on GitHub</button><button id="fbMail">Send by email</button><button id="fbCopy">Copy text</button><button id="fbClose">Close</button></div>' +
    '<div id="fbMsg"></div>' +
    '<details><summary>Where requests go</summary><p>Requests open a prefilled issue in the public app-feedback repository on GitHub (a free GitHub account is needed). Email goes to:</p><input id="fbTo"></details></div>';
  function build() {
    var d = new Date().toISOString().slice(0, 16).replace("T", " ");
    return { type: box.querySelector("#fbType").value, text: box.querySelector("#fbText").value.trim(),
      name: box.querySelector("#fbName").value.trim(), tab: tabName(), date: d };
  }
  function body(r) {
    return "App: " + APP + "\nVersion: " + VERSION + "\nTab: " + r.tab + "\nType: " + r.type +
      "\nFrom: " + (r.name || "(not given)") + "\nDate (UTC): " + r.date + "\n\n" + r.text;
  }
  function log(r, via) {
    try { var l = JSON.parse(localStorage.getItem(KEY) || "[]"); r.via = via; l.push(r); localStorage.setItem(KEY, JSON.stringify(l.slice(-100))); } catch (e) {}
  }
  function msg(t) { box.querySelector("#fbMsg").textContent = t; }
  function open(type) {
    box.querySelector("#fbType").value = type; box.querySelector("#fbTab").textContent = "Tab: " + tabName();
    box.querySelector("#fbTo").value = localStorage.getItem(MAILKEY) || DEFAULT_MAIL; msg("");
    box.style.display = "flex"; box.querySelector("#fbText").focus();
  }
  bar.addEventListener("click", function (e) { if (e.target.dataset.t) open(e.target.dataset.t); });
  box.addEventListener("click", function (e) {
    var id = e.target.id; if (e.target === box || id === "fbClose") { box.style.display = "none"; return; }
    if (!/fbSend|fbMail|fbCopy/.test(id)) return;
    var r = build(); if (!r.text) { msg("Please type your request first."); return; }
    var title = "[" + SLUG + "] " + r.type + ": " + r.text.slice(0, 60);
    if (id === "fbSend") {
      var labels = SLUG + "," + r.type.toLowerCase().replace(/ /g, "-");
      window.open(REPO + "?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body(r)) + "&labels=" + encodeURIComponent(labels), "_blank", "noopener");
      log(r, "github"); msg("GitHub opened in a new tab. Press Submit new issue there to send it.");
    } else if (id === "fbMail") {
      var to = box.querySelector("#fbTo").value.trim() || DEFAULT_MAIL; try { localStorage.setItem(MAILKEY, to); } catch (e) {}
      location.href = "mailto:" + to + "?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body(r));
      log(r, "email"); msg("Your email app should open with the message ready.");
    } else {
      var t = title + "\n\n" + body(r);
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { msg("Copied."); }, function () { msg("Copy failed: select the text and copy it by hand."); });
      log(r, "copy");
    }
  });
  function mount() { document.body.appendChild(bar); document.body.appendChild(box); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
