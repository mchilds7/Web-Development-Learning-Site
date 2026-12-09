# Cloud AI mode: setup (optional)

The chatbot already works without this. Do these steps only if you want the chatbot to use a hosted AI model.

## Why a proxy?
Anything in your website's HTML or JavaScript is public. If you put an API key there, anyone can copy it and spend your money. The proxy runs on a server, keeps the key secret, and the website talks only to the proxy.

## Steps (Cloudflare Workers, free plan is enough to start)
1. Create an Anthropic API key at console.anthropic.com. Set a monthly spending limit there.
2. Create a free Cloudflare account, then go to Workers & Pages > Create > Create Worker.
3. Paste the contents of `chat-proxy.js` into the Worker editor and Deploy.
4. In the Worker's Settings > Variables and Secrets, add:
   - `ANTHROPIC_API_KEY` as a **Secret** (your key)
   - `ALLOWED_ORIGIN` as text: your site's address, such as `https://yourname.github.io` (no path, no trailing slash)
   - `MODEL` (optional) to choose a different model
5. Copy the Worker's URL (for example `https://codebuddy-proxy.yourname.workers.dev`).
6. In your site's `chatbot-config.js`, set `apiUrl` to that URL and upload the file. The "Cloud AI" option then becomes available.

## Keep it safe
- Never put the API key in `chatbot-config.js` or any file in your repository.
- The origin check blocks other websites from using your proxy in a browser, but it cannot stop a determined person using other tools. Add a Cloudflare rate-limiting rule and keep your spending limit low.
