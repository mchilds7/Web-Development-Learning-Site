# Learn Web Dev: Interactive Web Development Learning Website

An educational website for learning HTML, CSS, and JavaScript. It is plain HTML, CSS, and JavaScript, so it needs no build step and no server.

## How to publish it (GitHub Pages)
1. Create a new public repository on GitHub.
2. Upload **everything in this folder** (all `.html`, `.css`, and `.js` files plus the `media` and `worker` folders). Keep `index.html` at the top level.
3. In the repository, go to Settings > Pages. Under "Build and deployment" choose "Deploy from a branch", pick the `main` branch and the `/ (root)` folder, then Save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
5. Open that address, check each page, then submit the URL through Blackboard.

Open the site through its web address (not by double-clicking the files). Embedded videos, images, audio, and the code examples that load files need a real web address to work.

## Pages
| Page | What it is |
|---|---|
| `index.html` | Home page with the learning path and a progress tracker |
| `introduction.html` | Introduction to program development, with the life cycle diagram |
| `ipo.html` | Input, Process, Output, with interactive examples |
| `editor.html` | Interactive HTML, CSS, and JavaScript code editor |
| `html-fundamentals.html`, `css-fundamentals.html`, `js-fundamentals.html` | Fundamentals, each topic with a live editable example |
| `exercises.html` | Five programming exercises with automatic tests |
| `flowcharts.html` | Flowchart and algorithm visualization |
| `videos.html` | Embedded educational videos with "What I Learned" |
| `quiz.html` | 15-question interactive quiz |
| `chatbot.html` | AI web development chatbot |

Shared files: `style.css`, `site.js` (menu and progress), `live.js`, `exercises.js`, `flowcharts.js`, `quiz.js`, `chatbot.js`, `chatbot-engine.js`, `chatbot-config.js`, `favicon.svg`, `favicon.ico`, `media/`.

## Chatbot and API keys
No API key is stored in the website. The built-in tutor works with no setup. To enable "Cloud AI", follow `worker/SETUP.md`. Never put an API key in any file in the repository.

## Credits
Embedded videos belong to their creators (Traversy Media and Kevin Powell / freeCodeCamp.org) and are streamed from YouTube. Fonts are loaded from Google Fonts.
