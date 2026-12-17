# AI answer assistant setup

The website's assistant uses a Cloudflare Worker as a secure proxy to Google Gemini. The Gemini API key belongs in a Cloudflare Worker secret only; never put it in `assistant-config.js`, website JavaScript, GitHub Pages, or a public repository.

## 1. Create a Gemini API key

Create a key through Google AI Studio. Keep it private and do not send it in chat or commit it to source control. Review Google's current API terms and usage limits before enabling the assistant.

## 2. Deploy the Cloudflare Worker

Install Node.js, then open a terminal in the `ai-answer-worker` folder:

```powershell
cd "C:\path\to\projects\ai-answer-worker"
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

When prompted by the secret command, paste the Gemini key directly into the terminal. Wrangler deploys the Worker at a `workers.dev` URL. The Worker limits each IP address to about 10 questions per minute and only accepts browser requests from the configured GitHub Pages origin.

If Wrangler reports that rate-limit namespace `947301` is already in use in your Cloudflare account, change `namespace_id` in `wrangler.toml` to another unused integer and deploy again.

The configured website origin is `https://aiandersantech-a11y.github.io`. If the website uses a different domain, update `ALLOWED_ORIGIN` in `wrangler.toml` to the exact origin (scheme and hostname, without a path) and deploy again.

## 3. Connect the website to the Worker

In `assistant-config.js`, set `endpoint` to the Worker URL followed by `/api/answer`, for example:

```js
window.AUTO_ANSWER_ASSISTANT = {
  endpoint: "https://emmanuel-auto-electrical-answers.YOUR-SUBDOMAIN.workers.dev/api/answer"
};
```

Replace the example host with the URL printed by `npx wrangler deploy`. Then upload or push the website files to the GitHub Pages repository and wait for the Pages deployment to finish.

## Privacy and limitations

Each submitted question is sent to Google Gemini to generate a reply. The website does not save chat history, but the AI provider processes the submitted text under its service terms. Do not enter personal information, passwords, keys, alarm codes, or other sensitive security details. The assistant provides general website information only; it cannot inspect a vehicle or provide a diagnosis. Confirm prices, opening hours, location, appointment availability, and other unpublished details directly by email.
