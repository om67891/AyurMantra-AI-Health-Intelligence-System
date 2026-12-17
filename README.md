# AyurMantra — AI Health Intelligence System

An AI-powered Ayurvedic wellness, personalized nutrition, and lifestyle recommendation platform built with React, Vite, Tailwind CSS, Supabase, and Vercel Functions.

---

## Project Overview

Traditional Ayurvedic wellness emphasizes individualized balance across **Vata**, **Pitta**, and **Kapha** constitutions (*Prakriti*), seasonal alignment (*Ritucharya*), and mindful daily nutrition (*Ahara*). However, most digital wellness trackers either provide static Dosha quizzes with generic advice or track calories without constitutional or seasonal context.

**AyurMantra** bridges classical Ayurvedic wellness principles, structured Indian nutritional database records, and conversational AI:

- **Assess** constitutional tendencies through a database-backed Prakriti questionnaire with transparent Vata, Pitta, and Kapha scoring.
- **Track** daily meals and historical intake against deterministic per-100g macro- and micronutrient data from Supabase.
- **Converse** naturally with an LLM-powered assistant that works **both without personal records** (general Ayurvedic and nutrition Q&A) and **with opt-in, selective personal context** (Prakriti scores, food logs, preferences, and reminders).
- **Generate** AI-assisted seasonal guidance and personalized 1-day meal plans grounded in actual catalog foods, with deterministic server-side nutrition calculations.

---

## Key Features

### Wellness & Nutrition Core
- **Prakriti Assessment & Dosha Analysis:** 9-question assessment loaded from Supabase (`questions` / `options`), scoring Vata, Pitta, and Kapha with exact-tie handling (`Vata-Pitta`, etc.), assessment history, and printable/PDF summary support.
- **Personalized Wellness Dashboard:** Daily calorie and macronutrient snapshot, Prakriti breakdown bars, current Ayurvedic season preview, and quick navigation actions.
- **Food Database & Nutritional Tracking:** Live search across 1,014 dishes in Supabase (`foods`), portion scaling in grams (50 g, 100 g, 200 g, or custom), and daily logging (`user_activity`).
- **Meal History & Nutrient Analysis:** Chronological meal history with date filtering, daily macro totals, and expandable per-item nutrient breakdowns (calories, protein, carbs, fats, fiber, free sugar, sodium, calcium, iron, vitamin C, folate).
- **User Authentication & Profile Management:** Supabase Auth sign-in/sign-up, session restoration, route protection, BMI calculation, and per-user settings.
- **Consultation Reminders:** Create and review clinic/doctor visit reminders (`consultation_appointments`) with optional browser geolocation or manual city input.

### AI Intelligence & Recommendation Systems
- **Conversational AI Health Assistant:** Powered by GroqCloud (`qwen/qwen3.8-27b`, with xAI adapter support) via same-origin Vercel Functions (`/api/chatbot/context/me`, `/api/chatbot/query`).
- **Multi-Turn Conversation Memory:** Bounded recent history (up to 6 turns) enables natural follow-ups (*"What does that mean?"*, *"Suggest alternatives to the second food"*) and topic switching, with a **New chat** reset button.
- **General & Personalized Modes (Optional Personal Context):** Users can chat freely without enabling personal record sharing, or opt in to selective context retrieval. When personal context is toggled off mid-chat, previous personal turns are excluded from future AI prompts.
- **AI-Powered Seasonal Recommendations:** Generates 5 structured *Ritucharya* sections (*Dietary suggestions*, *Food choices*, *Daily routine*, *Seasonal precautions*, *Your constitution and the season*) plus matched catalog dishes, cached per user/context/season for 1 hour with static seasonal guidance preserved as a fallback.
- **AI-Powered Diet Planning & Manual Customization:** Generates morning, afternoon, and evening meal plans using verified Supabase food IDs, scales nutrients deterministically on the server, respects vegetarian/vegan/eggetarian preferences and allergy exclusions, and preserves manual dish search, gram editing, item removal, and device-local saving.

