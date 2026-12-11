/* site.js - shared by every page: mobile menu, and lesson progress tracking (saved in the visitor's browser). */
(function () {
  var LESSONS = [
    ["introduction.html", "Introduction"], ["ipo.html", "Input, Process, Output"], ["editor.html", "Code Editor"],
    ["html-fundamentals.html", "HTML"], ["css-fundamentals.html", "CSS"], ["js-fundamentals.html", "JavaScript"],
    ["exercises.html", "Exercises"], ["flowcharts.html", "Flowcharts"], ["videos.html", "Videos"],
    ["quiz.html", "Quiz"], ["chatbot.html", "Chatbot"]
  ];
  var KEY = "lwd-visited";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  // Mobile menu
  var btn = document.querySelector(".nav-toggle"), nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  // Remember which lessons were opened
  var page = (location.pathname.split("/").pop() || "index.html");
  var visited = load();
  if (LESSONS.some(function (l) { return l[0] === page; }) && visited.indexOf(page) < 0) { visited.push(page); save(visited); }

  // Progress on the home page
  var box = document.getElementById("progress");
  if (box) {
    var done = LESSONS.filter(function (l) { return visited.indexOf(l[0]) >= 0; }).length, total = LESSONS.length;
    var pct = Math.round(done / total * 100);
    box.querySelector(".progress-text").textContent = done + " of " + total + " lessons opened (" + pct + "%)";
    var fill = box.querySelector(".progress-fill"); fill.style.width = pct + "%";
    var bar = box.querySelector("[role=progressbar]"); bar.setAttribute("aria-valuenow", String(done));
    Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"), function (card) {
      if (visited.indexOf(card.getAttribute("data-lesson")) >= 0) card.classList.add("visited");
    });
    var reset = box.querySelector(".progress-reset");
    if (reset) reset.addEventListener("click", function () { save([]); location.reload(); });
  }

  // Back-to-top button
  var top = document.createElement("button");
  top.type = "button"; top.className = "to-top"; top.setAttribute("aria-label", "Back to top"); top.textContent = "\u2191";
  document.body.appendChild(top);
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 700); }, { passive: true });
})();
