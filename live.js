/* live.js - turns every <textarea class="live-src"> into an editable, runnable example.
   Each example has: editable code, Run button, Reset button, a sandboxed live result, and a console. */
(function () {
  var bridge = '<script>(function(){function send(l,t){parent.postMessage({src:"lwd-live",id:window.name,level:l,text:t},"*");}' +
    'function fmt(a){return Array.prototype.map.call(a,function(x){if(typeof x==="object"&&x!==null){try{return JSON.stringify(x);}catch(e){return String(x);}}return String(x);}).join(" ");}' +
    '["log","info","warn"].forEach(function(m){var o=console[m];console[m]=function(){send("log",fmt(arguments));o.apply(console,arguments);};});' +
    'console.error=function(){send("error",fmt(arguments));};' +
    'window.addEventListener("error",function(e){send("error",e.message+(e.lineno?" (line "+e.lineno+")":""));});' +
    '})();<\/script>';
  var baseStyle = '<style>body{font-family:Arial,Helvetica,sans-serif;margin:12px;line-height:1.5;color:#1c2b3a}</style>';

  function buildDoc(code, jsOnly) {
    if (jsOnly) code = "<script>" + code.replace(/<\/script/gi, "<\\/script") + "<\/script>";
    var isFull = /<!doctype|<html/i.test(code);
    if (isFull) {
      if (/<head[^>]*>/i.test(code)) return code.replace(/<head[^>]*>/i, function (m) { return m + bridge; });
      return bridge + code;
    }
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' + baseStyle + bridge + '</head><body>' + code + '</body></html>';
  }

  var uid = 0, consoles = {};
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.src !== "lwd-live" || !consoles[d.id]) return;
    var c = consoles[d.id];
    c.hidden = false;
    if (c.dataset.empty === "1") { c.textContent = ""; c.dataset.empty = "0"; }
    var line = document.createElement("div");
    if (d.level === "error") line.className = "e";
    line.textContent = (d.level === "error" ? "Error: " : "") + d.text;
    c.appendChild(line);
    c.scrollTop = c.scrollHeight;
  });

  function build(src) {
    var id = "live-" + (++uid);
    var original = src.value;
    var autoRun = src.dataset.auto !== "false";
    var height = parseInt(src.dataset.height || "200", 10);
    var resizable = src.hasAttribute("data-resizable");

    var wrap = document.createElement("div");
    wrap.className = "live";
    var head = document.createElement("div");
    head.className = "live-head";
    head.innerHTML = '<strong>Working example</strong><span>Edit the code, then select Run</span>';
    var lines = original.split("\n").length;
    src.className = "live-code";
    src.rows = Math.min(Math.max(lines + 1, 5), 24);
    src.spellcheck = false;
    src.setAttribute("autocomplete", "off");
    src.setAttribute("aria-label", "Editable example code: " + (src.dataset.title || id));

    var bar = document.createElement("div");
    bar.className = "live-bar";
    var run = document.createElement("button"); run.type = "button"; run.className = "run"; run.textContent = "Run";
    var reset = document.createElement("button"); reset.type = "button"; reset.className = "reset"; reset.textContent = "Reset";
    bar.appendChild(run); bar.appendChild(reset);

    var out = document.createElement("div");
    out.className = "live-out";
    var label = document.createElement("div");
    label.className = "live-label"; label.textContent = "Result";
    var frame = document.createElement("iframe");
    frame.name = id;
    frame.title = "Result of example: " + (src.dataset.title || id);
    frame.setAttribute("sandbox", "allow-scripts allow-modals allow-popups allow-popups-to-escape-sandbox");
    frame.style.height = height + "px";
    var con = document.createElement("div");
    con.className = "live-console"; con.hidden = true; con.dataset.empty = "1";
    con.setAttribute("aria-label", "Console output"); con.setAttribute("aria-live", "polite");
    consoles[id] = con;

    src.parentNode.insertBefore(wrap, src);
    wrap.appendChild(head); wrap.appendChild(src); wrap.appendChild(bar); wrap.appendChild(out);
    out.appendChild(label);
    if (resizable) {
      var sizes = document.createElement("div"); sizes.className = "live-sizes";
      [["Full", "100%"], ["Tablet", "600px"], ["Phone", "320px"]].forEach(function (s, i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = s[0];
        b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", function () {
          frame.style.width = s[1];
          Array.prototype.forEach.call(sizes.children, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        });
        sizes.appendChild(b);
      });
      bar.appendChild(sizes);
    }
    out.appendChild(frame); out.appendChild(con);
    if (src.hasAttribute("data-console-only")) { frame.style.display = "none"; label.textContent = "Output (console)"; con.style.marginTop = "0"; }

    function exec() {
      con.textContent = ""; con.hidden = true; con.dataset.empty = "1";
      frame.srcdoc = buildDoc(src.value, src.hasAttribute("data-console-only"));
    }
    run.addEventListener("click", exec);
    reset.addEventListener("click", function () { src.value = original; exec(); });
    src.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); exec(); return; }
      if (e.key === "Escape") { src._esc = true; return; }
      if (e.key === "Tab" && !src._esc && !e.shiftKey) {
        e.preventDefault();
        var s = src.selectionStart, en = src.selectionEnd;
        src.value = src.value.slice(0, s) + "  " + src.value.slice(en);
        src.selectionStart = src.selectionEnd = s + 2;
        return;
      }
      if (e.key !== "Shift") src._esc = false;
    });
    src.addEventListener("blur", function () { src._esc = false; });

    if (!autoRun) {
      var note = document.createElement("p");
      note.className = "live-note";
      note.textContent = "This example opens pop-up dialogs, so it starts only when you select Run.";
      out.insertBefore(note, frame);
      return;
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); exec(); }
      }, { rootMargin: "300px" });
      io.observe(wrap);
    } else { exec(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll("textarea.live-src"), build);
})();