### Current Limitations & Deferred Scope
- **Dietary Preferences & Diet Plans Storage:** Preferences (`dietaryPreference`, `allergies`, `goal`, `dietMode`) and saved diet plans are stored per-user in browser `localStorage` rather than a cloud plan table.
- **Allergy & Nutrition Caveats:** Allergy filtering excludes matching dish names and common allergen synonyms, but the catalog lacks full ingredient lists and cross-contamination metadata; nutrition scaling assumes per-100g values.
- **Dosha-Effect Catalog Fields:** All 1,014 rows in `foods` currently have zero-valued `vata_effect`, `pitta_effect`, and `kapha_effect` columns, so the planner does not treat them as validated scores.
- **Deferred Features:** Full doctor booking/scheduling, active multi-language translation catalogs (English only), and camera meal recognition are out of scope; Google Maps Places integration is optional via `VITE_GOOGLE_MAPS_API_KEY`.

---

## Technology Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS v4 (`@tailwindcss/postcss`), React Router v7, `react-icons`, `react-hot-toast`, `framer-motion`
- **Backend / Serverless:** Same-origin Vercel Functions (`api/chatbot/context/me.js`, `api/chatbot/query.js`) backed by modular Node handlers (`server/`), mounted locally via Vite middleware in `vite.config.js`
- **Database & Auth:** Supabase PostgreSQL & Supabase Auth (`@supabase/supabase-js`)
- **AI Provider:** GroqCloud OpenAI-compatible Chat Completions API (`qwen/qwen3.8-27b` default; xAI Grok adapter supported)
- **Context & Rate Limiting:** Selective SQL-free Supabase query retrieval (`server/contextService.js`) and per-user rate limiting with optional Upstash Redis REST (`server/rateLimit.js`)
- **Testing & Quality:** Node built-in test runner (`node --test`), ESLint 9, Vite production build

*(No vector database, LangChain, or LangGraph is used; retrieval is deterministic and query-scoped directly against Supabase.)*

---

## System Architecture

```mermaid
flowchart LR
    U[Browser: React 19 + Vite + Tailwind] -->|Auth & CRUD via RLS| SBA[Supabase Auth & PostgreSQL]
    U -->|GET /api/chatbot/context/me<br/>POST /api/chatbot/query| VF[Vercel Functions / Vite API Middleware]

    subgraph Server["Shared Serverless Layer (server/)"]
        AUTH[Verify Supabase JWT] --> RL[Rate Limiter<br/>Upstash Redis / Instance]
        RL --> CTX{Personal Context<br/>Enabled?}
        CTX -- Yes --> RET[Selective Context Retrieval<br/>PII-Free Profile, Prakriti, Meals, Foods]
        CTX -- No --> GEN[Season / Public Catalog Only]
        RET --> MEM[Bounded Conversation Memory<br/>+ Prompt Sanitization]
        GEN --> MEM
        MEM --> AIS[Shared AI Service<br/>server/aiService.js]
        AIS --> REC[Recommendation Validator<br/>Catalog UUID Check + Deterministic Nutrition]
    end

    VF --> AUTH
    RET -->|Scoped User Reads| SBA
    AIS -->|HTTPS + Server API Key| GROQ[GroqCloud API<br/>qwen/qwen3.8-27b]
    REC -->|JSON Plan / Seasonal / Reply| U
```

---

## AI Workflow

1. **Receive Input:** The frontend sends the user's message (or seasonal/diet generation trigger), `usePersonalContext` flag, explicit consent state, timezone offset, and up to 6 recent non-sensitive conversation turns to `POST /api/chatbot/query`.
2. **Authenticate & Rate-Limit:** The serverless handler verifies the Supabase Bearer JWT via `supabase.auth.getUser(token)` (never trusting frontend-supplied user IDs) and enforces per-user rate limits.
3. **Classify Context Needs:**
   - **General Mode (`usePersonalContext: false` or general Ayurveda/nutrition questions):** Skips personal user tables completely and answers directly via the LLM (optionally referencing public `foods` for general meal ideas).
   - **Personalized Mode (`usePersonalContext: true` + consent):** Selectively queries only the needed tables (`results`, `user_activity`, `foods`, `profiles`, `consultation_appointments`) while stripping direct PII (`name`, `email`).
