# Biryani House

A responsive restaurant website for Biryani House, with a guided reservation form and an AI-powered menu concierge.

## AI concierge

The floating chat widget can recommend one of the published signature dishes, list Budapest locations, explain reservation times, and give cautious allergen guidance. Restaurant facts are provided to the model through small read-only tools, so the assistant does not need to guess.

The API key is used only by the Node.js server. Never add it to `scripts.js`, HTML, or GitHub.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your `OPENAI_API_KEY`.
4. Run `npm start`.
5. Open `http://localhost:8765`.

Without an API key, development mode returns deterministic demo responses so the interface can still be reviewed. In production, the endpoint fails safely until a key is configured.

## Commands

- `npm start` — serve the site and chat API
- `npm test` — test restaurant recommendations and safety behavior
- `npm run check` — check JavaScript syntax

## Deployment

Deploy this as a Node.js web service, set `OPENAI_API_KEY` as a secret environment variable, and optionally set `OPENAI_MODEL`. Static-only hosting such as GitHub Pages cannot securely run the AI endpoint because it has no private server environment.

### Vercel backend with GitHub Pages

1. Import this repository into Vercel or run `vercel --prod` from the repository directory.
2. Add `OPENAI_API_KEY` as a sensitive Production environment variable.
3. Set `FRONTEND_ORIGIN` to `https://siddiquemangi2003.github.io`.
4. Set `window.BIRYANI_API_BASE_URL` in the frontend to the Vercel deployment origin, without a trailing slash.

Vercel detects the exported Express app in `server.js`. `/api/health` can be used to verify the deployment without sending an AI request.
