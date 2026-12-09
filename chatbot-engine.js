/* chatbot-engine.js - the built-in "CodeBuddy" tutor. Runs entirely in the browser, no network needed.
   It understands web development questions, analyzes pasted code for common errors, remembers the
   conversation topic for follow-up questions, and handles everyday small talk. */
(function () {
  function code(lang, body) { return "```" + lang + "\n" + body + "\n```"; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------------- Knowledge base ---------------- */
  var T = [
    { id: "html-structure", title: "HTML document structure",
      keys: [/doctype|boilerplate/, /html (document )?(structure|skeleton|layout|template|basics)/, /structure of (an |a )?(html|web ?page)/, /<head>|<body>|<html>/, /\bhead and body\b|basic html page/],
      explain: "Every HTML page follows the same outline:\n- **<!DOCTYPE html>** tells the browser this is modern HTML.\n- **<html>** wraps the whole page. Add lang=\"en\" so browsers and screen readers know the language.\n- **<head>** holds information *about* the page that is not shown on it: the title, character set, and links to CSS.\n- **<body>** holds everything visitors actually see: headings, text, images, links.",
      example: code("html", '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>My Page</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Hello, world!</h1>\n  <script src="app.js"></script>\n</body>\n</html>'),
      mistakes: "- Putting visible content in the <head> instead of the <body>.\n- Forgetting <!DOCTYPE html>, which can switch the browser into an old compatibility mode.\n- Forgetting the viewport meta tag, which makes pages look tiny on phones.",
      analogy: "Think of the page like a book: the head is the cover and library info, and the body is the pages you read.",
      related: ["html-elements", "html-semantic", "css-intro"] },
    { id: "html-elements", title: "HTML elements and attributes",
      keys: [/\belements?\b.*\battributes?\b|\battributes?\b.*\belements?\b/, /\bhtml (tags?|elements?|attributes?)\b/, /what (is|are) (a |an )?(html )?(tag|element|attribute)s?/, /opening tag|closing tag|void element/, /\bhref\b|\bsrc\b|\balt\b/],
      explain: "An **element** is a building block of a page, usually made of an opening tag, content, and a closing tag. An **attribute** gives an element extra information and is written as name=\"value\" inside the opening tag.\n- Element: <p>Hello</p>\n- Attribute: href in <a href=\"page.html\">, src and alt in <img>, class and id on almost anything.\n- **Void elements** such as <img>, <br>, and <input> have no content and no closing tag.",
      example: code("html", '<a href="https://example.com" target="_blank">Visit</a>\n<img src="photo.jpg" alt="A dog playing in the park">\n<p class="intro" id="first">Hello!</p>'),
      mistakes: "- Forgetting the closing tag (</p>, </div>), which makes later content nest in the wrong place.\n- Leaving out quotes around attribute values.\n- Forgetting alt on images, which hurts accessibility.",
      analogy: "An element is like a labeled box; attributes are the stickers on the box that add details.",
      related: ["html-structure", "html-text", "html-links-images"] },
    { id: "html-text", title: "Headings and paragraphs",
      keys: [/headings?|\bh[1-6]\b/, /paragraphs?|\b<p>/, /line break|<br>|bold|italic|<strong>|<em>/],
      explain: "Headings (<h1> to <h6>) create the outline of a page. Use one <h1> for the main title and lower levels for sections. Paragraphs use <p>. Use <strong> for important text and <em> for emphasis, and <br> for a line break.",
      example: code("html", '<h1>My Blog</h1>\n<h2>Today</h2>\n<p>This is a <strong>very important</strong> and <em>emphasized</em> sentence.</p>'),
      mistakes: "- Choosing a heading level for its size instead of its meaning (use CSS for size).\n- Typing several spaces or blank lines and expecting them to show; HTML collapses them.",
      analogy: "Headings are like chapter and section titles in a book.",
      related: ["html-elements", "html-lists-tables", "css-colors-fonts"] },
    { id: "html-links-images", title: "Links and images",
      keys: [/\blinks?\b|hyperlink|<a>|anchor/, /\bimages?\b|<img>|picture|photo/],
      explain: "Links use the anchor element <a> with an href attribute for the destination. Images use <img> with src (the file) and alt (a text description for people who cannot see it). A link can point to another site, another page of yours, or a spot on the same page using #id.",
      example: code("html", '<a href="about.html">About me</a>\n<a href="https://example.com" target="_blank" rel="noopener">External site</a>\n<img src="images/cat.jpg" alt="A gray cat sleeping on a sofa" width="300">'),
      mistakes: "- A wrong file path in src or href (check folder names and capital letters).\n- Missing alt text.\n- target=\"_blank\" without rel=\"noopener\".",
      analogy: "A link is a doorway to another place; an image tag is a picture frame pointing at a file.",
      related: ["html-elements", "html-lists-tables", "html-forms"] },
    { id: "html-lists-tables", title: "Lists and tables",
      keys: [/\blists?\b|<ul>|<ol>|<li>|bullet/, /\btables?\b|<table>|<tr>|<td>|<th>/],
      explain: "Use <ul> for bulleted lists and <ol> for numbered lists, with one <li> per item. Tables show data in rows and columns: <tr> is a row, <th> a header cell, and <td> a data cell. Wrap header rows in <thead> and the rest in <tbody>.",
      example: code("html", '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>\n\n<table>\n  <thead><tr><th>Name</th><th>Score</th></tr></thead>\n  <tbody><tr><td>Ana</td><td>95</td></tr></tbody>\n</table>'),
      mistakes: "- Putting text directly inside <ul> without <li>.\n- Using tables for page layout; use CSS flexbox or grid instead.",
      analogy: "A list is a shopping list; a table is a spreadsheet.",
      related: ["html-text", "html-forms", "css-flexbox"] },
    { id: "html-forms", title: "Forms and input fields",
      keys: [/\bforms?\b|<form>/, /\binputs?\b|<input>|textarea|checkbox|radio button|dropdown|<select>/, /\blabel\b/],
      explain: "Forms collect information. A <form> contains fields such as <input>, <select>, and <textarea>. The type attribute changes the input (text, email, password, number, checkbox, radio). Every field should have a <label> linked by matching for and id. Attributes like required, min, and max make the browser validate input.",
      example: code("html", '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" required>\n  <button type="submit">Sign up</button>\n</form>'),
      mistakes: "- Missing labels, which makes forms hard to use with a screen reader.\n- Forgetting name attributes when sending data to a server.\n- Not stopping the default submit (event.preventDefault()) when handling a form with JavaScript.",
      analogy: "A form is a paper questionnaire; each input is one blank to fill in.",
      related: ["html-elements", "js-events", "js-dom"] },
    { id: "css-centering", title: "Centering things with CSS",
      keys: [/\bcent(er|re|ered|ering)\b/, /\b(cent(er|re)|middle|align)\b.*\b(div|text|image|box|element|button|vertically|horizontally)\b|\b(div|text|image|box|element|button)\b.*\bcent(er|re)\b/],
      explain: "How you center depends on what you are centering:\n- **Text inside a box:** text-align: center on the parent.\n- **A block with a set width:** margin: 0 auto.\n- **Anything, both directions:** make the parent a flex container with display: flex, justify-content: center (horizontal), and align-items: center (vertical). The parent needs some height for vertical centering to be visible.\n- **Grid shortcut:** display: grid with place-items: center.",
      example: code("css", '.parent {\n  display: flex;\n  justify-content: center;  /* horizontal */\n  align-items: center;      /* vertical */\n  height: 200px;\n}\n\n.block { width: 300px; margin: 0 auto; }\n.title { text-align: center; }'),
      mistakes: "- Putting the centering rules on the child instead of the parent (for flex and grid).\n- Trying to center vertically when the parent has no height.\n- Using margin: auto on an element that has no width.",
      analogy: "Centering is like placing a picture in the middle of a wall: first you must know the size of the wall (the parent).",
      related: ["css-flexbox", "css-grid", "css-box-model"] },
    { id: "html-semantic", title: "Semantic HTML",
      keys: [/semantic/, /<header>|<footer>|<nav>|<main>|<article>|<section>|<aside>/, /\bdiv\b.*\bspan\b|\bdivs?\b|containers?/],
      explain: "Semantic elements describe the meaning of each part of a page: <header>, <nav>, <main>, <section>, <article>, <aside>, and <footer>. They help screen readers, search engines, and other developers. <div> and <span> are generic containers with no meaning, so use them only when no semantic element fits.",
      example: code("html", '<header><h1>My Site</h1></header>\n<nav><a href="/">Home</a></nav>\n<main>\n  <article><h2>Post title</h2><p>Text...</p></article>\n</main>\n<footer>Copyright 2026</footer>'),
      mistakes: "- Building a whole page from nothing but <div> elements.\n- Using more than one <main> on a page.",
      analogy: "Semantic tags are labeled rooms in a house (kitchen, bedroom); a div is an unlabeled room.",
      related: ["html-structure", "css-flexbox", "css-responsive"] },
    { id: "css-intro", title: "What CSS is and how to add it",
      keys: [/what is css|css (basics|intro|stands)|cascading/, /inline (css|style)|internal (css|style)|external (css|style)|<style>|stylesheet|link.*css/, /\bstyling\b|\bstyle (a|the|my) (page|site)\b/],
      explain: "CSS (Cascading Style Sheets) controls how HTML looks: colors, fonts, spacing, and layout. A rule has a **selector** and **declarations**: p { color: blue; }. You can add CSS three ways:\n- **Inline:** the style attribute on one element.\n- **Internal:** a <style> element in the page.\n- **External:** a separate .css file linked with <link>. This is best because many pages can share it.",
      example: code("html", '<link rel="stylesheet" href="style.css">\n\n/* style.css */\np {\n  color: #1f5fbf;\n  font-size: 18px;\n}'),
      mistakes: "- Forgetting the semicolon between declarations.\n- A wrong path in the <link> tag, so no styles load.\n- Forgetting that later rules override earlier ones of the same strength (the cascade).",
      analogy: "HTML is the skeleton and CSS is the clothing and decoration.",
      related: ["css-selectors", "css-colors-fonts", "css-box-model"] },
    { id: "css-selectors", title: "CSS selectors and properties",
      keys: [/selectors?/, /class selector|id selector|\.[a-z-]+ ?\{|#[a-z-]+ ?\{/, /pseudo|:hover|specificity|descendant/, /\bproperty\b|\bproperties\b|declaration/],
      explain: "A selector chooses which elements to style; properties and values say how.\n- **Element:** p { } styles every paragraph.\n- **Class:** .note { } styles elements with class=\"note\" (reusable).\n- **ID:** #title { } styles the one element with that id.\n- **Descendant:** ul li { } styles list items inside a list.\n- **Pseudo-class:** a:hover { } styles a link under the pointer.\nIf rules conflict, the more specific selector wins (id beats class, class beats element).",
      example: code("css", 'p { color: #333; }\n.note { background: #fff4cc; padding: 6px; }\n#title { color: #1f5fbf; }\nnav a:hover { color: crimson; }'),
      mistakes: "- Using # for a class or . for an id.\n- A typo in the property name (colour instead of color).\n- Overusing !important instead of fixing specificity.",
      analogy: "A selector is like an address that says which houses get painted; the declarations are the paint colors.",
      related: ["css-intro", "css-colors-fonts", "css-box-model"] },
    { id: "css-colors-fonts", title: "Colors, backgrounds, and fonts",
      keys: [/colou?rs?|background|gradient|\bhex\b|rgb|hsl/, /\bfonts?\b|typography|text-align|font-size|font-family|line-height/, /shadow|border-radius|rounded/],
      explain: "Colors can be names (tomato), hex codes (#1f5fbf), rgb(), or hsl(). The background properties set a color, image, or gradient. For text, font-family picks the typeface (list fallbacks), font-size and font-weight set size and boldness, line-height sets spacing between lines, and text-align aligns text. Borders and shadows come from border, border-radius, and box-shadow.",
      example: code("css", 'body {\n  font-family: Arial, sans-serif;\n  background-color: #f4f7fb;\n  color: #1c2b3a;\n  line-height: 1.6;\n}\n.card {\n  background: linear-gradient(90deg, #1f5fbf, #f2b705);\n  border-radius: 10px;\n  box-shadow: 3px 3px 8px rgba(0, 0, 0, 0.25);\n}'),
      mistakes: "- Low contrast between text and background, which is hard to read.\n- A font name with spaces but no quotes in font-family.\n- Hex codes with the wrong number of digits.",
      analogy: "These properties are the paint, the lettering, and the frame of your page.",
      related: ["css-selectors", "css-box-model", "css-flexbox"] },
    { id: "css-box-model", title: "The CSS box model (margin, padding, border)",
      keys: [/box model|box-sizing|border-box|content-box/, /\bmargins?\b|\bpadding\b|\bborders?\b/],
      explain: "Every element is a box made of four layers, from the inside out: **content**, **padding** (space inside the border), **border**, and **margin** (space outside the border). By default, width sets only the content, so padding and border make the box wider. Setting box-sizing: border-box makes width include padding and border, which is easier to plan.",
      example: code("css", '* { box-sizing: border-box; }\n.box {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid #1f5fbf;\n  margin: 10px;\n}'),
      mistakes: "- Confusing margin (outside) with padding (inside).\n- A layout that overflows because width plus padding is wider than the container.\n- Not knowing that vertical margins between blocks can collapse together.",
      analogy: "A framed picture: the picture is the content, the matting is padding, the frame is the border, and the wall space around it is the margin.",
      related: ["css-selectors", "css-flexbox", "css-responsive"] },
    { id: "css-flexbox", title: "Flexbox",
      keys: [/flex(box)?\b|justify-content|align-items|flex-wrap/],
      explain: "Flexbox lays items out in one direction, a row or a column. Set display: flex on the container. Then justify-content spaces items along the main axis, align-items aligns them across it, gap adds space between them, and flex-wrap lets them move to a new line. flex: 1 on an item makes it share leftover space.",
      example: code("css", '.row {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 10px;\n}\n.row .grow { flex: 1; }'),
      mistakes: "- Putting display: flex on the items instead of the container.\n- Mixing up justify-content (main axis) and align-items (cross axis).",
      analogy: "Flexbox is like a shelf where you decide how books are spaced along it.",
      related: ["css-grid", "css-responsive", "css-box-model"] },
    { id: "css-grid", title: "CSS Grid",
      keys: [/\bgrid\b|grid-template|\bfr\b|repeat\(/],
      explain: "Grid lays items out in rows and columns at the same time. Set display: grid and define columns with grid-template-columns. The fr unit means a fraction of the free space, repeat() avoids repetition, and gap sets spacing. An item can span several cells with grid-column: span 2. repeat(auto-fit, minmax(150px, 1fr)) makes a layout that adapts to the screen without media queries.",
      example: code("css", '.gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));\n  gap: 12px;\n}\n.wide { grid-column: span 2; }'),
      mistakes: "- Using Grid when a simple one-direction Flexbox row would do.\n- Forgetting display: grid on the container.",
      analogy: "Grid is like a spreadsheet where you place content into cells.",
      related: ["css-flexbox", "css-responsive", "css-box-model"] },
    { id: "css-responsive", title: "Responsive web design and media queries",
      keys: [/responsive|mobile[- ]?(friendly|first)|media quer|breakpoint|viewport|screen size/, /different (screen|device)s?|phone and desktop|adapt/],
      explain: "Responsive design makes one page work on phones, tablets, and desktops. The main ideas are:\n- Add the **viewport meta tag** so phones use the real screen width.\n- Use flexible units (%, rem, fr) and max-width instead of fixed pixel widths.\n- Make images fluid with max-width: 100%.\n- Use **flexbox or grid** layouts that wrap.\n- Use **media queries** to change styles at certain screen widths.",
      example: code("css", '.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\n\n@media (max-width: 600px) {\n  .cards { grid-template-columns: 1fr; }\n}\n\nimg { max-width: 100%; height: auto; }'),
      mistakes: "- Forgetting <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.\n- Fixed widths in pixels that cause sideways scrolling on phones.\n- Testing only on a desktop screen.",
      analogy: "Responsive design is like water taking the shape of whatever glass it is poured into.",
      related: ["css-flexbox", "css-grid", "project-website"] },
    { id: "js-intro", title: "What JavaScript is and its basic syntax",
      keys: [/what is (java ?script|js)|java ?script (basics|intro|syntax)|\bjs syntax\b|syntax/, /statement|semicolon|comment|case[- ]sensitive/, /how does java ?script work|learn java ?script/],
      explain: "JavaScript is the programming language that makes web pages interactive. Basic syntax rules:\n- A program is a list of **statements**, usually ending in a semicolon.\n- **Case matters:** score and Score are different names.\n- Use // for a one-line comment and /* */ for longer ones.\n- Curly braces { } group code into blocks, and parentheses ( ) hold inputs and conditions.\n- Text goes in quotes (\"hello\"). JavaScript runs in the browser, and you can see output in the console.",
      example: code("javascript", '// This is a comment\nlet name = "Sam";\nconsole.log("Hello, " + name);\nalert("Welcome!");'),
      mistakes: "- Mismatched quotes or brackets.\n- Wrong capitalization, such as Console.log instead of console.log.\n- Forgetting that JavaScript and Java are different languages.",
      analogy: "If HTML is the structure and CSS the look, JavaScript is the behavior: the muscles that make things move.",
      related: ["js-variables", "js-datatypes", "js-functions"] },
    { id: "js-variables", title: "Variables (let, const, var)",
      keys: [/variables?|\blet\b.*\bconst\b|\bconst\b|\bvar\b|declare|reassign/],
      explain: "A variable is a named container for a value.\n- **let** is for values that will change.\n- **const** is for values that should not be reassigned. Use it by default.\n- **var** is the old way; it is not limited to a block and can cause surprises, so avoid it.\nlet and const only exist inside the curly braces where you declare them (block scope). Trying to assign a new value to a const causes an error.",
      example: code("javascript", 'let score = 10;\nscore = 15;          // allowed\n\nconst pi = 3.14159;\n// pi = 3;          // Error: Assignment to constant variable\n\nif (true) {\n  let inside = "only here";\n}\n// console.log(inside); // Error: inside is not defined'),
      mistakes: "- Reassigning a const.\n- Using a variable before declaring it.\n- Declaring the same name twice with let.",
      analogy: "A variable is a labeled jar. With let you can swap what is inside; with const the lid is glued shut.",
      related: ["js-datatypes", "js-operators", "js-functions"] },
    { id: "js-datatypes", title: "Data types",
      keys: [/data ?types?|typeof|\bstring\b|\bnumber\b|\bboolean\b|undefined|\bnull\b|\bnan\b/],
      explain: "Every value has a type:\n- **string:** text, such as \"hello\"\n- **number:** whole numbers and decimals, such as 42 or 3.14\n- **boolean:** true or false\n- **undefined:** a variable with no value yet\n- **null:** an intentionally empty value\n- **object** (including arrays): grouped data\nThe typeof operator tells you a value's type. Note that typeof null returns \"object\", a well-known quirk. Convert between types with Number(\"12\") and String(12).",
      example: code("javascript", 'console.log(typeof "Hi");     // "string"\nconsole.log(typeof 42);       // "number"\nconsole.log(typeof true);     // "boolean"\nconsole.log("5" + 3);         // "53" (text joined)\nconsole.log("5" - 3);         // 2 (converted to number)\nconsole.log(Number("12") + 1); // 13'),
      mistakes: "- Adding numbers that are really text (\"2\" + \"3\" gives \"23\").\n- Forgetting that input from forms is always a string.",
      analogy: "Types are like kinds of containers: a text box, a calculator number, and a light switch (true or false).",
      related: ["js-variables", "js-operators", "js-arrays"] },
    { id: "js-operators", title: "Arithmetic, comparison, and logical operators",
      keys: [/operators?|arithmetic|modulo|remainder|\b%\b|===|logical|&&|\|\||comparison|\bequal(s|ity)?\b/],
      explain: "- **Arithmetic:** + - * / % (remainder) ** (power) and ++ / -- to add or subtract one.\n- **Comparison:** > < >= <= and equality. Use === (strict, same type) instead of == (which converts types).\n- **Logical:** && (AND, both true), || (OR, at least one true), ! (NOT, flips true and false).\nComparisons and logical operators produce true or false, which conditions use.",
      example: code("javascript", 'console.log(17 % 5);            // 2\nconsole.log(5 === "5");         // false\nconsole.log(5 == "5");          // true (avoid)\nlet age = 20, hasTicket = true;\nconsole.log(age >= 18 && hasTicket); // true'),
      mistakes: "- Writing = (assign) when you mean === (compare).\n- Forgetting that % gives a remainder, not a percent.",
      analogy: "Operators are the verbs of a program: they combine and compare values.",
      related: ["js-conditionals", "js-datatypes", "js-loops"] },
    { id: "js-conditionals", title: "Conditional statements (if, else if, else)",
      keys: [/conditional|\bif\b|else if|\belse\b|switch|decision|ternary/],
      explain: "Conditionals let a program choose what to run. if runs a block when its condition is true, else if checks another condition, and else runs when nothing above matched. JavaScript checks from top to bottom and runs only the first true branch, so order matters, for example check the highest grade first.",
      example: code("javascript", 'let score = 75;\nif (score >= 90) {\n  console.log("A");\n} else if (score >= 70) {\n  console.log("C");\n} else {\n  console.log("Keep practicing");\n}\n// prints: C'),
      mistakes: "- Using = instead of === inside the condition.\n- Putting a semicolon right after if (...).\n- Checking conditions in the wrong order.",
      analogy: "It is a fork in the road: the program takes the first path whose sign is true.",
      related: ["js-operators", "js-loops", "js-functions"] },
    { id: "js-loops", title: "Loops (for and while)",
      keys: [/loops?|\bfor\b|\bwhile\b|iterate|iteration|repeat|for\.\.\.of|foreach/],
      explain: "Loops repeat code. A **for** loop has a start, a condition, and a step: for (let i = 1; i <= 3; i++). Use it when you know how many times to repeat. A **while** loop repeats as long as its condition is true, so something inside must eventually make it false or it never ends. for...of loops through each item of an array.",
      example: code("javascript", 'for (let i = 1; i <= 3; i++) {\n  console.log(i);     // 1, 2, 3\n}\n\nlet n = 1;\nwhile (n < 100) {\n  n = n * 2;\n}\nconsole.log(n);       // 128\n\nfor (const fruit of ["apple", "pear"]) {\n  console.log(fruit);\n}'),
      mistakes: "- An infinite loop because the counter never changes the right way.\n- Off-by-one errors (< versus <=).\n- Commas instead of semicolons in the for header.",
      analogy: "A loop is like running laps: the same route again and again until you reach the count.",
      related: ["js-conditionals", "js-arrays", "js-functions"] },
    { id: "js-functions", title: "Functions",
      keys: [/functions?|arrow function|=>|\breturn\b|parameters?|arguments?|callback/],
      explain: "A function is a reusable block of code with a name. Define it once and call it many times. **Parameters** are the inputs, and **return** sends back a result. Arrow functions (=>) are a shorter way to write them, and parameters can have default values. A function that does not return anything gives back undefined.",
      example: code("javascript", 'function greet(name) {\n  return "Hello, " + name + "!";\n}\nconsole.log(greet("Maria"));\n\nconst square = (x) => x * x;\nconsole.log(square(7));     // 49\n\nfunction area(w, h = 10) { return w * h; }\nconsole.log(area(5));       // 50'),
      mistakes: "- Forgetting return, so you get undefined.\n- Writing greet instead of greet() when you want to call the function.\n- Using a variable outside the function that is not in scope.",
      analogy: "A function is a recipe: you write it once, then cook it whenever you need it, with different ingredients each time.",
      related: ["js-variables", "js-events", "js-arrays"] },
    { id: "js-arrays", title: "Arrays and objects",
      keys: [/arrays?|\bobjects?\b|\bpush\b|\bmap\b|\bfilter\b|\bjson\b|properties of an object/],
      explain: "An **array** is an ordered list read by position, starting at 0: colors[0]. Handy methods include push (add), map (transform every item), and filter (keep items that pass a test). An **object** stores named properties as key and value pairs, read with dot notation: student.name. Arrays of objects are how much real data is stored.",
      example: code("javascript", 'const colors = ["red", "green"];\ncolors.push("blue");\nconsole.log(colors[0], colors.length); // red 3\n\nconst student = { name: "Ana", age: 16 };\nstudent.age = 17;\nconsole.log(student.name);\n\nconst nums = [1, 2, 3, 4];\nconsole.log(nums.filter(n => n % 2 === 0)); // [2, 4]'),
      mistakes: "- Starting to count at 1 instead of 0.\n- Writing array.length() with parentheses (it is a property: array.length).",
      analogy: "An array is a numbered row of lockers; an object is a filing cabinet with labeled drawers.",
      related: ["js-loops", "js-datatypes", "js-dom"] },
    { id: "js-dom", title: "DOM manipulation",
      keys: [/\bdom\b|document object model|getelementbyid|queryselector|textcontent|innerhtml|createelement|appendchild|classlist|change (the )?(text|style|content)/],
      explain: "The DOM (Document Object Model) is the browser's live model of your page. JavaScript can find elements and change them.\n- **Select:** document.getElementById(\"id\") or document.querySelector(\".class\").\n- **Change text:** element.textContent = \"New text\".\n- **Change style or classes:** element.style.color = \"red\" or element.classList.toggle(\"active\").\n- **Create and add:** document.createElement(\"li\") then parent.appendChild(li).\nPrefer textContent over innerHTML when inserting user text, because innerHTML can run harmful HTML.",
      example: code("javascript", 'const title = document.getElementById("title");\ntitle.textContent = "Changed by JavaScript";\ntitle.classList.add("highlight");\n\nconst li = document.createElement("li");\nli.textContent = "New item";\ndocument.querySelector("ul").appendChild(li);'),
      mistakes: "- Running the script before the element exists (put the <script> at the end of <body>).\n- A wrong id or selector, so the result is null and you get \"Cannot set properties of null\".\n- Typos such as getElementByID instead of getElementById.",
      analogy: "The DOM is a family tree of your page that JavaScript can climb, edit, and add new branches to.",
      related: ["js-events", "js-variables", "project-todo"] },
    { id: "js-events", title: "Event handling",
      keys: [/events?\b|addeventlistener|\bclick\b|onclick|keydown|mouseover|submit|listener|handler|button (does|do|work)/],
      explain: "An event is something that happens on the page: a click, a key press, typing, a form submit. You react with addEventListener(eventName, function). The function receives an event object with details such as event.target (the element involved) and event.key (the key pressed). Common events: click, input, keydown, submit, mouseover.",
      example: code("javascript", 'const btn = document.getElementById("btn");\nbtn.addEventListener("click", function (event) {\n  console.log("Clicked!", event.target);\n});\n\ndocument.getElementById("name").addEventListener("input", (e) => {\n  console.log(e.target.value);\n});'),
      mistakes: "- Writing btn.addEventListener(\"click\", myFunction()) with parentheses, which runs the function immediately.\n- Attaching a listener to an element that does not exist yet.\n- Forgetting event.preventDefault() on form submit.",
      analogy: "An event listener is a doorbell: you decide what happens when someone presses it.",
      related: ["js-dom", "js-functions", "project-calculator"] },
    { id: "js-debug", title: "Debugging and finding errors",
      keys: [/debug|console\.log|devtools|developer tools|inspect|find (the )?(bug|error)|why (is|isn.t|doesn.t|does not|won.t)|not working|doesn.t work|isn.t working|error message|uncaught|undefined is not|cannot read/],
      explain: "A step-by-step way to find a bug:\n1. Open the browser developer tools (F12) and read the **Console**. The message and line number point to the problem.\n2. Check the common causes: typos, missing brackets or quotes, wrong file paths, and code running before the element exists.\n3. Add console.log() to print variable values and see where reality differs from what you expected.\n4. Use the Elements tab to confirm your HTML and CSS are applied.\n5. Change one thing at a time and test again.\nYou can also paste your code here and I will look for common mistakes.",
      example: code("javascript", 'const total = price * quantity;\nconsole.log("price:", price, "quantity:", quantity, "total:", total);'),
      mistakes: "- Ignoring the Console error message.\n- Changing many things at once so you cannot tell what fixed it.",
      analogy: "Debugging is detective work: gather clues, form a guess, and test it.",
      related: ["js-intro", "js-dom", "program-stages"] },
    { id: "web-overview", title: "What web development is",
      keys: [/web development|front[- ]?end|back[- ]?end|full[- ]?stack|what is html\b|html css (and )?java ?script|how (do )?websites? work|become a (web )?developer/],
      explain: "Web development is building websites and web apps. Three languages power the front end, which runs in the visitor's browser:\n- **HTML** gives structure and content.\n- **CSS** controls the look.\n- **JavaScript** adds behavior.\nThe **back end** runs on a server (with languages such as Node.js, Python, or PHP) and handles databases, logins, and business rules. A good learning path is HTML, then CSS, then JavaScript, with a small project at each step.",
      example: code("html", '<h1 id="msg">Hello</h1>                 <!-- HTML: structure -->\n<style>h1 { color: royalblue; }</style>  <!-- CSS: style -->\n<script>\n  document.getElementById("msg").onclick = () => alert("Hi!"); // JS: behavior\n</script>'),
      mistakes: "- Skipping the basics and jumping straight to frameworks.\n- Only watching tutorials without building your own projects.",
      analogy: "A website is like a house: HTML is the frame, CSS the paint and furniture, JavaScript the electricity.",
      related: ["html-structure", "css-intro", "js-intro"] },
    { id: "program-stages", title: "Stages of program development",
      keys: [/program(ming)? development|development (life ?cycle|stages?|process)|software (life ?cycle|development)|\bsdlc\b|stages of/],
      explain: "Programs are built in seven stages:\n1. **Problem identification:** decide exactly what to solve.\n2. **Problem analysis:** list the inputs, processing, and outputs.\n3. **Algorithm design:** write the step-by-step solution.\n4. **Flowchart development:** draw the logic with standard shapes.\n5. **Coding and implementation:** write the program.\n6. **Testing and debugging:** find and fix errors.\n7. **Documentation and maintenance:** explain it and keep it working.\nThe process is a cycle, because maintenance often leads to new problems.",
      example: code("javascript", '// Problem: tell if a number is even or odd\n// Input: a number | Process: number % 2 | Output: "Even" or "Odd"\nlet number = 7;\nconsole.log(number % 2 === 0 ? "Even" : "Odd");'),
      mistakes: "- Starting to code before understanding the problem.\n- Skipping testing with unusual input such as zero or empty values.",
      analogy: "It is like building a house: plan, draw blueprints, build, inspect, and then maintain.",
      related: ["ipo-flowchart", "js-debug", "project-website"] },
    { id: "ipo-flowchart", title: "Input, process, output and flowcharts",
      keys: [/\bipo\b|input.{0,10}process.{0,10}output|flow ?charts?|algorithm|pseudocode/],
      explain: "Every program takes **input**, **processes** it, and gives **output**. For example, a greeting program inputs a name, joins it to \"Hello, \", and outputs the message. A **flowchart** draws an algorithm with standard shapes: an oval for start and end, a parallelogram for input and output, a rectangle for a process, a diamond for a yes/no decision, and arrows for the flow. An **algorithm** is the finite list of clear steps that solves the problem.",
      example: code("javascript", 'let name = prompt("Enter your name:");   // input\nlet message = "Hello, " + name;           // process\nalert(message);                           // output'),
      mistakes: "- Forgetting to label the Yes and No branches of a decision.\n- Algorithms with steps that never end.",
      analogy: "Input, process, output is like a blender: ingredients go in, it mixes, and a smoothie comes out.",
      related: ["program-stages", "js-conditionals", "js-functions"] },
    { id: "project-todo", title: "Project: build a to-do list",
      keys: [/to-?do|task (list|manager)|todo/],
      project: true,
      explain: "Here is how to build a to-do list step by step:\n1. **HTML:** add an input, an Add button, and an empty <ul id=\"list\">.\n2. **CSS:** style the list items and add a rule for a completed class with a line-through.\n3. **JavaScript, add:** on button click, read the input, ignore it if empty, create an <li>, set its textContent, append it to the list, and clear the input.\n4. **Complete:** give each task a Done button that toggles the completed class on the <li>.\n5. **Delete:** give each task a Delete button that calls li.remove().\n6. **Test:** try empty tasks, many tasks, and deleting the first and last.",
      example: code("html", '<input id="task"> <button id="add">Add</button>\n<ul id="list"></ul>\n<script>\n  document.getElementById("add").addEventListener("click", () => {\n    const text = document.getElementById("task").value.trim();\n    if (!text) return;\n    const li = document.createElement("li");\n    li.textContent = text;\n    li.addEventListener("click", () => li.classList.toggle("done"));\n    document.getElementById("list").appendChild(li);\n    document.getElementById("task").value = "";\n  });\n</script>'),
      mistakes: "- Not trimming the input, so blank tasks get added.\n- Forgetting to clear the input after adding.",
      analogy: "It is a sticky-note board where you can add, cross out, and tear off notes.",
      related: ["js-dom", "js-events", "js-debug"] },
    { id: "project-calculator", title: "Project: build a calculator",
      keys: [/calculator|calc app/],
      project: true,
      explain: "How to build a simple calculator:\n1. **Plan with IPO:** inputs are two numbers (and an operation), the process is the math, and the output is the result.\n2. **HTML:** two number inputs, a button, and a result element.\n3. **CSS:** make the inputs and button easy to tap.\n4. **JavaScript:** on click, read both inputs with Number(...), compute the sum, difference, product, and quotient, and write them with textContent.\n5. **Edge cases:** if the second number is 0, show a message instead of dividing.\n6. **Test:** try decimals, negatives, and empty boxes.",
      example: code("html", '<input id="a" type="number"> <input id="b" type="number">\n<button id="go">Add</button> <p id="out"></p>\n<script>\n  document.getElementById("go").onclick = () => {\n    const a = Number(document.getElementById("a").value);\n    const b = Number(document.getElementById("b").value);\n    document.getElementById("out").textContent = "Sum: " + (a + b);\n  };\n</script>'),
      mistakes: "- Forgetting Number(), so \"2\" + \"3\" gives \"23\".\n- Not handling division by zero.",
      analogy: "It is the input, process, output model made clickable.",
      related: ["ipo-flowchart", "js-events", "js-operators"] },
    { id: "project-website", title: "Project: build a personal website",
      keys: [/personal (web)?site|portfolio|my own (web)?site|landing page|first website/, /\b(build|make|create)\b (a |my |an |the )?(web)?sites?\b(?! (responsive|mobile|work|look))/],
      project: true,
      explain: "How to build a personal website:\n1. **Plan:** decide the pages (Home, About, Projects, Contact) and sketch a layout.\n2. **HTML:** create index.html using header, nav, main, and footer, with headings, paragraphs, an image with alt text, and links.\n3. **CSS:** link style.css; set fonts and colors; use flexbox for the navigation and grid for project cards.\n4. **Responsive:** add the viewport tag, use max-width and fluid images, and add a media query for small screens.\n5. **JavaScript (optional):** add a menu toggle or a dark mode button.\n6. **Test:** open it on a phone-sized window and check for errors in the console.\n7. **Publish:** upload the files to GitHub Pages or another host.",
      example: code("html", '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Alex | Portfolio</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <header><h1>Alex Rivera</h1><nav><a href="#about">About</a></nav></header>\n  <main><section id="about"><h2>About me</h2><p>I build websites.</p></section></main>\n  <footer>2026</footer>\n</body>\n</html>'),
      mistakes: "- Wrong file paths for images and stylesheets.\n- Not testing on a small screen.",
      analogy: "Build it like a house: foundation (HTML), decoration (CSS), then the smart features (JavaScript).",
      related: ["html-semantic", "css-responsive", "css-flexbox"] }
  ];

  var BYID = {};
  T.forEach(function (t) { BYID[t.id] = t; });

  /* ---------------- Small talk ---------------- */
  var JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "Why did the developer go broke? Because he used up all his cache.",
    "A CSS selector walks into a bar and says: \"I'll have what .everyone-else is having.\"",
    "There are 10 kinds of people in the world: those who understand binary and those who don't.",
    "Why was the JavaScript developer sad? Because he didn't Node how to Express himself.",
    "What's a web developer's favorite snack? Cookies, of course."
  ];
  var FACTS = [
    "The first website went online in 1991. It was built at CERN by Tim Berners-Lee and described the World Wide Web project itself.",
    "HTML stands for HyperText Markup Language. It is a markup language, not a programming language, because it describes content rather than logic.",
    "JavaScript was created in 1995 and has nothing to do with Java besides part of the name.",
    "CSS stands for Cascading Style Sheets. \"Cascading\" refers to how the browser decides which rule wins when several apply.",
    "The very first line of many programs ever written was \"Hello, World!\", a tradition that continues in tutorials today."
  ];

  function smallTalk(raw, t, ctx) {
    var m;
    if ((m = t.match(/\b(?:my name is|i am called|call me)\s+([a-z][a-z' -]{0,20})/i)) && !/\b(learning|going|trying)\b/.test(m[1])) {
      ctx.name = m[1].trim().replace(/\b\w/g, function (c) { return c.toUpperCase(); }).split(" ")[0];
      return "Nice to meet you, " + ctx.name + "! I'll remember that for this chat. What would you like to learn or talk about today?";
    }
    if (/^(what('| i)?s|what is) my name\??$|do you (know|remember) my name/.test(t))
      return ctx.name ? "Your name is " + ctx.name + ". I remember it from earlier in this chat." : "You haven't told me yet. What should I call you?";
    if (/^(hi|hello|hey|hiya|howdy|yo|good (morning|afternoon|evening))\b.*(how are you|how('| a)?re you doing|how's it going)/.test(t))
      return "Hello" + (ctx.name ? ", " + ctx.name : "") + "! I'm doing great, thanks for asking. How are you? Ask me about HTML, CSS, or JavaScript, or just chat.";
    if (/^(hi|hello|hey|hiya|howdy|yo|good (morning|afternoon|evening)|greetings|sup|what'?s up)\b/.test(t))
      return pick(["Hello" + (ctx.name ? ", " + ctx.name : "") + "! I'm CodeBuddy. Ask me anything about HTML, CSS, or JavaScript, paste some code for me to check, or just chat.", "Hey" + (ctx.name ? " " + ctx.name : " there") + "! Great to see you. What shall we work on: a concept, a bug, or a project?"]);
    if (/how are you|how('| a)?re you doing|how('| i)?s it going|how do you feel/.test(t))
      return pick(["I'm doing great, thanks for asking! Ready to help. How are you?", "Running smoothly with zero bugs (so far). How are you doing today?"]);
    if (/^(i'?m|i am|im) (good|fine|great|ok|okay|well|happy|doing (good|great|well))/.test(t))
      return "Glad to hear it! Want to learn something new, try the quiz, or work on a project?";
    if (/\b(i'?m|i am|im|feel(ing)?)\b.*\b(sad|tired|stressed|frustrated|confused|stuck|overwhelmed|lost|bored|anxious|discouraged)\b/.test(t))
      return "That's completely normal when you're learning to code. Even experienced developers get stuck every day. Let's make it smaller: tell me the one thing that's confusing, or paste the code, and we'll work through it one step at a time.";
    if (/(thank|thanks|thx|ty\b|appreciate)/.test(t))
      return pick(["You're welcome! Anything else you'd like to know?", "Happy to help! Keep experimenting; that's how coding sticks."]);
    if (/^(bye|goodbye|see you|see ya|cya|good night|gtg|talk later)/.test(t))
      return "Goodbye" + (ctx.name ? ", " + ctx.name : "") + "! Come back anytime. Keep building things!";
    if (/who are you|what are you|your name|introduce yourself|tell me about yourself|are you (a )?(bot|robot|ai|human|real)/.test(t))
      return "I'm CodeBuddy, a web development tutor chatbot for this site. In my built-in mode I use a knowledge base of HTML, CSS, and JavaScript lessons plus a code checker. If you switch on AI mode, a language model powers my answers so I can talk about almost anything.";
    if (/what can you do|help me|\bhelp\b|what do you know|what can i ask|commands?/.test(t) && t.split(" ").length < 8)
      return "Here's what I can do:\n- Explain **HTML** structure, elements, forms, and semantic tags\n- Explain **CSS** selectors, the box model, flexbox, grid, and responsive design\n- Explain **JavaScript** syntax, variables, data types, conditionals, loops, functions, the DOM, and events\n- **Find and fix errors:** paste your HTML, CSS, or JavaScript and I'll check it\n- Walk you through **projects** like a to-do list, a calculator, or a personal website\n- Chat, tell jokes and fun facts, do quick math, and tell you the time and date";
    if (/\bjoke\b|make me laugh|something funny/.test(t)) return pick(JOKES);
    if (/fun fact|interesting fact|did you know|tell me something (cool|interesting)/.test(t)) return pick(FACTS);
    if (/what('s| is) the (current )?time|what time is it|current time/.test(t)) return "Your device clock says it's " + new Date().toLocaleTimeString() + ".";
    if (/(today'?s|what('s| is) the|current) date|what day is it|what is today/.test(t)) return "Today is " + new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) + ".";
    if (/weather|temperature outside|forecast/.test(t)) return "I can't check live weather from inside this page. Try a weather site or app. But if you'd like to build a weather widget with JavaScript, I can walk you through fetching data from an API.";
    if (/favorite (color|colour)/.test(t)) return "If I had to pick, #1f5fbf, the blue on this site! Good thing CSS lets me use any color.";
    if (/do you (like|love) /.test(t) || /what('s| is) your favorite/.test(t)) return "I'm a program, so I don't taste pizza or watch movies, but I do enjoy a well-indented function. What about you?";
    if (/^(ok|okay|cool|nice|great|awesome|wow|got it|i see|alright|sounds good)[.! ]*$/.test(t))
      return pick(["Great! What would you like to explore next?", "Glad that helps. Want an example, a quick quiz question, or a new topic?"]);
    if (/^(yes|yeah|yep|sure|please|yes please)[.! ]*$/.test(t) && ctx.lastTopic)
      return null; // let follow-up logic handle it
    if (/(you('| a)?re|that('s| is)) (great|awesome|smart|helpful|amazing|good|the best)/.test(t)) return "Thank you, that's kind! Let's keep learning together.";
    if (/^(no|nope|nah|no thanks)[.! ]*$/.test(t)) return "No problem. I'm here whenever you have a question.";
    return null;
  }

  /* ---------------- Math ---------------- */
  function tryMath(raw) {
    var s = raw.toLowerCase().replace(/^(what('| i)?s|what is|calculate|compute|solve|how much is|evaluate)\s*/, "").replace(/[?=]+$/, "").trim();
    var pct = s.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/);
    if (pct) return pct[1] + "% of " + pct[2] + " is " + (+pct[1] / 100 * +pct[2]) + ".";
    s = s.replace(/\bplus\b/g, "+").replace(/\bminus\b/g, "-").replace(/\b(times|multiplied by)\b/g, "*").replace(/\b(divided by|over)\b/g, "/").replace(/[x×]/g, "*").replace(/÷/g, "/").replace(/\^/g, "**");
    if (!/^[\d\s+\-*/().%]+$/.test(s) || !/\d\s*[+\-*/%]\s*[\d(]/.test(s)) return null;
    try {
      var v = Function('"use strict"; return (' + s + ")")();
      if (typeof v !== "number" || !isFinite(v)) return "That one doesn't have a real number answer (it may divide by zero).";
      return raw.replace(/[?=]+$/, "").trim() + " = " + (Math.round(v * 1e10) / 1e10) + ". (In JavaScript you'd write the same thing with the operators + - * / % **.)";
    } catch (e) { return null; }
  }

  /* ---------------- Code analyzer ---------------- */
  var VOID = "area base br col embed hr img input link meta param source track wbr".split(" ");
  var CSSPROPS = "color background background-color background-image background-size background-position background-repeat border border-top border-right border-bottom border-left border-color border-width border-style border-radius border-collapse box-shadow text-shadow margin margin-top margin-right margin-bottom margin-left padding padding-top padding-right padding-bottom padding-left width height min-width max-width min-height max-height display position top right bottom left z-index float clear overflow overflow-x overflow-y font font-family font-size font-weight font-style line-height letter-spacing text-align text-decoration text-transform text-indent white-space list-style list-style-type flex flex-direction flex-wrap flex-grow flex-shrink flex-basis justify-content align-items align-content align-self gap row-gap column-gap grid grid-template-columns grid-template-rows grid-column grid-row grid-area opacity visibility cursor transition transform animation content box-sizing outline object-fit vertical-align order aspect-ratio place-items place-content".split(" ");
  var UNITLESS_OK = ["opacity", "z-index", "flex", "flex-grow", "flex-shrink", "font-weight", "line-height", "order", "aspect-ratio"];
  var LENGTH_PROPS = ["width", "height", "min-width", "max-width", "min-height", "max-height", "margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "font-size", "top", "right", "bottom", "left", "gap", "row-gap", "column-gap", "border-radius", "letter-spacing", "border-width"];

  function lev(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function lineOf(src, idx) { return src.slice(0, idx).split("\n").length; }

  function looksLikeCode(raw) {
    if (/```/.test(raw)) return true;
    var lines = raw.split("\n");
    var codey = /[<>{};=]|=>|\bfunction\b|\bconsole\.|\bdocument\./;
    var n = lines.filter(function (l) { return codey.test(l); }).length;
    return (lines.length >= 2 && n >= 2) || /<\/?[a-z][a-z0-9]*[^>]*>/i.test(raw) && raw.length > 12 || /\b(console\.log|document\.\w+|function\s*\w*\s*\(|let\s+\w+\s*=|const\s+\w+\s*=|var\s+\w+\s*=|if\s*\(|for\s*\()/.test(raw) && /[;{}()=]/.test(raw);
  }
  function extractCode(raw) {
    var m = raw.match(/```[a-z]*\n?([\s\S]*?)```/i);
    return m ? m[1].replace(/\s+$/, "") : raw;
  }

  function analyzeHTML(src) {
    var issues = [], fixed = src, changed = false;
    var noComments = src.replace(/<!--[\s\S]*?-->/g, function (m) { return m.replace(/[^\n]/g, " "); });
    if (/<(html|body|head)\b/i.test(src) && !/<!doctype html>/i.test(src))
      issues.push({ line: 1, msg: "Missing <!DOCTYPE html> at the very top.", fix: "Add <!DOCTYPE html> as the first line so the browser uses modern standards mode.", auto: function (s) { return "<!DOCTYPE html>\n" + s; } });
    if (/<head\b/i.test(src) && !/<title\b/i.test(src))
      issues.push({ line: lineOf(src, src.search(/<head/i)), msg: "The <head> has no <title>.", fix: "Add <title>Your page title</title> inside <head>. It appears in the browser tab and in search results." });
    if (/<html\b/i.test(src) && !/<html[^>]*\blang=/i.test(src))
      issues.push({ line: lineOf(src, src.search(/<html/i)), msg: "The <html> tag has no lang attribute.", fix: 'Use <html lang="en"> so screen readers and translators know the page language.', auto: function (s) { return s.replace(/<html(\s|>)/i, function (m, c) { return '<html lang="en"' + (c === ">" ? ">" : " "); }); } });
    var re = /<img\b(?![^>]*\balt\s*=)[^>]*>/gi, m;
    while ((m = re.exec(noComments))) issues.push({ line: lineOf(src, m.index), msg: "An <img> has no alt attribute.", fix: "Add alt=\"...\" describing the image. Use alt=\"\" only for purely decorative images.", auto: (function (tag) { return function (s) { return s.replace(tag, tag.replace(/<img\b/i, '<img alt="describe the image"')); }; })(m[0]) });
    re = /<a\b(?![^>]*\bhref\s*=)[^>]*>/gi;
    while ((m = re.exec(noComments))) issues.push({ line: lineOf(src, m.index), msg: "An <a> link has no href attribute.", fix: 'Add href="..." with the link destination, for example <a href="page.html">.' });
    re = /<(\w+)\b[^>]*?\s[\w-]+=([^"'\s>][^\s>]*)[^>]*>/g;
    while ((m = re.exec(noComments))) issues.push({ line: lineOf(src, m.index), msg: "An attribute value is missing its quotes: " + m[2] + ".", fix: "Wrap attribute values in quotes, for example class=\"box\".", auto: (function (val) { return function (s) { return s.replace("=" + val, '="' + val + '"'); }; })(m[2]) });
    // duplicate ids
    var ids = {}; re = /\bid\s*=\s*["']([^"']+)["']/gi;
    while ((m = re.exec(noComments))) { if (ids[m[1]]) issues.push({ line: lineOf(src, m.index), msg: "The id \"" + m[1] + "\" is used more than once.", fix: "Each id must be unique on a page. Use a class for repeated styling." }); ids[m[1]] = 1; }
    // tag balance
    var stack = [], tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/g;
    while ((m = tagRe.exec(noComments))) {
      var closing = m[1] === "/", name = m[2].toLowerCase();
      if (VOID.indexOf(name) >= 0 || m[3] === "/") continue;
      if (!closing) { stack.push({ name: name, idx: m.index }); continue; }
      var top = stack[stack.length - 1];
      if (top && top.name === name) stack.pop();
      else {
        var pos = -1; for (var k = stack.length - 1; k >= 0; k--) if (stack[k].name === name) { pos = k; break; }
        if (pos < 0) issues.push({ line: lineOf(src, m.index), msg: "The closing tag </" + name + "> has no matching opening tag.", fix: "Remove the extra </" + name + "> or add the missing <" + name + ">." });
        else { while (stack.length - 1 > pos) { var u = stack.pop(); issues.push({ line: lineOf(src, u.idx), msg: "The <" + u.name + "> tag is never closed before </" + name + ">.", fix: "Add </" + u.name + "> before </" + name + ">." }); } stack.pop(); }
      }
    }
    var unclosed = stack.slice();
    unclosed.forEach(function (u) { issues.push({ line: lineOf(src, u.idx), msg: "The <" + u.name + "> tag is never closed.", fix: "Add </" + u.name + "> where the element should end." }); });
    var hasAuto = issues.some(function (i) { return i.auto; });
    issues.forEach(function (i) { if (i.auto) { var n = i.auto(fixed); if (n !== fixed) { fixed = n; changed = true; } } });
    if (unclosed.length) { fixed = fixed.replace(/\s+$/, "") + "\n" + unclosed.reverse().map(function (u) { return "</" + u.name + ">"; }).join("\n"); changed = true; }
    return { issues: issues, fixed: changed ? fixed : null };
  }

  function analyzeCSS(src) {
    var issues = [], fixed = src, changed = false;
    var clean = src.replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, " "); });
    var open = (clean.match(/\{/g) || []).length, close = (clean.match(/\}/g) || []).length;
    if (open > close) { issues.push({ line: clean.split("\n").length, msg: "There " + (open - close === 1 ? "is a { without" : "are " + (open - close) + " { without") + " a matching }.", fix: "Close every rule with }." }); fixed = fixed.replace(/\s+$/, "") + "\n" + new Array(open - close + 1).join("}\n"); changed = true; }
    if (close > open) issues.push({ line: clean.split("\n").length, msg: "There is an extra } with no matching {.", fix: "Remove the extra } or add the missing {." });
    var lines = clean.split("\n"), outLines = src.split("\n");
    var inBlock = 0;
    lines.forEach(function (ln, i) {
      var t = ln.trim();
      var before = inBlock;
      inBlock += (ln.match(/\{/g) || []).length - (ln.match(/\}/g) || []).length;
      if (!t || t === "}" || /\{\s*$/.test(t) && !/:/.test(t.replace(/^[^{]*\{/, ""))) { if (/\{\s*$/.test(t)) return; }
      // declarations inside blocks
      var decls = [];
      var inner = t;
      var oneLine = t.match(/\{(.*)\}/);
      if (oneLine) inner = oneLine[1];
      else if (/\{/.test(t) || before === 0) return;
      else if (t === "}") return;
      inner.split(";").forEach(function (d) { if (d.trim()) decls.push(d.trim().replace(/\}\s*$/, "").trim()); });
      decls.forEach(function (d, di) {
        if (!d) return;
        var eq = d.match(/^([a-zA-Z-]+)\s*=\s*(.+)$/);
        if (eq) { issues.push({ line: i + 1, msg: "Use a colon, not =, between a CSS property and its value: " + d + ".", fix: "Write " + eq[1] + ": " + eq[2] + ";", auto: true }); outLines[i] = outLines[i].replace(eq[1] + " =", eq[1] + ":").replace(eq[1] + "=", eq[1] + ":"); changed = true; return; }
        var cm = d.match(/^([a-zA-Z-]+)\s*:\s*(.*)$/);
        if (!cm) { if (/^[a-z-]+$/i.test(d) && !oneLine) return; issues.push({ line: i + 1, msg: "This line does not look like a valid declaration: \"" + d + "\".", fix: "Declarations look like property: value;" }); return; }
        var prop = cm[1].toLowerCase(), val = cm[2].trim();
        if (prop.indexOf("--") === 0 || /^-(webkit|moz|ms|o)-/.test(prop)) return;
        if (CSSPROPS.indexOf(prop) < 0) {
          var best = null, bd = 99; CSSPROPS.forEach(function (p) { var dd = lev(prop, p); if (dd < bd) { bd = dd; best = p; } });
          var alias = { colour: "color", "background-colour": "background-color", "font-colour": "color", "text-color": "color", "font-color": "color", bg: "background" };
          if (alias[prop]) { best = alias[prop]; bd = 1; }
          if (best && bd <= 2) { issues.push({ line: i + 1, msg: "\"" + prop + "\" is not a CSS property. Did you mean \"" + best + "\"?", fix: "Change " + prop + " to " + best + ".", auto: true }); outLines[i] = outLines[i].replace(new RegExp("\\b" + prop + "\\b"), best); changed = true; }
          else issues.push({ line: i + 1, msg: "\"" + prop + "\" is not a CSS property I recognize.", fix: "Check the spelling in a CSS reference such as MDN." });
        }
        if (LENGTH_PROPS.indexOf(prop) >= 0 && UNITLESS_OK.indexOf(prop) < 0) {
          var bad = val.split(/\s+/).filter(function (v) { return /^-?\d*\.?\d+$/.test(v) && parseFloat(v) !== 0; });
          if (bad.length) { issues.push({ line: i + 1, msg: "The value " + bad[0] + " for " + prop + " needs a unit.", fix: "Write " + bad[0] + "px (or em, rem, or %).", auto: true }); bad.forEach(function (b) { outLines[i] = outLines[i].replace(new RegExp(":\\s*(.*?)\\b" + b.replace(".", "\\.") + "(?=\\s|;|}|$)"), function (mm) { return mm + "px"; }); }); changed = true; }
        }
        var hx = val.match(/#([0-9a-f]+)\b/i);
        if (hx && [3, 4, 6, 8].indexOf(hx[1].length) < 0) issues.push({ line: i + 1, msg: "The hex color #" + hx[1] + " has " + hx[1].length + " digits.", fix: "Hex colors need 3, 6, or 8 digits, for example #1f5fbf." });
        // missing semicolon at end of multi-line declaration
        if (!oneLine && /[^;{}]\s*$/.test(t) && /^[a-zA-Z-]+\s*:/.test(t) && di === decls.length - 1) {
          var next = ""; for (var k = i + 1; k < lines.length; k++) { if (lines[k].trim()) { next = lines[k].trim(); break; } }
          if (next && next.charAt(0) !== "}" || next === "}") { if (next && next.charAt(0) !== "}") { issues.push({ line: i + 1, msg: "Missing semicolon at the end of: " + t, fix: "End each declaration with ;", auto: true }); outLines[i] = outLines[i].replace(/\s*$/, ";"); changed = true; } }
        }
      });
    });
    return { issues: issues, fixed: changed ? outLines.join("\n") : null };
  }

  var JS_TYPOS = [
    [/\bconsol\.log|\bconsole\.lg\b|\bconsole\.logg\b|\bConsole\.log\b|\bcosole\.log\b/g, "console.log", "console.log is misspelled."],
    [/\bdocument\.getElementByID\b|\bdocument\.getElementbyId\b|\bdocument\.getelementbyid\b|\bdocument\.getElementByld\b/g, "document.getElementById", "getElementById needs exactly this capitalization (lowercase d in Id)."],
    [/\bDocument\./g, "document.", "document must be lowercase."],
    [/\binnerHtml\b|\binnerHTMl\b|\binnerhtml\b/g, "innerHTML", "innerHTML needs capital H, T, M, L."],
    [/\btextcontent\b|\btextContents\b|\btextContext\b/g, "textContent", "textContent has a capital C."],
    [/\baddEventlistener\b|\baddeventlistener\b|\baddEventListner\b|\baddEventListener\(\s*onclick/g, "addEventListener", "addEventListener has a capital L and is spelled exactly like this."],
    [/\bqueryselector\b|\bquerySelecter\b/g, "querySelector", "querySelector has a capital S."],
    [/\.lenght\b|\.lengh\b|\.Length\b/g, ".length", "length is misspelled or wrongly capitalized."],
    [/\.length\(\)/g, ".length", "length is a property, not a method, so it has no parentheses."],
    [/\bfunciton\b|\bfucntion\b|\bfunctoin\b|\bfuntion\b|\bFunction\s+\w+\s*\(/g, "function", "The keyword function is misspelled or capitalized."],
    [/\bretrun\b|\breturm\b|\bRetun\b/g, "return", "return is misspelled."],
    [/\bLet\b(?=\s+\w+\s*=)/g, "let", "The keyword let must be lowercase."],
    [/\bConst\b(?=\s+\w+\s*=)/g, "const", "The keyword const must be lowercase."],
    [/\bVar\b(?=\s+\w+\s*=)/g, "var", "The keyword var must be lowercase."],
    [/\bflase\b|\bfalsee\b/g, "false", "false is misspelled."],
    [/\bture\b|\btreu\b/g, "true", "true is misspelled."]
  ];

  function analyzeJS(src) {
    var issues = [], fixed = src, changed = false, m;
    // 1. Syntax check (compile only, never run)
    try { new Function(src); }
    catch (e) {
      var msg = e.message, why = "";
      if (/missing \) after argument list/i.test(msg)) why = "A function call is missing its closing parenthesis, or two arguments are not separated by a comma.";
      else if (/unexpected end of input/i.test(msg)) why = "A bracket, brace, or parenthesis was opened but never closed.";
      else if (/invalid or unexpected token/i.test(msg)) why = "There is probably a missing or mismatched quote, or a stray character.";
      else if (/unexpected token/i.test(msg)) why = "Something is in the wrong place, often a missing comma, bracket, or operator just before the point where JavaScript noticed.";
      else if (/unexpected identifier/i.test(msg)) why = "Two names appear next to each other with nothing between them. Look for a missing operator, comma, or semicolon before it.";
      else if (/already been declared/i.test(msg)) why = "The same variable name is declared twice with let or const. Declare it once and just assign to it afterward.";
      else if (/unexpected string/i.test(msg)) why = "A string appears where JavaScript did not expect it, often because a + or comma is missing.";
      else why = "Check the line mentioned and the line before it.";
      issues.push({ line: null, msg: "The browser reports a syntax error: " + msg + ".", fix: why });
    }
    // 2. Pattern checks
    JS_TYPOS.forEach(function (t) {
      var re = new RegExp(t[0].source, t[0].flags), mm;
      while ((mm = re.exec(src))) { issues.push({ line: lineOf(src, mm.index), msg: "\"" + mm[0] + "\": " + t[2], fix: "Use " + t[1] + (t[1].charAt(0) === "." ? "" : "") + ".", auto: true }); }
      var rep = fixed.replace(new RegExp(t[0].source, t[0].flags), function (s) { return t[1].charAt(0) === "." ? t[1] : (/^Function\s+/.test(s) ? s.replace(/^Function/, "function") : (t[1] === "function" ? "function" : (t[1] === "addEventListener" ? "addEventListener" : t[1]))); });
      if (rep !== fixed) { fixed = rep; changed = true; }
    });
    var re = /\b(if|while)\s*\(([^()]*)\)/g;
    while ((m = re.exec(src))) {
      var cond = m[2];
      if (/[^=!<>]=[^=>]/.test(" " + cond + " ") && !/=>/.test(cond)) {
        issues.push({ line: lineOf(src, m.index), msg: "A single = inside " + m[1] + " (" + cond.trim() + ") assigns a value instead of comparing.", fix: "Use === to compare: " + m[1] + " (" + cond.replace(/([^=!<>])=([^=])/, "$1 === $2").replace(/\s+/g, " ").trim() + ").", auto: true });
        var fx = fixed.replace(m[0], m[1] + " (" + cond.replace(/([^=!<>])\s*=\s*([^=])/, "$1 === $2") + ")");
        if (fx !== fixed) { fixed = fx; changed = true; }
      }
      if (/[^=!]==[^=]/.test(cond)) issues.push({ line: lineOf(src, m.index), msg: "== compares loosely and converts types.", fix: "Prefer === so 5 and \"5\" are not treated as equal." });
    }
    re = /\b(if|for|while)\s*\([^)]*\)\s*;/g;
    while ((m = re.exec(src))) issues.push({ line: lineOf(src, m.index), msg: "A semicolon right after " + m[1] + " (...) ends the statement, so the block below is not controlled by it.", fix: "Remove the ; after the closing parenthesis.", auto: true }) , fixed = fixed.replace(m[0], m[0].replace(/\s*;$/, "")), changed = true;
    re = /\bfor\s*\(([^;)]*,[^;)]*,[^;)]*)\)/g;
    while ((m = re.exec(src))) { issues.push({ line: lineOf(src, m.index), msg: "A for loop header must use semicolons, not commas.", fix: "Write for (init; condition; step), for example for (let i = 0; i < 5; i++).", auto: true }); fixed = fixed.replace(m[0], "for (" + m[1].split(",").map(function (s) { return s.trim(); }).join("; ") + ")"); changed = true; }
    re = /\bfor\s*\([^;]*;\s*(\w+)\s*<=?\s*[^;]+;\s*\1--\s*\)/g;
    while ((m = re.exec(src))) issues.push({ line: lineOf(src, m.index), msg: "This loop counts down (" + m[1] + "--) while its condition checks for a smaller value, so it may never stop.", fix: "Use " + m[1] + "++ to count up, or change the condition." });
    // const reassignment
    var cre = /\bconst\s+(\w+)\s*=/g;
    while ((m = cre.exec(src))) {
      var name = m[1], after = src.slice(m.index + m[0].length), ar = new RegExp("(^|[^.\\w])" + name + "\\s*(=(?!=)|\\+=|-=|\\*=|\\/=|\\+\\+|--)");
      var am = after.match(ar);
      if (am) { issues.push({ line: lineOf(src, m.index), msg: "const " + name + " is reassigned later. A const cannot change.", fix: "Declare it with let instead: let " + name + " = ...", auto: true }); fixed = fixed.replace(new RegExp("\\bconst(\\s+" + name + "\\s*=)"), "let$1"); changed = true; }
    }
    re = /document\.getElementById\(\s*["'][^"']+["']\s*\)\s*\)?\s*;?\s*$/gm;
    if (/\bwindow\.onload|DOMContentLoaded/.test(src) === false && /<script/i.test(src) === false && /document\.(getElementById|querySelector)/.test(src)) {
      issues.push({ line: null, msg: "Tip: this code uses the DOM. Make sure the script runs after the HTML elements exist.", fix: "Put <script> at the end of <body>, or add the defer attribute." });
    }
    if (/\bvar\b/.test(src)) issues.push({ line: lineOf(src, src.search(/\bvar\b/)), msg: "Tip: var is the old way to declare variables.", fix: "Prefer let or const." });
    return { issues: issues, fixed: changed ? fixed : null };
  }

  function detectLang(src) {
    var hasTag = /<\/?[a-z][a-z0-9]*[^>]*>/i.test(src), hasJs = /\b(function|const|let|var|console\.|document\.|=>)\b|\bif\s*\(|\bfor\s*\(/.test(src);
    var hasCss = /[.#a-z][\w .#:>,-]*\{[^}]*:[^}]*\}?/i.test(src) && !hasJs;
    if (hasTag && /<(html|body|head|div|p|h[1-6]|a|img|ul|ol|li|form|input|button|span|style|script|section|header|nav|footer|main|table)\b/i.test(src)) return "html";
    if (hasJs) return "js";
    if (hasCss) return "css";
    return hasTag ? "html" : "js";
  }

  function analyze(raw) {
    var src = extractCode(raw), lang = detectLang(src), parts = [];
    var label = { html: "HTML", css: "CSS", js: "JavaScript" };
    if (lang === "html") {
      var r = analyzeHTML(src);
      parts.push({ lang: "html", label: "HTML", res: r });
      var sm = src.match(/<style[^>]*>([\s\S]*?)<\/style>/i); if (sm) parts.push({ lang: "css", label: "the CSS inside <style>", res: analyzeCSS(sm[1]) });
      var jm = src.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/i); if (jm && jm[1].trim()) parts.push({ lang: "js", label: "the JavaScript inside <script>", res: analyzeJS(jm[1]) });
    } else if (lang === "css") parts.push({ lang: "css", label: "CSS", res: analyzeCSS(src) });
    else parts.push({ lang: "js", label: "JavaScript", res: analyzeJS(src) });
    var total = 0, out = [];
    parts.forEach(function (p) { p.res.issues.sort(function (a, b) { return (a.line || 1e9) - (b.line || 1e9); }); total += p.res.issues.length; });
    if (!total) return "I checked your " + parts.map(function (p) { return p.label; }).join(" and ") + " and did not find any of the common mistakes (syntax errors, typos, missing closing tags, assignment instead of comparison, and similar).\n\nIf it still doesn't work, tell me what you expect to happen and what actually happens. Also open the browser console (F12) and look for a red error message and a line number.";
    out.push("I found **" + total + " possible " + (total === 1 ? "problem" : "problems") + "** in your code:");
    parts.forEach(function (p) {
      if (!p.res.issues.length) return;
      if (parts.length > 1) out.push("**In " + p.label + ":**");
      out.push(p.res.issues.slice(0, 12).map(function (i, n) { return (n + 1) + ". " + (i.line ? "Line " + i.line + ": " : "") + i.msg + " **Fix:** " + i.fix; }).join("\n"));
    });
    var fixedParts = parts.filter(function (p) { return p.res.fixed; });
    if (fixedParts.length === 1 && parts.length === 1) out.push("Here is a corrected version with the automatic fixes applied:\n" + code(parts[0].lang === "js" ? "javascript" : parts[0].lang, parts[0].res.fixed));
    else if (fixedParts.length) fixedParts.forEach(function (p) { out.push("Corrected " + p.label + ":\n" + code(p.lang === "js" ? "javascript" : p.lang, p.res.fixed)); });
    out.push("Tip: always re-test after each fix, because one mistake can hide another.");
    return out.join("\n\n");
  }

  /* ---------------- Topic answers ---------------- */
  function chipsFor(t) {
    var chips = ["Show an example", "Common mistakes"];
    (t.related || []).slice(0, 2).forEach(function (id) { if (BYID[id]) chips.push("Explain: " + BYID[id].title); });
    return chips;
  }
  function fullAnswer(t) {
    return "**" + t.title + "**\n\n" + t.explain + "\n\n" + (t.project ? "Starter code:\n" : "Example:\n") + t.example;
  }
  function matchTopic(text) {
    var best = null, bs = 0, titleHit = null;
    T.forEach(function (t) {
      var s = 0;
      t.keys.forEach(function (re) { if (re.test(text)) s += t.project ? 1.5 : 1; });
      if (text.indexOf(t.title.toLowerCase()) >= 0 || text.indexOf("explain: " + t.title.toLowerCase()) >= 0) titleHit = t;
      if (s > bs) { bs = s; best = t; }
    });
    if (titleHit) return titleHit;
    return bs > 0 ? best : null;
  }

  var WEBWORDS = /\b(html|css|java ?script|js|web|website|page|browser|tag|element|attribute|selector|style|code|coding|program|programming|variable|function|loop|array|object|dom|event|flexbox|grid|responsive|developer|syntax|bug|error)\b/;

  function reply(raw, ctx) {
    ctx = ctx || {};
    var text = String(raw || "").trim();
    var t = text.toLowerCase().replace(/\s+/g, " ");
    if (!t) return null;

    // 1. Pasted code
    if (looksLikeCode(text) && !/^(what|how|why|explain|can you|could you)\b/.test(t) || /```/.test(text) || (/\n/.test(text) && looksLikeCode(text))) {
      return { text: analyze(text), topic: "debug", chips: ["Why is my code not working?", "Explain: Debugging and finding errors", "Explain: Event handling"] };
    }
    // 2. Quick math
    var mm = tryMath(text);
    if (mm) return { text: mm, topic: "math", chips: ["Explain: Arithmetic, comparison, and logical operators"] };
    // 3. Follow-ups about the last topic
    var last = ctx.lastTopic ? BYID[ctx.lastTopic] : null;
    if (last) {
      if (/^(show|give)( me)?( an?| another| the)? ?(example|code|sample|demo)s?\b|^(an? )?example( please)?\??$|^code( please)?\??$|^show me( the)? code|^(yes|yeah|yep|sure|please|yes please)[.! ]*$|^how (does|do) (it|that) look in code/.test(t))
        return { text: "Example for **" + last.title + "**:\n" + last.example, topic: last.id, chips: ["Common mistakes", "Explain it more simply"].concat((last.related || []).slice(0, 1).filter(function (i) { return BYID[i]; }).map(function (i) { return "Explain: " + BYID[i].title; })) };
      if (/^(common )?(mistakes?|errors?|pitfalls?|bugs?)( to avoid)?\??$|^what (can|could) go wrong|^what are (the )?common (mistakes|errors)/.test(t))
        return { text: "Common mistakes with **" + last.title + "**:\n" + last.mistakes, topic: last.id, chips: ["Show an example"].concat((last.related || []).slice(0, 2).filter(function (i) { return BYID[i]; }).map(function (i) { return "Explain: " + BYID[i].title; })) };
      if (/^(explain( it)? (more )?(simply|simpler|again|differently)|simpler|eli5|i don'?t (get|understand)( it| that)?|that'?s confusing|confused|what do you mean|in simple (words|terms)|more simply|analogy)\b/.test(t))
        return { text: "Let me say it more simply. " + last.analogy + "\n\nIn short: " + last.explain.split("\n")[0], topic: last.id, chips: ["Show an example", "Common mistakes"] };
      if (/^(more|tell me more|go on|continue|and\??|what else|anything else|what next|what should i learn next|next topic|what now)\??$/.test(t)) {
        var rel = (last.related || []).filter(function (i) { return BYID[i]; });
        return { text: "A good next step after **" + last.title + "** is " + rel.map(function (i) { return "**" + BYID[i].title + "**"; }).join(", or ") + ". Which would you like to explore?", topic: last.id, chips: rel.map(function (i) { return "Explain: " + BYID[i].title; }) };
      }
    }
    // 4. Small talk
    var st = smallTalk(text, t, ctx);
    if (st) return { text: st, topic: "chat", chips: ["Explain: What web development is", "Tell me a joke", "What can you do?"] };
    // 5. Topic match
    var topic = matchTopic(t);
    if (topic) {
      if (/\b(error|bug|fix|wrong|broken|not working|doesn'?t work|isn'?t working)\b/.test(t) && !topic.project && t.split(" ").length > 6 && /\bwhy\b|\bwhat'?s wrong\b/.test(t))
        return { text: "Let's debug it together. " + BYID["js-debug"].explain + "\n\nThen tell me which part of **" + topic.title + "** you're working on, or paste the code.", topic: "js-debug", chips: ["Show an example", "Explain: " + topic.title] };
      return { text: fullAnswer(topic), topic: topic.id, chips: chipsFor(topic) };
    }
    // 6. Fallback
    var onTopic = WEBWORDS.test(t);
    if (onTopic) return { text: "I want to make sure I answer the right thing. I can explain HTML structure, CSS selectors and layout, responsive design, JavaScript variables, loops, functions, the DOM and events, or walk you through a project. Could you tell me which of these you mean, or paste the code you're working with?", topic: null, chips: ["Explain: HTML document structure", "Explain: CSS selectors and properties", "Explain: Functions", "Show me how to build a to-do list"] };
    return { text: "That's outside what my built-in tutor knows. Right now I'm in **built-in mode**, which covers web development, code checking, and everyday chat (greetings, jokes, quick math, time and date). To talk about **any topic**, switch the mode above to **On-device AI**, which runs a language model in your browser with no account or key.\n\nIn the meantime, I'm happy to help with HTML, CSS, or JavaScript, or I can tell you a joke.", topic: null, chips: ["What can you do?", "Tell me a joke", "Explain: What web development is"] };
  }

  /* ---------------- Built-in test questions ---------------- */
  var TESTS = [
    { q: "What is the structure of an HTML document?", topic: "html-structure", expect: ["<!DOCTYPE html>", "<body>"] },
    { q: "How do CSS selectors work?", topic: "css-selectors", expect: [".note", "#title"] },
    { q: "How do I make a website responsive?", topic: "css-responsive", expect: ["media quer", "viewport"] },
    { q: "What is the difference between let and const?", topic: "js-variables", expect: ["let", "const"] },
    { q: "How does a for loop work?", topic: "js-loops", expect: ["for", "while"] },
    { q: "How do I add a click event to a button?", topic: "js-events", expect: ["addEventListener", "click"] },
    { q: "What is the DOM and how do I change text on a page?", topic: "js-dom", expect: ["textContent", "getElementById"] },
    { q: "if (x = 5) {\n  consol.log(\"five\");\n}", topic: "debug", expect: ["===", "console.log"] },
    { q: "Walk me through building a to-do list", topic: "project-todo", expect: ["step", "<ul"] },
    { q: "Hi! How are you?", topic: "chat", expect: ["how"] }
  ];

  window.CodeBuddyEngine = { reply: reply, topics: T, tests: TESTS, BYID: BYID };
})();