4. **Combine Bounded Memory & Prompt:** Sanitizes client history (removing any injected `system` role) and sends the bounded turns + structured context to GroqCloud via `server/aiService.js`.
5. **Generate & Validate:**
   - **Chat:** Returns a conversational response grounded in retrieved records (or transparently notes missing assessments/logs).
   - **Seasonal:** Validates 5 required JSON sections and matches recommended dish UUIDs against real `foods` records.
   - **Diet Plan:** Instructs the LLM to select only `id`s from the supplied `foods` catalog, drops any invalid/hallucinated IDs, enforces allergy exclusions, and calculates exact macro/micronutrient totals deterministically via `src/utils/foodNutrition.js`.

---

## Screenshots

All screenshots below were captured from the running application using synthetic test data (`Test User` / `Test Name`) with no personal or production credentials exposed.

| Sign-In | Wellness Dashboard |
|---|---|
| ![Sign-In](docs/screenshots/sign-in.png) | ![Dashboard](docs/screenshots/dashboard.png) |
| *Responsive authentication screen with AyurMantra branding* | *Daily nutrition summary, Prakriti breakdown, quick actions, and season preview* |

| Prakriti Assessment | Food Log & Nutrition |
|---|---|
| ![Prakriti Assessment](docs/screenshots/questionnaire.png) | ![Food Log](docs/screenshots/food-log.png) |
| *Interactive 9-question Dosha assessment backed by Supabase* | *Live food catalog search, portion logging, and macro/micronutrient targets* |

| Meal History | Conversational AI Assistant |
|---|---|
| ![Meal History](docs/screenshots/meal-history.png) | ![AI Chatbot](docs/screenshots/chatbot.png) |
| *Date-filtered meal log history with per-day calorie and macro totals* | *Context-aware GroqCloud assistant with personal context toggle and records snapshot* |

| AI Seasonal Recommendations | AI Personalized Diet Chart |
|---|---|
| ![Seasonal Tips](docs/screenshots/seasonal-tips.png) | ![Diet Chart](docs/screenshots/diet-chart.png) |
| *5-section Ritucharya guidance generated by GroqCloud with 1-hour caching* | *AI meal rationale paired with deterministic catalog nutrition and manual customization* |

<p align="center">
  <img src="docs/screenshots/dashboard-mobile.png" alt="Mobile Responsive Dashboard" width="320" />
  <br />
  <em>Mobile-responsive dashboard layout (360 px viewport)</em>
</p>

---

## Installation and Local Development

### Prerequisites
- Node.js **22+** and npm
- A Supabase project with the AyurMantra schema (`profiles`, `questions`, `options`, `quiz_sessions`, `responses`, `results`, `foods`, `user_activity`, `consultation_appointments`)
- A GroqCloud API key

### Setup

```bash
git clone https://github.com/om67891/AyurMantra-AI-Health-Intelligence-System.git
cd AyurMantra-AI-Health-Intelligence-System
npm install
cp .env.example .env.local
```

Populate `.env.local` (never commit `.env` or `.env.local`), then start the local dev server:

```bash
npm run dev
```

Open `http://localhost:5187`. The custom Vite plugin in `vite.config.js` executes `api/chatbot/context/me.js` and `api/chatbot/query.js` on the same origin without requiring a separate backend server.

### Useful Scripts

```bash
npm run dev       # Start Vite dev server + local serverless API middleware on :5187
npm run build     # Build production bundle into dist/
npm run preview   # Preview production build with local API middleware
npm run lint      # Run ESLint across the repository
node --test tests/core.test.js tests/chat.test.js   # Run unit and handler test suite
```

---

## Environment Variables

