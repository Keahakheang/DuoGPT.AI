# BudgetBuddy

BudgetBuddy helps you research everyday purchases in Singapore. Search for a product, compare listed prices, ask follow-up questions, or keep a shopping list while you plan. It uses AI web search to find public listings and sources; it doesn't connect to store accounts or place orders.

Prices and availability can change, and search results won't cover every retailer. Check the linked listing and final checkout price before buying.

## What you can do

- Search Singapore retailers for product listings and compare prices in SGD.
- Ask the assistant shopping questions or look for current promo codes.
- Save products to a local shopping list.
- Keep notes for general questions, grocery lists, or recipe ingredients. You can send a note to the assistant for help; the answer is saved with the note.
- Use the app in a browser or in the Chrome/Edge side panel.

Search results depend on the AI provider and available sources. Product search only returns listings with a cited HTTPS URL and an explicit SGD price; images appear when a direct image URL is available. Promo codes aren't tested at checkout.

## Run locally

You'll need Node.js 20.12 or later and an OpenAI-compatible provider that supports the Responses API `web_search` tool for the model you choose. There are no npm dependencies.

1. Copy `.env.example` to `.env.dev`:

   ```powershell
   Copy-Item .env.example .env.dev
   ```

2. Edit `.env.dev` and set your provider URL, API key, and model:

   ```dotenv
   AI_BASE_URL=https://newapi.omgteam.me/v1
   AI_API_KEY=your_private_key
   AI_MODEL=gpt-5.6-luna
   ```

   Use a model your provider supports for web search. The values above are examples, not a guarantee of access.

3. Start the server:

   ```powershell
   npm start
   ```

4. Open [localhost:3000](http://localhost:3000).

Run the tests with `npm test`. The local server reads `.env.dev`, which is ignored by Git. Keep your API key on the server and never commit it.

## Configuration

| Variable | Purpose |
| --- | --- |
| `AI_BASE_URL` | HTTPS base URL for the provider's API |
| `AI_API_KEY` | Private provider API key |
| `AI_MODEL` | Model with access to the Responses API web search tool |
| `SEARCH_ACCESS_CODE` | Optional shared code for product search |
| `CHAT_ACCESS_CODE` | Optional shared code for assistant chat |

For Netlify, set these under **Project configuration → Environment variables** and redeploy. The repository's Netlify configuration serves the frontend and routes API requests to Netlify Functions.

The access codes are a basic guard, not a substitute for rate limiting or other usage controls on a public deployment.

## Browser extension

The extension uses the same frontend and connects to a BudgetBuddy server; provider credentials stay on the server.

1. Run `npm run build:extension`.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Select **Load unpacked** and choose `extension/dist`.
4. In the extension settings, enter your deployed BudgetBuddy site's HTTPS origin and approve access.
5. Click the extension icon to open the side panel.

For local development, start the server and use `http://localhost:3000` as the extension's server URL. Notes, shopping lists, and saved promo codes in the extension are stored separately from those in the website.

## Troubleshooting

- **Search isn't configured:** Check that `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` are set on the server. `/api/status` shows whether they're present, but doesn't verify the key or model permissions.
- **The provider rejects a request:** Check that the selected model and key can use the Responses API and its `web_search` tool.
- **A search times out:** Try a more specific request or check provider availability. Shopping comparisons can take up to three minutes on the server; promo-code and detailed shopping-list requests can take up to five. Hosting platforms may impose shorter limits.
- **A listing or code looks wrong:** Open its source and check the item, price, terms, and availability directly. AI results can be incomplete or out of date.

Notes and shopping lists are stored locally in the browser, but messages and notes you send to the assistant are sent to the configured AI provider. Don't enter retailer passwords or payment details.
