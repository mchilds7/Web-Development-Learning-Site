/* flowcharts.js - draws interactive flowcharts and steps through them next to the JavaScript code.
   Charts: "evenodd" (Even or Odd) and "grade" (Student Grade Calculator). */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }

  /* ---------- Chart definitions ---------- */
  var charts = {};

  charts.evenodd = {
    label: "Even or odd flowchart",
    viewBox: "0 0 400 500",
    inputLabel: "Enter a whole number:",
    defaultInput: "7",
    examples: ["7", "10", "0", "-3"],
    code: [
      '// START',
      'let number = Number(prompt("Enter a number:"));',
      'if (number % 2 === 0) {',
      '  console.log("Even");',
      '} else {',
      '  console.log("Odd");',
      '}',
      '// END'
    ],
    nodes: [
      { id: "start", type: "terminator", x: 200, y: 34, w: 140, h: 44, text: ["Start"], lines: [0],
        info: "Terminator: marks where the program begins. In JavaScript this is the first line the program runs." },
      { id: "input", type: "io", x: 200, y: 124, w: 190, h: 50, text: ["Input number"], lines: [1],
        info: "Input/Output: the program asks the user for a number. In JavaScript, prompt() reads the text and Number() converts it to a number stored in the variable number." },
      { id: "dec", type: "decision", x: 200, y: 232, w: 220, h: 112, text: ["number % 2 === 0?", "(divisible by 2?)"], lines: [2],
        info: "Decision: a yes/no question with two exits. The % operator gives the remainder after dividing. If the remainder is 0, the number is divisible by 2. In JavaScript this is an if statement." },
      { id: "even", type: "io", x: 90, y: 360, w: 160, h: 50, text: ['Display "Even"'], lines: [3],
        info: "Input/Output: the Yes branch. When the condition is true, the program displays Even. In JavaScript: console.log(\"Even\")." },
      { id: "odd", type: "io", x: 310, y: 360, w: 160, h: 50, text: ['Display "Odd"'], lines: [4, 5],
        info: "Input/Output: the No branch. When the condition is false, the program displays Odd. In JavaScript this is the else part: console.log(\"Odd\")." },
      { id: "end", type: "terminator", x: 200, y: 470, w: 140, h: 44, text: ["End"], lines: [6, 7],
        info: "Terminator: marks where the program ends. Both branches join here." }
    ],
    edges: [
      { id: "e1", d: "M200 56 V97", arrow: true },
      { id: "e2", d: "M200 149 V176", arrow: true },
      { id: "e3y", d: "M90 232 V335", arrow: true, label: "Yes (true)", lx: 96, ly: 288, anchor: "start" },
      { id: "e3n", d: "M310 232 V335", arrow: true, label: "No (false)", lx: 304, ly: 288, anchor: "end" },
      { id: "e4y", d: "M90 385 V420 H200", arrow: false },
      { id: "e4n", d: "M310 385 V420 H200", arrow: false },
      { id: "e5", d: "M200 420 V446", arrow: true }
    ],
    run: function (raw) {
      var n = Number(raw);
      if (raw.trim() === "" || !Number.isInteger(n)) return { error: "Enter a whole number such as 7 or -4." };
      var r = n % 2, even = r === 0;
      var rtxt = String(r === 0 ? 0 : r);
      var steps = [
        { node: "start", edges: [], lines: [0], note: "The program starts. Nothing has happened yet.", vars: "number = (not set yet)", out: "" },
        { node: "input", edges: ["e1"], lines: [1], note: "Input: the program asks for a number. You entered " + n + ", so number is now " + n + ".", vars: "number = " + n, out: "" },
        { node: "dec", edges: ["e2"], lines: [2], note: "Decision: is number % 2 === 0? Dividing " + n + " by 2 leaves a remainder of " + rtxt + ", so the condition is " + (even ? "TRUE" : "FALSE") + ".", vars: "number = " + n + "\nnumber % 2 = " + rtxt + "\ncondition = " + even, out: "" },
        even ? { node: "even", edges: ["e3y"], lines: [3], note: "The condition is true, so the Yes branch runs and the program displays Even.", vars: "number = " + n, out: "Even" }
             : { node: "odd", edges: ["e3n"], lines: [4, 5], note: "The condition is false, so the No branch (else) runs and the program displays Odd.", vars: "number = " + n, out: "Odd" },
        { node: "end", edges: [even ? "e4y" : "e4n", "e5"], lines: [6, 7], note: "Both branches join and the program ends. The output was: " + (even ? "Even" : "Odd") + ".", vars: "number = " + n, out: even ? "Even" : "Odd" }
      ];
      return { steps: steps };
    }
  };

  /* Grade chart */
  (function () {
    var ys = { d0: 190, d1: 300, d2: 410, d3: 520, d4: 630 };
    var nodes = [
      { id: "start", type: "terminator", x: 200, y: 30, w: 140, h: 44, text: ["Start"], lines: [0], info: "Terminator: the program begins." },
      { id: "input", type: "io", x: 200, y: 100, w: 190, h: 50, text: ["Input score"], lines: [1], info: "Input/Output: the user enters a score. prompt() and Number() store it in the variable score." },
      { id: "d0", type: "decision", x: 200, y: ys.d0, w: 240, h: 92, text: ["score < 0 or", "score > 100?"], lines: [2], info: "Decision: checks for an invalid score. The || operator means OR: if either part is true, the score is invalid." },
      { id: "out_inv", type: "io", x: 418, y: ys.d0, w: 130, h: 52, text: ['Display', '"Invalid score"'], lines: [3], info: "Output: shown when the score is outside 0 to 100." },
      { id: "d1", type: "decision", x: 200, y: ys.d1, w: 240, h: 92, text: ["score >= 90?"], lines: [4], info: "Decision: is the score 90 or above? If yes, the grade is A." },
      { id: "outA", type: "io", x: 418, y: ys.d1, w: 130, h: 46, text: ['Display "A"'], lines: [5], info: "Output: displays A." },
      { id: "d2", type: "decision", x: 200, y: ys.d2, w: 240, h: 92, text: ["score >= 80?"], lines: [6], info: "Decision: we only reach this check when the score is below 90, so 80 or above means B." },
      { id: "outB", type: "io", x: 418, y: ys.d2, w: 130, h: 46, text: ['Display "B"'], lines: [7], info: "Output: displays B." },
      { id: "d3", type: "decision", x: 200, y: ys.d3, w: 240, h: 92, text: ["score >= 70?"], lines: [8], info: "Decision: 70 or above (and below 80) means C." },
      { id: "outC", type: "io", x: 418, y: ys.d3, w: 130, h: 46, text: ['Display "C"'], lines: [9], info: "Output: displays C." },
      { id: "d4", type: "decision", x: 200, y: ys.d4, w: 240, h: 92, text: ["score >= 60?"], lines: [10], info: "Decision: 60 or above (and below 70) means D. Anything lower is F." },
      { id: "outD", type: "io", x: 418, y: ys.d4, w: 130, h: 46, text: ['Display "D"'], lines: [11], info: "Output: displays D." },
      { id: "outF", type: "io", x: 200, y: 738, w: 130, h: 46, text: ['Display "F"'], lines: [12, 13], info: "Output: the else branch. If every check was false, the grade is F." },
      { id: "end", type: "terminator", x: 200, y: 830, w: 140, h: 44, text: ["End"], lines: [14, 15], info: "Terminator: every path ends here." }
    ];
    var edges = [
      { id: "s_i", d: "M200 52 V75", arrow: true },
      { id: "i_d0", d: "M200 125 V144", arrow: true }
    ];
    ["d0", "d1", "d2", "d3", "d4"].forEach(function (k, i) {
      var y = ys[k];
      edges.push({ id: k + "y", d: "M320 " + y + " H353", arrow: true, label: "Yes", lx: 322, ly: y - 8, anchor: "start" });
      if (i < 4) {
        var nxt = ys["d" + (i + 1)];
        edges.push({ id: k + "n", d: "M200 " + (y + 46) + " V" + (nxt - 46), arrow: true, label: "No", lx: 208, ly: y + 62, anchor: "start" });
      } else {
        edges.push({ id: k + "n", d: "M200 " + (y + 46) + " V" + (738 - 23), arrow: true, label: "No", lx: 208, ly: y + 62, anchor: "start" });
      }
    });
    [["o_inv", "d0"], ["oA", "d1"], ["oB", "d2"], ["oC", "d3"], ["oD", "d4"]].forEach(function (p) {
      edges.push({ id: p[0], d: "M483 " + ys[p[1]] + " H515 V830 H270", arrow: true });
    });
    edges.push({ id: "oF", d: "M200 761 V808", arrow: true });
    var code = ['// START', 'let score = Number(prompt("Enter score:"));', 'if (score < 0 || score > 100) {', '  console.log("Invalid score");',
      '} else if (score >= 90) {', '  console.log("A");', '} else if (score >= 80) {', '  console.log("B");', '} else if (score >= 70) {', '  console.log("C");',
      '} else if (score >= 60) {', '  console.log("D");', '} else {', '  console.log("F");', '}', '// END'];
    charts.grade = {
      label: "Student grade calculator flowchart",
      viewBox: "0 0 540 870",
      inputLabel: "Enter a score:",
      defaultInput: "85",
      examples: ["95", "85", "72", "64", "40", "105"],
      code: code, nodes: nodes, edges: edges,
      run: function (raw) {
        var s = Number(raw);
        if (raw.trim() === "" || isNaN(s)) return { error: "Enter a number such as 85." };
        var steps = [
          { node: "start", edges: [], lines: [0], note: "The program starts.", vars: "score = (not set yet)", out: "" },
          { node: "input", edges: ["s_i"], lines: [1], note: "Input: the program reads the score. You entered " + s + ".", vars: "score = " + s, out: "" }
        ];
        var v = "score = " + s;
        var invalid = s < 0 || s > 100;
        steps.push({ node: "d0", edges: ["i_d0"], lines: [2], note: "Decision: is score < 0 or score > 100? For " + s + " this is " + (invalid ? "TRUE, so the score is invalid." : "FALSE, so the score is valid. Check the grade next."), vars: v, out: "" });
        var finalEdge, out;
        if (invalid) {
          steps.push({ node: "out_inv", edges: ["d0y"], lines: [3], note: "Yes branch: the program displays Invalid score.", vars: v, out: "Invalid score" });
          finalEdge = "o_inv"; out = "Invalid score";
        } else {
          var tests = [["d1", 90, "A", "outA", "oA", 4, 5], ["d2", 80, "B", "outB", "oB", 6, 7], ["d3", 70, "C", "outC", "oC", 8, 9], ["d4", 60, "D", "outD", "oD", 10, 11]];
          var prev = "d0n", done = false;
          for (var i = 0; i < tests.length && !done; i++) {
            var t = tests[i], yes = s >= t[1];
            if (i > 0) steps.push({ node: t[0], edges: [prev], lines: [t[5]], note: "Decision: is score >= " + t[1] + "? " + s + " is " + (yes ? "" : "not ") + "at least " + t[1] + ", so the answer is " + (yes ? "YES." : "NO."), vars: v, out: "" });
            else steps.push({ node: t[0], edges: [prev], lines: [t[5]], note: "Decision: is score >= " + t[1] + "? " + s + " is " + (yes ? "" : "not ") + "at least " + t[1] + ", so the answer is " + (yes ? "YES." : "NO."), vars: v, out: "" });
            if (yes) {
              steps.push({ node: t[3], edges: [t[0] + "y"], lines: [t[6]], note: "Yes branch: the grade is " + t[2] + ". The program displays " + t[2] + ".", vars: v, out: t[2] });
              finalEdge = t[4]; out = t[2]; done = true;
            } else prev = t[0] + "n";
          }
          if (!done) {
            steps.push({ node: "outF", edges: ["d4n"], lines: [12, 13], note: "Every check was NO, so the else branch runs and the program displays F.", vars: v, out: "F" });
            finalEdge = "oF"; out = "F";
          }
        }
        steps.push({ node: "end", edges: [finalEdge], lines: [14, 15], note: "The program ends. The output was: " + out + ".", vars: v, out: out });
        return { steps: steps };
      }
    };
  })();

  /* ---------- Widget ---------- */
  function build(root) {
    var cfg = charts[root.dataset.chart];
    var uid = root.dataset.chart;
    var nodeEls = {}, edgeEls = {}, lineEls = [];
    var steps = [], idx = -1, timer = null, selected = null;

    // Layout
    var grid = el("div", "fc-grid");
    var chartBox = el("div", "fc-chart");
    var side = el("div", "fc-side");
    grid.appendChild(chartBox); grid.appendChild(side); root.appendChild(grid);

    // SVG
    var svg = svgEl("svg", { viewBox: cfg.viewBox, role: "group", "aria-label": cfg.label + ". Select a shape to see its explanation." }, chartBox);
    var defs = svgEl("defs", {}, svg);
    [["def", "m-def"], ["vis", "m-vis"], ["cur", "m-cur"]].forEach(function (m) {
      var mk = svgEl("marker", { id: uid + "-" + m[0], viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
      svgEl("path", { d: "M0 0 L10 5 L0 10 z", "class": m[1] }, mk);
    });
    cfg.edges.forEach(function (ed) {
      var g = svgEl("g", { "class": "fc-edge", "data-state": "idle" }, svg);
      var p = svgEl("path", { d: ed.d }, g);
      p.setAttribute("data-arrow", ed.arrow ? "1" : "0");
      if (ed.arrow) p.setAttribute("marker-end", "url(#" + uid + "-def)");
      if (ed.label) { var t = svgEl("text", { x: ed.lx, y: ed.ly, "text-anchor": ed.anchor || "middle", "class": "fc-edge-label" }, g); t.textContent = ed.label; }
      edgeEls[ed.id] = { g: g, path: p, arrow: ed.arrow };
    });
    cfg.nodes.forEach(function (n) {
      var g = svgEl("g", { "class": "fc-node t-" + n.type, "data-state": "idle", tabindex: "0", role: "button", "aria-label": n.text.join(" ") + " (" + n.type + " symbol)" }, svg);
      var hw = n.w / 2, hh = n.h / 2, sk = 16;
      if (n.type === "terminator") svgEl("rect", { x: n.x - hw, y: n.y - hh, width: n.w, height: n.h, rx: hh, "class": "shape" }, g);
      else if (n.type === "io") svgEl("polygon", { points: [(n.x - hw + sk) + "," + (n.y - hh), (n.x + hw) + "," + (n.y - hh), (n.x + hw - sk) + "," + (n.y + hh), (n.x - hw) + "," + (n.y + hh)].join(" "), "class": "shape" }, g);
      else if (n.type === "decision") svgEl("polygon", { points: [n.x + "," + (n.y - hh), (n.x + hw) + "," + n.y, n.x + "," + (n.y + hh), (n.x - hw) + "," + n.y].join(" "), "class": "shape" }, g);
      else svgEl("rect", { x: n.x - hw, y: n.y - hh, width: n.w, height: n.h, "class": "shape" }, g);
      var lh = 16, y0 = n.y - (n.text.length - 1) * lh / 2 + 5;
      n.text.forEach(function (line, i) {
        var t = svgEl("text", { x: n.x, y: y0 + i * lh, "text-anchor": "middle", "class": "fc-text" }, g);
        t.textContent = line;
      });
      g.addEventListener("click", function () { selectNode(n.id); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNode(n.id); } });
      nodeEls[n.id] = g;
    });

    // Controls
    var ctr = el("div", "fc-controls");
    var lab = el("label", "", cfg.inputLabel); lab.setAttribute("for", uid + "-in");
    var inp = el("input"); inp.id = uid + "-in"; inp.type = "text"; inp.inputMode = "numeric"; inp.value = cfg.defaultInput; inp.autocomplete = "off";
    var startB = el("button", "primary", "Start"); startB.type = "button";
    var row1 = el("div", "fc-row"); row1.appendChild(lab); row1.appendChild(inp); row1.appendChild(startB);
    var ex = el("div", "fc-row"); ex.appendChild(el("span", "hint", "Try:"));
    cfg.examples.forEach(function (v) { var b = el("button", "chip", v); b.type = "button"; b.addEventListener("click", function () { inp.value = v; start(); }); ex.appendChild(b); });
    var row2 = el("div", "fc-row");
    var prevB = el("button", "", "Previous step"); prevB.type = "button";
    var nextB = el("button", "primary", "Next step"); nextB.type = "button";
    var playB = el("button", "", "Auto-play"); playB.type = "button";
    var resetB = el("button", "", "Reset"); resetB.type = "button";
    [prevB, nextB, playB, resetB].forEach(function (b) { row2.appendChild(b); });
    var counter = el("p", "fc-counter", "Enter a value and select Start."); counter.setAttribute("aria-live", "polite");
    var err = el("p", "err"); err.setAttribute("role", "alert");
    ctr.appendChild(row1); ctr.appendChild(ex); ctr.appendChild(err); ctr.appendChild(row2); ctr.appendChild(counter);

    var note = el("div", "fc-note"); note.setAttribute("aria-live", "polite");
    note.textContent = "Select Start to follow the program step by step, or select any shape in the flowchart to see what it means and which JavaScript line it matches.";
    var panels = el("div", "fc-panels");
    var varBox = el("div", "fc-panel"); varBox.appendChild(el("h4", "", "Variables"));
    var varPre = el("pre", "", "number = (not set yet)".replace("number", cfg === charts.grade ? "score" : "number")); varBox.appendChild(varPre);
    var outBox = el("div", "fc-panel"); outBox.appendChild(el("h4", "", "Program output"));
    var outPre = el("pre", "fc-out", ""); outBox.appendChild(outPre);
    panels.appendChild(varBox); panels.appendChild(outBox);

    var codeBox = el("div", "fc-code");
    codeBox.appendChild(el("h4", "", "JavaScript code"));
    var ol = el("ol");
    cfg.code.forEach(function (c) { var li = el("li"); var cd = el("code", "", c); li.appendChild(cd); ol.appendChild(li); lineEls.push(li); });
    codeBox.appendChild(ol);

    side.appendChild(ctr); side.appendChild(note); side.appendChild(panels); side.appendChild(codeBox);

    // Behavior
    function setEdge(id, state) {
      var e = edgeEls[id]; if (!e) return;
      e.g.setAttribute("data-state", state);
      if (e.arrow) e.path.setAttribute("marker-end", "url(#" + uid + "-" + (state === "current" ? "cur" : state === "visited" ? "vis" : "def") + ")");
    }
    function clearAll() {
      Object.keys(nodeEls).forEach(function (k) { nodeEls[k].setAttribute("data-state", "idle"); });
      Object.keys(edgeEls).forEach(function (k) { setEdge(k, "idle"); });
      lineEls.forEach(function (l) { l.classList.remove("on"); });
    }
    function showLines(lines) {
      lineEls.forEach(function (l, i) { l.classList.toggle("on", lines.indexOf(i) >= 0); });
    }
    function render() {
      clearAll();
      selected = null;
      if (idx < 0) return;
      for (var i = 0; i <= idx; i++) {
        var st = steps[i], cur = i === idx;
        nodeEls[st.node].setAttribute("data-state", cur ? "current" : "visited");
        st.edges.forEach(function (e) { setEdge(e, cur ? "current" : "visited"); });
      }
      var s = steps[idx];
      showLines(s.lines);
      note.textContent = s.note;
      varPre.textContent = s.vars;
      outPre.textContent = s.out || "(nothing displayed yet)";
      counter.textContent = "Step " + (idx + 1) + " of " + steps.length + (idx === steps.length - 1 ? " (finished)" : "");
      prevB.disabled = idx <= 0;
      nextB.disabled = idx >= steps.length - 1;
      if (idx >= steps.length - 1) stop();
    }
    function selectNode(id) {
      var n = cfg.nodes.filter(function (x) { return x.id === id; })[0];
      if (selected === id) { selected = null; render_after_select(); return; }
      selected = id; stop();
      Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.toggle("selected", k === id); });
      showLines(n.lines);
      note.textContent = n.info;
    }
    function render_after_select() {
      Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove("selected"); });
      if (idx >= 0) { showLines(steps[idx].lines); note.textContent = steps[idx].note; }
      else { showLines([]); note.textContent = "Select Start to follow the program step by step, or select any shape in the flowchart to see what it means and which JavaScript line it matches."; }
    }
    function clearSelected() { Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove("selected"); }); }
    function start() {
      stop(); err.textContent = ""; clearSelected();
      var r = cfg.run(inp.value);
      if (r.error) { err.textContent = r.error; return; }
      steps = r.steps; idx = 0; render(); nextB.focus();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; playB.textContent = "Auto-play"; } }
    startB.addEventListener("click", start);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") start(); });
    nextB.addEventListener("click", function () { clearSelected(); if (idx < steps.length - 1) { idx++; render(); } });
    prevB.addEventListener("click", function () { clearSelected(); if (idx > 0) { idx--; render(); } });
    playB.addEventListener("click", function () {
      if (timer) { stop(); return; }
      if (idx < 0 || idx >= steps.length - 1) { start(); if (idx < 0) return; }
      clearSelected();
      playB.textContent = "Pause";
      timer = setInterval(function () { if (idx < steps.length - 1) { idx++; render(); } else stop(); }, 1500);
    });
    resetB.addEventListener("click", function () {
      stop(); steps = []; idx = -1; err.textContent = ""; clearAll(); clearSelected();
      varPre.textContent = (cfg === charts.grade ? "score" : "number") + " = (not set yet)";
      outPre.textContent = ""; counter.textContent = "Enter a value and select Start.";
      note.textContent = "Select Start to follow the program step by step, or select any shape in the flowchart to see what it means and which JavaScript line it matches.";
      prevB.disabled = true; nextB.disabled = true;
    });
    prevB.disabled = true; nextB.disabled = true;
  }
  Array.prototype.forEach.call(document.querySelectorAll(".fc-widget"), build);
})();