Configure public client variables and server-only AI variables in `.env.local` (local) or Vercel Project Settings (production). Never prefix private keys with `VITE_`.

| Variable | Scope | Required | Description |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Client + Server | Yes | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Client + Server | Yes | Your Supabase publishable/anon key |
| `VITE_SUPABASE_CONSULTATION_TABLE` | Client | Optional | Consultation table name (defaults to `consultation_appointments`) |
| `VITE_CONSULTATION_EMAIL_ENDPOINT` | Client | Optional | Webhook endpoint for consultation email notifications |
| `VITE_GOOGLE_MAPS_API_KEY` | Client | Optional | Google Maps JS API key for nearby clinic lookup |
| `GROQ_API_KEY` | Server only | Yes (for AI) | GroqCloud API key used by `api/chatbot/*` |
| `GROQ_MODEL` | Server only | Optional | Groq model identifier (defaults to `qwen/qwen3.8-27b`) |
| `XAI_API_KEY` / `XAI_MODEL` | Server only | Optional | Alternate xAI Grok provider credentials if used instead of GroqCloud |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Server only | Optional | Enables distributed rate limiting across Vercel serverless instances |

---

## Vercel Deployment

1. Import `om67891/AyurMantra-AI-Health-Intelligence-System` into Vercel.
2. **Root Directory:** `.` (directory containing `package.json` and `vercel.json`).
3. **Framework Preset:** `Vite` · **Build Command:** `npm run build` · **Output Directory:** `dist` · **Production Branch:** `main`.
4. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GROQ_API_KEY`, `GROQ_MODEL` (and optional `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) under Vercel Environment Variables.
5. In Supabase **Authentication → URL Configuration**, add your Vercel production and preview `/login` URLs to the allowed Redirect URLs.
6. `vercel.json` handles SPA client-side rewrites while allowing Vercel to serve `/api/chatbot/*` as Node serverless functions.

---

## Testing and Validation

- **Automated Unit & Handler Tests (`node --test`):** `14/14` tests pass in `tests/core.test.js` and `tests/chat.test.js` covering nutrition math, Prakriti scoring ties, seasonal boundaries, Mode A/B/C/D routing, bounded history sanitization, UUID catalog validation, allergen synonym filtering, and simulated `401`/`404`/`429`/`502`/`503`/`504` failure states.
- **Live AI & Public Catalog Verification:** Verified live against GroqCloud (`qwen/qwen3.8-27b`) and the real Supabase `foods` catalog (`1,014` rows) across general chat, personalized multi-turn follow-ups, empty-context handling, seasonal adaptation, and deterministic diet plan totals (`synthetic user auth/profile fixtures`).
- **Lint & Production Build:** `npm run lint` passes with `0` errors; `npm run build` completes cleanly with `0` private credential patterns detected in `dist/`.
- **Pending Live Checks:** Live two-account Supabase RLS isolation tests, live authenticated browser E2E checks against real confirmed accounts, and hosted Vercel preview smoke tests remain pending deployment and confirmed test account setup (see [AUDIT.md](AUDIT.md)).

---

## Privacy and Healthcare Limitations

- Personal health context sharing is **opt-in** via explicit UI toggles (`Use personal health context`).
- Direct identifiers (`name`, `email`) are excluded from AI provider payloads.
- All database reads inside serverless endpoints are scoped by the verified Supabase JWT (`auth.getUser(token)`).
- **Medical Disclaimer:** AyurMantra provides general Ayurvedic wellness and nutritional information only. It is not a medical device, does not perform medical diagnoses, and does not prescribe treatments. Consult a qualified healthcare professional for medical advice.

---

## Contributors

- **Om Shrigiriwar** ([@om67891](https://github.com/om67891)) — Project creator, AI integration, conversational intelligence, recommendation systems, deployment preparation
- **Prasad Pawar** ([@Prasadpawar21](https://github.com/Prasadpawar21)) — Original repository collaboration, Prakriti assessment & doctor consultancy foundations
