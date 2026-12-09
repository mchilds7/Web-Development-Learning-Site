/* chatbot.js - chat interface for CodeBuddy.
   Modes: "local"    = built-in tutor (chatbot-engine.js), instant, works offline
          "ondevice" = a language model that runs inside the visitor's browser (WebLLM + WebGPU), no API key
          "cloud"    = a language model reached through your own proxy (worker/chat-proxy.js), key stays on the server */
(function () {
  var CFG = window.CHATBOT_CONFIG || {};
  var Engine = window.CodeBuddyEngine;
  var SYSTEM = "You are CodeBuddy, a friendly, patient web development tutor on a beginner learning website about HTML, CSS, and JavaScript. " +
    "For web development questions, give clear, accurate explanations in simple language, with a short code example in a fenced code block when it helps, and mention common mistakes. " +
    "When someone pastes code, find the errors, explain each one, and show the corrected code. For project questions, give numbered steps. " +
    "You can also chat normally about any other topic: be warm, honest, and concise. If you are unsure, say so. Do not claim abilities you do not have, such as browsing the internet. " +
    "Refuse requests that are harmful or unsafe. Keep most answers under 250 words.";

  var $ = function (id) { return document.getElementById(id); };
  var log = $("cb-log"), form = $("cb-form"), input = $("cb-input"), sendBtn = $("cb-send"), modeSel = $("cb-mode"),
      status = $("cb-status"), modelRow = $("cb-model-row"), modelSel = $("cb-model"), loadBtn = $("cb-load"),
      prog = $("cb-progress"), progFill = $("cb-progress-fill"), clearBtn = $("cb-clear"), chipBox = $("cb-chips"),
      testBtn = $("cb-run-tests"), testOut = $("cb-test-results");

  var ctx = {}, history = [], mode = "local", llm = null, llmModel = null, busy = false;

  /* ---------- rendering ---------- */
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function inline(text, parent) {
    var re = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var tok = m[0];
      if (tok.charAt(0) === "`") parent.appendChild(el("code", "", tok.slice(1, -1)));
      else parent.appendChild(el("strong", "", tok.slice(2, -2)));
      last = m.index + tok.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function renderBlock(text, parent) {
    var lines = text.split("\n"), i = 0;
    while (i < lines.length) {
      var ln = lines[i];
      if (!ln.trim()) { i++; continue; }
      if (/^\s*[-*] /.test(ln)) {
        var ul = el("ul"); while (i < lines.length && /^\s*[-*] /.test(lines[i])) { var li = el("li"); inline(lines[i].replace(/^\s*[-*] /, ""), li); ul.appendChild(li); i++; }
        parent.appendChild(ul);
      } else if (/^\s*\d+[.)] /.test(ln)) {
        var ol = el("ol"); while (i < lines.length && /^\s*\d+[.)] /.test(lines[i])) { var l2 = el("li"); inline(lines[i].replace(/^\s*\d+[.)] /, ""), l2); ol.appendChild(l2); i++; }
        parent.appendChild(ol);
      } else {
        var p = el("p"), buf = [];
        while (i < lines.length && lines[i].trim() && !/^\s*([-*]|\d+[.)]) /.test(lines[i])) { buf.push(lines[i]); i++; }
        buf.forEach(function (b, k) { if (k) p.appendChild(document.createElement("br")); inline(b, p); });
        parent.appendChild(p);
      }
    }
  }
  function renderMessage(text, container) {
    container.textContent = "";
    var parts = text.split(/```/);
    parts.forEach(function (part, idx) {
      if (idx % 2 === 0) { renderBlock(part, container); return; }
      var nl = part.indexOf("\n"), lang = nl >= 0 ? part.slice(0, nl).trim() : "", body = nl >= 0 ? part.slice(nl + 1) : part;
      if (nl >= 0 && /\s/.test(lang)) { lang = ""; body = part; }
      var wrap = el("div", "cb-code"), head = el("div", "cb-code-head"), pre = el("pre"), c = el("code", "", body.replace(/\n$/, ""));
      head.appendChild(el("span", "", lang || "code"));
      var copy = el("button", "", "Copy"); copy.type = "button";
      copy.addEventListener("click", function () {
        var done = function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy"; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c.textContent).then(done, function () {});
        else { var r = document.createRange(); r.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); done(); } catch (e) {} }
      });
      head.appendChild(copy); pre.appendChild(c); wrap.appendChild(head); wrap.appendChild(pre); container.appendChild(wrap);
    });
  }
  function addMessage(role, text) {
    var row = el("div", "cb-msg " + role);
    var who = el("span", "cb-who", role === "user" ? "You said:" : "CodeBuddy said:"); who.className += " sr-only";
    var bubble = el("div", "cb-bubble");
    row.appendChild(who); row.appendChild(bubble); log.appendChild(row);
    renderMessage(text, bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  }
  function addTyping() {
    var row = el("div", "cb-msg bot typing"); var b = el("div", "cb-bubble");
    b.setAttribute("aria-label", "CodeBuddy is typing");
    for (var i = 0; i < 3; i++) b.appendChild(el("span", "dot"));
    row.appendChild(b); log.appendChild(row); log.scrollTop = log.scrollHeight; return row;
  }
  function setChips(list) {
    chipBox.textContent = "";
    (list || []).slice(0, 4).forEach(function (c) {
      var b = el("button", "cb-chip", c); b.type = "button";
      b.addEventListener("click", function () { send(c); });
      chipBox.appendChild(b);
    });
  }
  function setStatus(t) { status.textContent = t; }

  /* ---------- modes ---------- */
  function setMode(m) {
    mode = m; modeSel.value = m;
    modelRow.hidden = m !== "ondevice";
    var label = m === "local" ? "Built-in tutor: instant answers, works offline." :
      m === "ondevice" ? (llm ? "On-device AI ready (" + llmModel + "). Runs in your browser; your messages stay on this device." : "Choose a model and select Download and start to use On-device AI.") :
      "Cloud AI: your messages are sent to the chatbot proxy.";
    setStatus(label);
  }
  modeSel.addEventListener("change", function () { setMode(modeSel.value); });
  if (!CFG.apiUrl) { var opt = modeSel.querySelector('option[value="cloud"]'); if (opt) { opt.disabled = true; opt.textContent = "Cloud AI (not set up yet)"; } }
  (CFG.models || []).forEach(function (m) { var o = el("option", "", m.label); o.value = m.id; modelSel.appendChild(o); });

  loadBtn.addEventListener("click", async function () {
    if (!navigator.gpu) {
      setStatus("On-device AI needs WebGPU, which this browser or device does not support. Try a recent desktop Chrome or Edge. Staying in built-in mode.");
      setMode("local"); status.textContent = "On-device AI needs WebGPU, which this browser or device does not support. Try a recent desktop Chrome or Edge. Staying in built-in mode."; return;
    }
    loadBtn.disabled = true; prog.hidden = false; progFill.style.width = "2%";
    try {
      setStatus("Loading the AI library...");
      var webllm = await import("https://esm.run/@mlc-ai/web-llm");
      llmModel = modelSel.value;
      llm = await webllm.CreateMLCEngine(llmModel, { initProgressCallback: function (r) {
        setStatus(r.text || "Downloading the model...");
        progFill.style.width = Math.max(2, Math.round((r.progress || 0) * 100)) + "%";
      } });
      prog.hidden = true; setMode("ondevice");
      addMessage("bot", "On-device AI is ready. I can now chat about **anything**, not just web development. What's on your mind?");
    } catch (e) {
      llm = null; prog.hidden = true;
      setStatus("Could not start On-device AI (" + (e && e.message ? e.message : "unknown error") + "). Using the built-in tutor instead.");
      mode = "local"; modeSel.value = "local"; modelRow.hidden = true;
    }
    loadBtn.disabled = false;
  });

  /* ---------- answering ---------- */
  function recent() { return history.slice(-12); }

  async function answerLocal(text) {
    await new Promise(function (r) { setTimeout(r, 350 + Math.random() * 350); });
    var r = Engine.reply(text, ctx);
    if (r.topic && Engine.BYID[r.topic]) ctx.lastTopic = r.topic;
    return r;
  }
  async function answerOnDevice(bubble) {
    var msgs = [{ role: "system", content: SYSTEM }].concat(recent());
    var stream = await llm.chat.completions.create({ messages: msgs, stream: true, temperature: 0.7, max_tokens: 700 });
    var out = "";
    for await (var chunk of stream) {
      var d = chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
      if (d) { out += d; renderMessage(out, bubble); log.scrollTop = log.scrollHeight; }
    }
    return out;
  }
  async function answerCloud() {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 40000);
    try {
      var res = await fetch(CFG.apiUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: recent() }), signal: ctl.signal });
      if (!res.ok) throw new Error("The proxy returned status " + res.status);
      var data = await res.json();
      if (!data.reply) throw new Error(data.error || "Empty reply");
      return data.reply;
    } finally { clearTimeout(t); }
  }

  async function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    addMessage("user", text);
    history.push({ role: "user", content: text });
    input.value = ""; input.style.height = "";
    var typing = addTyping();
    try {
      if (mode === "ondevice" && llm) {
        typing.remove();
        var bubble = addMessage("bot", "...");
        var out = await answerOnDevice(bubble);
        history.push({ role: "assistant", content: out });
        setChips(["Explain that more simply", "Give me an example", "Tell me a fun fact"]);
      } else if (mode === "cloud" && CFG.apiUrl) {
        try {
          var reply = await answerCloud();
          typing.remove(); addMessage("bot", reply); history.push({ role: "assistant", content: reply });
          setChips(["Explain that more simply", "Give me an example", "Tell me a fun fact"]);
        } catch (e) {
          var r0 = await answerLocal(text); typing.remove();
          addMessage("bot", "I couldn't reach the cloud AI (" + e.message + "), so here is my built-in answer instead.\n\n" + r0.text);
          history.push({ role: "assistant", content: r0.text }); setChips(r0.chips);
        }
      } else {
        var r = await answerLocal(text); typing.remove();
        addMessage("bot", r.text); history.push({ role: "assistant", content: r.text }); setChips(r.chips);
      }
    } catch (e) {
      typing.remove();
      addMessage("bot", "Sorry, something went wrong (" + (e && e.message ? e.message : "unknown error") + "). Please try again.");
    }
    busy = false; sendBtn.disabled = false; input.focus();
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); } });
  input.addEventListener("input", function () { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 160) + "px"; });
  clearBtn.addEventListener("click", function () {
    log.textContent = ""; history = []; ctx = {}; setChips(starterChips); welcome();
  });

  /* ---------- sample question chips on the page ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-ask]"), function (b) {
    b.addEventListener("click", function () { send(b.getAttribute("data-ask")); input.focus(); });
  });

  /* ---------- built-in tests ---------- */
  testBtn.addEventListener("click", function () {
    testOut.textContent = "";
    var tbl = el("table"), thead = el("thead"), hr = el("tr");
    ["#", "Test question", "Topic the bot chose", "Key points found", "Result"].forEach(function (h) { var th = el("th", "", h); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); tbl.appendChild(thead);
    var tb = el("tbody"), pass = 0, details = el("div", "cb-test-details");
    Engine.tests.forEach(function (t, i) {
      var r = Engine.reply(t.q, {}), low = r.text.toLowerCase();
      var found = t.expect.filter(function (x) { return low.indexOf(x.toLowerCase()) >= 0; });
      var ok = found.length === t.expect.length && r.topic === t.topic;
      if (ok) pass++;
      var tr = el("tr");
      tr.appendChild(el("td", "", String(i + 1)));
      var q = el("td"); var qc = el("code", "", t.q.length > 60 ? t.q.replace(/\s+/g, " ").slice(0, 57) + "..." : t.q.replace(/\s+/g, " ")); q.appendChild(qc); tr.appendChild(q);
      var tp = Engine.BYID[r.topic]; tr.appendChild(el("td", "", tp ? tp.title : r.topic === "debug" ? "Code checker" : r.topic === "chat" ? "Small talk" : String(r.topic)));
      tr.appendChild(el("td", "", found.length + " of " + t.expect.length + ": " + t.expect.join(", ")));
      tr.appendChild(el("td", ok ? "res-ok" : "res-bad", ok ? "Pass" : "Fail"));
      tb.appendChild(tr);
      var d = el("details"), s = el("summary", "", "Answer " + (i + 1) + ": " + t.q.replace(/\s+/g, " ").slice(0, 70)); d.appendChild(s);
      var body = el("div", "cb-bubble"); renderMessage(r.text, body); d.appendChild(body); details.appendChild(d);
    });
    tbl.appendChild(tb);
    var sum = el("p", "test-summary " + (pass === Engine.tests.length ? "ok" : "bad"), pass + " of " + Engine.tests.length + " test questions passed.");
    var wrap = el("div", "table-wrap"); wrap.appendChild(tbl);
    testOut.appendChild(sum); testOut.appendChild(wrap); testOut.appendChild(details);
    testOut.setAttribute("tabindex", "-1"); sum.scrollIntoView({ block: "nearest" });
  });

  /* ---------- start ---------- */
  var starterChips = ["Explain HTML document structure", "How do CSS selectors work?", "What is the difference between let and const?", "Walk me through building a to-do list"];
  function welcome() {
    addMessage("bot", "Hi! I'm **CodeBuddy**, your web development tutor. Ask me about HTML, CSS, or JavaScript, paste code and I'll look for mistakes, or ask for a step-by-step project walkthrough. We can also just chat.\n\nTip: pick a mode above. **Built-in tutor** answers instantly. **On-device AI** lets me talk about any topic.");
  }
  setChips(starterChips); welcome(); setMode("local");
  window.CodeBuddy = { send: send, setMode: setMode };
})();
