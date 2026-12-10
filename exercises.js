/* exercises.js - builds the interactive exercise widgets on exercises.html.
   Each <section class="exercise"> holds hidden textareas: starter, solution, tests. */
(function () {
  var bridge = '<script>(function(){function send(l,t){parent.postMessage({src:"lwd-ex",id:window.name,kind:"console",level:l,text:t},"*");}' +
    'function fmt(a){return Array.prototype.map.call(a,function(x){if(typeof x==="object"&&x!==null){try{return JSON.stringify(x);}catch(e){return String(x);}}return String(x);}).join(" ");}' +
    '["log","info","warn"].forEach(function(m){var o=console[m];console[m]=function(){send("log",fmt(arguments));o.apply(console,arguments);};});' +
    'console.error=function(){send("error",fmt(arguments));};' +
    'window.addEventListener("error",function(e){send("error",e.message+(e.lineno?" (line "+e.lineno+")":""));});' +
    '})();<\/script>';

  function harness(tests) {
    return '<script>(function(){var queue=[];' +
      'window.$=function(s){return document.querySelector(s)};' +
      'window.$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};' +
      'window.need=function(s){var e=document.querySelector(s);if(!e)throw new Error("Your page needs an element matching "+s);return e};' +
      'window.assert=function(c,m){if(!c)throw new Error(m||"Check failed")};' +
      'window.setVal=function(el,v){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))};' +
      'window.num=function(el){var m=(el.textContent||"").match(/-?\\d+(\\.\\d+)?/);return m?parseFloat(m[0]):NaN};' +
      'window.cs=function(s,p){return getComputedStyle(need(s))[p]};' +
      'window.rgb=function(c){var m=c.match(/[\\d.]+/g)||[0,0,0,0];return {r:+m[0],g:+m[1],b:+m[2],a:m.length>3?+m[3]:1}};' +
      'window.lum=function(c){var x=rgb(c);return 0.299*x.r+0.587*x.g+0.114*x.b};' +
      'window.test=function(n,f){queue.push([n,f])};' +
      tests +
      ';window.addEventListener("load",function(){setTimeout(function(){var res=[];' +
      'queue.forEach(function(q){try{q[1]();res.push({name:q[0],pass:true});}catch(e){res.push({name:q[0],pass:false,msg:e.message});}});' +
      'parent.postMessage({src:"lwd-ex",id:window.name,kind:"tests",results:res},"*");},80);});})();<\/script>';
  }

  function buildDoc(code, tests) {
    var head = code;
    if (/<head[^>]*>/i.test(head)) head = head.replace(/<head[^>]*>/i, function (m) { return m + bridge; });
    else head = bridge + head;
    if (!tests) return head;
    var h = harness(tests), i = head.toLowerCase().lastIndexOf("</body>");
    return i >= 0 ? head.slice(0, i) + h + head.slice(i) : head + h;
  }

  var widgets = {};
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.src !== "lwd-ex" || !widgets[d.id]) return;
    widgets[d.id](d);
  });

  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; }

  function build(sec, idx) {
    var id = "ex-frame-" + idx;
    var starter = sec.querySelector('[data-role="starter"]').value;
    var solution = sec.querySelector('[data-role="solution"]').value;
    var tests = sec.querySelector('[data-role="tests"]').value;
    var title = sec.dataset.title;
    var mount = sec.querySelector(".exercise-work");

    var editor = el("textarea", "live-code");
    editor.value = starter;
    editor.rows = 22; editor.spellcheck = false; editor.setAttribute("autocomplete", "off");
    editor.setAttribute("aria-label", "Editable code for " + title);

    var panel = el("div", "live");
    var head = el("div", "live-head");
    head.innerHTML = "<strong>Your code (HTML, CSS, and JavaScript in one file)</strong><span>Edit, then Run or Check</span>";
    var bar = el("div", "live-bar");
    var runB = el("button", "run", "Run"); runB.type = "button";
    var checkB = el("button", "", "Check my solution"); checkB.type = "button";
    var solB = el("button", "", "Show solution"); solB.type = "button";
    var resetB = el("button", "", "Reset"); resetB.type = "button";
    var status = el("span", "hint"); status.setAttribute("role", "status");
    [runB, checkB, solB, resetB, status].forEach(function (b) { bar.appendChild(b); });

    var out = el("div", "live-out");
    out.appendChild(el("div", "live-label", "Program output"));
    var frame = document.createElement("iframe");
    frame.name = id; frame.title = "Output of " + title;
    frame.setAttribute("sandbox", "allow-scripts allow-modals");
    frame.style.height = (sec.dataset.height || 320) + "px";
    var con = el("div", "live-console"); con.hidden = true; con.setAttribute("aria-label", "Console output");
    out.appendChild(frame); out.appendChild(con);

    var results = el("div", "test-results"); results.setAttribute("aria-live", "polite");
    results.appendChild(el("p", "hint", "Select Check my solution to test your code against the requirements."));

    panel.appendChild(head); panel.appendChild(editor); panel.appendChild(bar); panel.appendChild(out);
    mount.appendChild(panel); mount.appendChild(results);

    var showingSolution = false, mine = starter;

    function exec(withTests) {
      con.textContent = ""; con.hidden = true;
      if (withTests) { results.textContent = ""; results.appendChild(el("p", "hint", "Running tests...")); }
      frame.srcdoc = buildDoc(editor.value, withTests ? tests : "");
      status.textContent = withTests ? "" : "Ran at " + new Date().toLocaleTimeString();
    }
    widgets[id] = function (d) {
      if (d.kind === "console") {
        con.hidden = false;
        var line = el("div", d.level === "error" ? "e" : "", (d.level === "error" ? "Error: " : "") + d.text);
        con.appendChild(line); con.scrollTop = con.scrollHeight;
        return;
      }
      var pass = d.results.filter(function (r) { return r.pass; }).length, total = d.results.length;
      results.textContent = "";
      var sum = el("p", "test-summary " + (pass === total ? "ok" : "bad"),
        pass === total ? "All " + total + " tests passed. Great work!" : pass + " of " + total + " tests passed. Read the messages below and try again.");
      results.appendChild(sum);
      var ul = el("ul", "test-list");
      d.results.forEach(function (r) {
        var li = el("li", r.pass ? "pass" : "fail");
        li.appendChild(el("span", "mark", r.pass ? "Pass: " : "Fail: "));
        li.appendChild(document.createTextNode(r.name));
        if (!r.pass && r.msg) li.appendChild(el("div", "why", r.msg));
        ul.appendChild(li);
      });
      results.appendChild(ul);
    };

    runB.addEventListener("click", function () { exec(false); });
    checkB.addEventListener("click", function () { exec(true); });
    solB.addEventListener("click", function () {
      if (!showingSolution) {
        mine = editor.value; editor.value = solution; showingSolution = true;
        solB.textContent = "Back to my code"; status.textContent = "Showing the sample solution.";
      } else {
        editor.value = mine; showingSolution = false;
        solB.textContent = "Show solution"; status.textContent = "Your code is back.";
      }
      exec(false);
    });
    resetB.addEventListener("click", function () {
      editor.value = starter; mine = starter; showingSolution = false; solB.textContent = "Show solution";
      results.textContent = ""; results.appendChild(el("p", "hint", "Select Check my solution to test your code against the requirements."));
      exec(false); status.textContent = "Reset to the starter code.";
    });
    var esc = false;
    editor.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); exec(false); return; }
      if (e.key === "Escape") { esc = true; return; }
      if (e.key === "Tab" && !esc && !e.shiftKey) {
        e.preventDefault();
        var s = editor.selectionStart, en = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + "  " + editor.value.slice(en);
        editor.selectionStart = editor.selectionEnd = s + 2; return;
      }
      if (e.key !== "Shift") esc = false;
    });
    editor.addEventListener("blur", function () { esc = false; });
    exec(false);
  }
  Array.prototype.forEach.call(document.querySelectorAll("section.exercise"), build);
})();
