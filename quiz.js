/* quiz.js - interactive multiple-choice quiz.
   Each question has exactly 4 choices and 1 correct answer. Choices are shuffled every time the quiz starts. */
(function () {
  var QUESTIONS = [
    { topic: "Program development stages",
      q: "Which stage of program development is used to find and fix errors in a program?",
      choices: ["Problem identification", "Testing and debugging", "Algorithm design", "Documentation and maintenance"], answer: 1,
      why: "Testing finds problems by running the program with different inputs, and debugging finds the cause and fixes it. Problem identification decides what to solve, algorithm design plans the steps, and documentation records how the program works." },
    { topic: "HTML document structure",
      q: "Which HTML element contains the content that is visible on the web page?",
      choices: ["<head>", "<title>", "<body>", "<meta>"], answer: 2,
      why: "The <body> element holds everything visitors see, such as headings, paragraphs, images, and links. The <head> holds information about the page, like its title and character set." },
    { topic: "HTML elements and attributes",
      q: "In this code, what is href?",
      code: '<a href="https://example.com">Visit</a>',
      choices: ["An attribute that gives the link's destination", "A closing tag", "The text shown to the visitor", "A CSS property"], answer: 0,
      why: "An attribute adds extra information to an element and is written as a name and value inside the opening tag. Here the attribute href has the value https://example.com. The text shown to visitors is the content, \"Visit\"." },
    { topic: "CSS selectors and properties",
      q: "Which CSS selector selects every element that has class=\"note\"?",
      choices: ["#note", "note", ".note", "*note"], answer: 2,
      why: "A class selector starts with a period. #note selects an element by id, and note (with no symbol) would select <note> elements, which do not exist in HTML." },
    { topic: "CSS box model",
      q: "In the CSS box model, what is the order of the layers from the inside to the outside?",
      choices: ["Content, border, padding, margin", "Margin, border, padding, content", "Padding, content, border, margin", "Content, padding, border, margin"], answer: 3,
      why: "The content sits in the middle. Padding surrounds the content, the border surrounds the padding, and the margin is the space outside the border." },
    { topic: "Responsive web design",
      q: "Which CSS feature applies styles only when the screen meets a condition, such as being 600 pixels wide or narrower?",
      choices: ["Media queries", "Inline styles", "Class selectors", "Box shadows"], answer: 0,
      why: "A media query, such as @media (max-width: 600px) { ... }, runs its rules only when its condition is true. This is how layouts change for phones, tablets, and desktops." },
    { topic: "JavaScript variables",
      q: "Which keyword declares a variable whose value cannot be reassigned later?",
      choices: ["let", "var", "const", "new"], answer: 2,
      why: "const creates a constant: trying to assign a new value causes an error. let and var both allow the value to change." },
    { topic: "JavaScript data types",
      q: "What does typeof 42 return in JavaScript?",
      choices: ["\"string\"", "\"number\"", "\"integer\"", "\"digit\""], answer: 1,
      why: "JavaScript has one number type for both whole numbers and decimals, so typeof 42 gives \"number\". There is no separate \"integer\" type in everyday JavaScript." },
    { topic: "Arithmetic operators",
      q: "What is the result of 17 % 5 in JavaScript?",
      choices: ["3", "3.4", "12", "2"], answer: 3,
      why: "The % operator gives the remainder after division. 5 goes into 17 three times (15), and 17 - 15 leaves a remainder of 2. The value 3.4 is what 17 / 5 gives." },
    { topic: "Logical operators",
      q: "What does this expression evaluate to?",
      code: "(5 > 3) || (2 > 4)",
      choices: ["true", "false", "undefined", "an error"], answer: 0,
      why: "The || (OR) operator is true when at least one side is true. 5 > 3 is true, so the whole expression is true, even though 2 > 4 is false." },
    { topic: "Conditional statements",
      q: "What does this code display?",
      code: 'let score = 75;\nif (score >= 90) {\n  console.log("A");\n} else if (score >= 70) {\n  console.log("C");\n} else {\n  console.log("F");\n}',
      choices: ["A", "C", "F", "Nothing"], answer: 1,
      why: "JavaScript checks the conditions from top to bottom and runs only the first one that is true. 75 is not at least 90, but it is at least 70, so the program displays C." },
    { topic: "Loops",
      q: "What does this loop display?",
      code: "for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}",
      choices: ["0 1 2 3", "1 2 3", "1 2", "3"], answer: 1,
      why: "The loop starts with i = 1, repeats while i <= 3, and adds 1 after each pass. So it runs for i = 1, 2, and 3, and stops when i becomes 4." },
    { topic: "Functions",
      q: "What does this code display?",
      code: "function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));",
      choices: ["23", "undefined", "5", "add"], answer: 2,
      why: "The function adds its two inputs, and return sends the result 5 back to the place where the function was called. The value 23 would appear only if the inputs were text, such as \"2\" and \"3\"." },
    { topic: "DOM manipulation",
      q: "Which statement changes the text of the element with the id \"title\"?",
      choices: ['document.getElementById("title").textContent = "Hello";', 'document.getElement("title").text = "Hello";', 'document.title("id").write("Hello");', 'document.find("#title").innerText("Hello");'], answer: 0,
      why: "document.getElementById() finds the element, and its textContent property holds its text. The other options use methods or properties that do not exist in the DOM." },
    { topic: "JavaScript events",
      q: "Which method attaches a function that runs when a button is clicked?",
      choices: ['button.onClickListener(myFunction)', 'button.addEventListener("click", myFunction)', 'button.listen("click" => myFunction)', 'button.addEvent(click, myFunction)'], answer: 1,
      why: "addEventListener takes the event name (as text) and the function to run. It is the standard way to react to clicks, key presses, and other events." }
  ];

  var root = document.getElementById("quiz");
  var order, idx, score, results, answered, view;

  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function start() {
    // For each question, shuffle the order of the four choices but remember which one is correct.
    order = QUESTIONS.map(function (q) {
      var items = shuffle(q.choices.map(function (text, i) { return { text: text, correct: i === q.answer }; }));
      return { q: q, items: items };
    });
    idx = 0; score = 0; results = []; answered = false;
    renderQuestion(true);
  }

  function renderQuestion(focus) {
    root.textContent = "";
    var item = order[idx], q = item.q, total = order.length;

    var top = el("div", "quiz-top");
    var prog = el("p", "quiz-progress", "Question " + (idx + 1) + " of " + total);
    var sc = el("p", "quiz-score", "Score: " + score + " of " + idx);
    sc.setAttribute("aria-live", "polite");
    top.appendChild(prog); top.appendChild(sc);
    var bar = el("div", "quiz-bar"); bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", String(total)); bar.setAttribute("aria-valuenow", String(idx));
    bar.setAttribute("aria-label", "Quiz progress");
    var fill = el("div", "quiz-fill"); fill.style.width = (idx / total * 100) + "%"; bar.appendChild(fill);

    var card = el("div", "quiz-card");
    card.appendChild(el("p", "quiz-topic", "Topic: " + q.topic));
    var h = el("h2", "quiz-q", q.q); h.tabIndex = -1; h.id = "q-heading";
    card.appendChild(h);
    if (q.code) { var pre = el("pre"); pre.appendChild(el("code", "", q.code)); card.appendChild(pre); }

    var list = el("div", "quiz-choices"); list.setAttribute("role", "group"); list.setAttribute("aria-labelledby", "q-heading");
    var letters = ["A", "B", "C", "D"], btns = [];
    item.items.forEach(function (c, i) {
      var b = el("button", "quiz-choice"); b.type = "button";
      b.appendChild(el("span", "quiz-letter", letters[i]));
      b.appendChild(el("span", "quiz-text", c.text));
      b.appendChild(el("span", "quiz-mark", ""));
      b.addEventListener("click", function () { choose(i); });
      list.appendChild(b); btns.push(b);
    });
    card.appendChild(list);
    var fb = el("div", "quiz-feedback"); fb.setAttribute("aria-live", "polite"); fb.hidden = true;
    card.appendChild(fb);
    var next = el("button", "quiz-next", idx === total - 1 ? "See my results" : "Next question"); next.type = "button"; next.hidden = true;
    next.addEventListener("click", function () { idx++; if (idx < total) renderQuestion(true); else renderResults(); });
    card.appendChild(next);
    card.appendChild(el("p", "hint", "Tip: press 1, 2, 3, or 4 to choose an answer."));

    root.appendChild(top); root.appendChild(bar); root.appendChild(card);
    answered = false;
    view = { btns: btns, fb: fb, next: next, item: item, sc: sc, fill: fill, bar: bar };
    if (focus) h.focus();
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    var v = view, item = v.item, picked = item.items[i], correctIdx = -1;
    item.items.forEach(function (c, k) { if (c.correct) correctIdx = k; });
    v.btns.forEach(function (b, k) {
      b.disabled = true;
      if (k === correctIdx) { b.classList.add("correct"); b.lastChild.textContent = k === i ? "Correct" : "Correct answer"; }
      else if (k === i) { b.classList.add("wrong"); b.lastChild.textContent = "Your answer"; }
    });
    if (picked.correct) score++;
    results.push({ q: item.q, picked: picked.text, correct: item.items[correctIdx].text, ok: picked.correct });
    v.fb.hidden = false;
    v.fb.className = "quiz-feedback " + (picked.correct ? "ok" : "bad");
    v.fb.textContent = "";
    v.fb.appendChild(el("strong", "", picked.correct ? "Correct! " : "Not quite. The correct answer is " + ["A", "B", "C", "D"][correctIdx] + ". "));
    v.fb.appendChild(document.createTextNode(item.q.why));
    v.sc.textContent = "Score: " + score + " of " + (idx + 1);
    v.fill.style.width = ((idx + 1) / order.length * 100) + "%";
    v.bar.setAttribute("aria-valuenow", String(idx + 1));
    v.next.hidden = false; v.next.focus();
  }

  function renderResults() {
    root.textContent = "";
    var total = order.length, pct = Math.round(score / total * 100);
    var msg = pct === 100 ? "Perfect score! You have mastered these topics."
      : pct >= 80 ? "Great work! You have a strong understanding of web development basics."
      : pct >= 60 ? "Good effort! Review the topics you missed and try again."
      : "Keep practicing! Review the lessons below and take the quiz again.";
    var card = el("div", "quiz-card quiz-results");
    var h = el("h2", "", "Your results"); h.tabIndex = -1; h.id = "results-heading"; card.appendChild(h);
    card.appendChild(el("p", "quiz-big", score + " out of " + total + " correct (" + pct + "%)"));
    card.appendChild(el("p", "", msg));
    var wrap = el("div", "table-wrap"), tbl = el("table");
    var thead = el("thead"), hr = el("tr");
    ["Question topic", "Your answer", "Result"].forEach(function (t) { var th = el("th", "", t); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); tbl.appendChild(thead);
    var tb = el("tbody");
    results.forEach(function (r) {
      var tr = el("tr");
      tr.appendChild(el("th", "", r.q.topic)); tr.firstChild.scope = "row";
      tr.appendChild(el("td", "", r.picked));
      var td = el("td", r.ok ? "res-ok" : "res-bad", r.ok ? "Correct" : "Incorrect"); tr.appendChild(td);
      tb.appendChild(tr);
    });
    tbl.appendChild(tb); wrap.appendChild(tbl); card.appendChild(wrap);
    var missed = results.filter(function (r) { return !r.ok; });
    if (missed.length) {
      card.appendChild(el("h3", "", "Review the questions you missed"));
      missed.forEach(function (r) {
        var d = el("div", "quiz-review");
        d.appendChild(el("p", "", r.q.q)); d.firstChild.style.fontWeight = "700";
        d.appendChild(el("p", "", "Correct answer: " + r.correct));
        d.appendChild(el("p", "", r.q.why));
        card.appendChild(d);
      });
    }
    var again = el("button", "quiz-next", "Restart quiz"); again.type = "button";
    again.addEventListener("click", start);
    card.appendChild(again);
    root.appendChild(card);
    h.focus();
  }

  document.addEventListener("keydown", function (e) {
    if (!view || answered || !document.getElementById("q-heading")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4) { e.preventDefault(); choose(n - 1); }
  });

  // Intro screen
  function intro() {
    root.textContent = "";
    var card = el("div", "quiz-card");
    card.appendChild(el("h2", "", "Ready to test your knowledge?"));
    card.appendChild(el("p", "", "The quiz has " + QUESTIONS.length + " multiple-choice questions. Each question has four choices and one correct answer. You get feedback and an explanation right after you answer, and your score is added up automatically."));
    var b = el("button", "quiz-next", "Start quiz"); b.type = "button"; b.addEventListener("click", start);
    card.appendChild(b); root.appendChild(card);
  }
  intro();
})();
