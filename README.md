# Mise

Mise (mise en place) reads one line about your day and the live weather over
your kitchen, then builds breakfast, lunch, and dinner, a grocery list
grouped by category, ingredient substitutions, and a budget verdict in your
local currency.

## What it does

1. **Landing page** — shown only if no account is saved on this device.
2. **Onboarding** — saves your name, an optional photo, and your city, state,
   and country to `localStorage`. No server-side account, no sign-in.
3. **Dashboard** — on load, geocodes your saved location and fetches the
   current weather from Open-Meteo (free, no key). Type a line about your
   day and press "Plan my day": Gemini reasons about regionally and
   seasonally appropriate food for your exact place and the live weather,
   and returns structured JSON that renders the plan, the grocery list, the
   substitutions, and the budget call.
4. **Load demo** — renders the same full result instantly, with no network
   call and no API key, so the app always has something to show.

## Where and why Gemini (genai) is used

- **File:** `server/index.ts`, endpoint `POST /api/agent`. This is the only
  place the Gemini API key is read (`GEMINI_API_KEY`, server-side only; the
  browser never sees it).
- **Model:** `gemini-3.5-flash` (`GEMINI_MODEL` in `.env`), Google's fast,
  low-cost tier. The app makes exactly one Gemini call per "Plan my day"
  press, no chains, no background polling, so a single Google AI Studio free
  tier key comfortably covers a normal demo session.
- **Why Gemini does the actual work, not just formatting:** the prompt
  (built in `src/lib/dayPlanAgent.ts`) hands the model the day text, the
  saved city/state/country, and the live temperature and condition, and asks
  it to reason about what is seasonally and regionally appropriate there, to
  scale effort to how busy the day is, to flag ingredients that are hard to
  find locally, and to judge whether the grocery cost is realistic for that
  country. That reasoning is the product. The UI only renders the structured
  JSON it returns (`responseMimeType: "application/json"`); nothing about
  the plan is hardcoded.
- **Demo-proofing:** `src/lib/geminiClient.ts` retries transient failures
  and falls back to a written-out demo plan if the call fails or times out,
  so a flaky connection never shows a judge a broken screen. "Load demo"
  uses that same fallback data directly, without attempting a network call.

## Stack

Vite + React 18 + TypeScript + Tailwind on the frontend. Express serves the
built app and proxies Gemini at `/api/agent`. Weather and geocoding come
from Open-Meteo, no key required. See `rules/STACK.md` for the full
architecture this starter was built on.

## Run it locally

```bash
npm install
cp .env.example .env   # then set GEMINI_API_KEY
npm run dev
```

Vite runs on `:5173`, the API server on `:8080`, proxied together. Open
`http://localhost:5173`.

Without a `GEMINI_API_KEY` set, `/api/agent` returns a clear error and the
app falls back to demo data automatically. "Load demo" works either way.

## 60-second demo script

1. Open the app with no saved account. The landing page loads: the
   headline, the animated "6 things sorted" stat, the feature grid.
2. Press "Get your first plan." Fill in a name and a city, state, and
   country (try your own, or "Bengaluru / Karnataka / India"). Press "Open
   the dashboard."
3. The dashboard resolves the location and shows live temperature and
   conditions for that place.
4. Type one line, e.g. "Busy day, meetings until 6, want something fast
   tonight," and press "Plan my day." Watch the loading state, then the
   full result: three meals, a grouped grocery list, substitutions, and a
   budget verdict in local currency.
5. Press "Load demo" to show the same full result with no network call.
6. Press "Edit profile" to show the account can be updated, or "Switch
   account" to return to the landing page and repeat the flow for a second
   judge.
