# AyurMantra | Progress ledger

## AI Integration, Recommendations & Verification · 16 December 2026

Verified live GroqCloud integration (`qwen/qwen3.8-27b` selected after testing `/openai/v1/models` — `llama-3.3-70b-versatile` returned `404`, while `openai/gpt-oss-120b` consumed reasoning tokens and hit `8,000` TPM limits faster), fixed UUID `foods.id` matching in `server/contextService.js` and `server/recommendationService.js`, optimized `needsCatalog` token usage, and tested live AI chat, multi-turn memory, seasonal recommendations, and diet plan generation against the real Supabase `foods` catalog (`1,014` rows, `0` nonzero `dosha_effect` rows) with synthetic user auth/profile/activity fixtures.

| Feature | Test performed | Actual result | Status | Remaining issue |
|---|---|---|---|---|
| **AI Provider & Model** | Live `GET /openai/v1/models` + live `POST /openai/v1/chat/completions` on GroqCloud | `llama-3.3-70b-versatile` returned `404`; `openai/gpt-oss-120b` (`120B`, 845 ms) and `qwen/qwen3.8-27b` (`27B`, 578 ms, 0 reasoning-token overhead, `8,000` TPM) returned `200`; configured `qwen/qwen3.8-27b` in `.env.local` and `server/aiService.js` | **PASS** | Free-tier Groq `8,000` TPM ceiling triggers `429` under rapid multi-call bursts |
| **Mode A (No Context Chat)** | Live Groq calls through `server/chat.js` with `usePersonalContext: false, consent: false` (`"Hi"`, `"What is Ayurveda..."`) | `200` natural LLM replies; `contextUsed: []`, zero Supabase DB calls | **PASS** (live LLM) | Browser UI verification pending Chrome remote debugging |
| **Mode B & Multi-turn Memory** | Live Groq conversation with synthetic Pitta profile + real Supabase `foods` (`Garam Chai` 150g) | `200` on Dosha lookup (`Pitta 16/5/3`), follow-up `"What does that mean?"`, winter food suggestions from DB, ordinal follow-up (`Matar paneer` -> `Dal dhokli`), logged intake (`24.21 kcal`), and topic switch (`3.87 g` carbs) | **PASS** (live LLM + real catalog, synthetic user) | Needs live logged-in browser check |
| **Mode C (Missing/Empty Context)** | Live Groq call with empty synthetic user (`assessment: []`, `activity: []`) + mocked DB error fallback | `200`; LLM explicitly stated assessment and food logs were missing and returned general Hemanta meal ideas from `foods` | **PASS** (live LLM + mocked failure) | None |
| **Seasonal AI (Live)** | Live Groq `mode: 'seasonal'` for General (`usePersonalContext: false`), Pitta + Veg + Peanut Allergy, and Vata + Veg | `200`; 5 tailored sections returned, Pitta vs Vata vs General adapted meaningfully, and 5 real Supabase `foods` UUIDs matched after fixing `String(id)` lookup | **PASS** (live LLM + real catalog) | Browser cache reload check pending Chrome attach |
| **Diet Plan AI (Live)** | Live Groq `mode: 'diet'` for Personalized (Pitta, Veg, Peanut allergy) and General (`usePersonalContext: false`) | `200`; Morning/Afternoon/Evening slots populated with real Supabase `foods` UUIDs, deterministic server totals (`572.86 kcal` / `485.57 kcal`), peanut exclusion, and ingredient/reference disclaimers | **PASS** (live LLM + real catalog) | Browser edit/save/reload check pending Chrome attach |
| **Failure Conditions** | Mocked `401`, `404`, `429`, `502`, `503`, `504` timeout, malformed JSON, missing consent + live `429` observed during rapid burst | All simulated error codes + live `429` (`AI_RATE_LIMITED`) mapped cleanly | **PASS** | Production rate limiting uses per-instance buckets unless Upstash Redis env vars are configured |
| **Live Supabase Auth & RLS** | Probed `signup` with anon key and Management API (`database/query`, `api-keys`) | `signUp` requires email confirmation (`hasSession: false`); management token returned `403` (`database_read` / `api_gateway_keys_read` missing) | **BLOCKED** | Two confirmed test accounts or `database_read` permission needed to verify live RLS isolation |
| **Browser UI E2E** | Checked `DevToolsActivePort` and `browser` subagent attach on `127.0.0.1:5187/chatbot`; probed local endpoints | Local Vite routes returned `401` (no auth); Chrome `DevToolsActivePort` absent (`chrome://inspect/#remote-debugging` not enabled) | **BLOCKED** | Enable Chrome remote debugging to verify UI flows live in browser |
| **Tests, Lint, Build & Secret Scan** | `node --test tests/core.test.js tests/chat.test.js`, `npm run lint`, `npm run build`, `dist/assets/*.js` regex scan | `14/14` tests pass, lint `0` errors, build `581.96 kB` JS / `43.83 kB` CSS, `0` secret patterns (`GROQ_API_KEY`, `XAI_API_KEY`, `gsk_`, `xai-`, `sbp_`) in `dist/` | **PASS** | `dist/` chunk > `500 kB` warning |

---

## Final functional checks · 16 December 2026

Release remains blocked. No live writes, schema changes, paid calls or deployment. Earlier sections below the test report are historical. Chrome used real public food and question fixtures with synthetic users, intercepted Auth, private data and provider responses. Server tests used separate in-process fixtures. These tests cannot establish live RLS or AI quality.

| Feature | Test performed | Expected result | Actual result | Status | Remaining issue |
|---|---|---|---|---|---|
| Local API | Probe both routes on 5187 with absent and invalid tokens, wrong method | JSON 401 and 405 | Both handlers execute and reject requests. Previously JS 200 | PASS | None locally |
| Records | Built preview with local synthetic Supabase responses, no provider | Context, dominant Dosha, latest scores, meals and ISO date calories | Five 200 JSON replies, lookup mode labeled | PASS | Fixture only |
| Chat safeguards | Node handler tests for identity, missing consent, missing records and offset, Chrome 429 and retry | Scoped filters, explicit gaps, correct local date and retry | Verified ID used, missing records acknowledged, retry succeeded | PASS | Limits per instance only |
| AI provider | Live authenticated generation and model check | Grounded answer | No private provider configuration or test login available | BLOCKED | Configure rotated Groq key and model securely |
| Seasonal | Month tests, simulated generation, 503 fallback, regenerate, revisit and profile edit | Six seasons, fallback, cache and invalidation | Passed each check, cache held in account memory for up to one hour | PASS | No dietary preference data currently recorded |
| Seasonal relevance | Live model response with synthetic records | Five relevant sections | Provider not configured | BLOCKED | Verify actual advice and catalog choices |
| Auth UI | Protected redirect, signup confirmation prompt, invalid login, login, reload, logout and second user | Correct transitions and separate state | Synthetic flows passed, second account had empty plan and default settings | PASS | No real email sent |
| Auth and isolation | Live login, confirmation, writes and two-account policy test | Private reads and writes isolated | No dedicated accounts or policy access | BLOCKED | Verify in Supabase before release |
| Assessment | Nine real questions twice, profile reload, dashboard, history and print interception | Vata 27 then Pitta 24, one print with nine answers | Matched. Signed totals suppress misleading percentages | PASS | Native PDF save dialog not exercised |
| Nutrition | Live catalog sample, known rice calculations and three portion buttons | 117.19 kcal base scales at 50, 100 and 200 g | 58.60, 117.19 and 234.38 kcal | PASS | Original serving basis still needs dataset documentation |
| Meal history | Select, log, reload, expand, date filter, clear filter and delete | Correct quantity and totals, then empty | Synthetic 200 g log showed 234.4 summary and 234.38 detail, deletion persisted in fixture | PASS | Live writes blocked |
| Diet | Pitta suggestions, manual add/remove, recent meals draft, edit, save, reload and switch | Three suggestions and account-specific browser save | All passed. Public catalog nonzero Dosha-effect count was zero | PASS | Name-based ideas only, general calorie reference, no cloud plan |
| Consultation | Past visit rejection, future visit save and reload | Saved reminder only | Past time rejected, synthetic visit returned | PASS | Live persistence blocked |
| Profile and settings | Profile edit, diet preference reload, mobile menu keyboard, outside click, links, logout | Updated state and accessible menu | Passed | English only |
| Layout | Ten protected pages at 360, 768 and 1366 px in Chrome | No horizontal page overflow or unexpected console errors | Passed. Expected simulated 400, 429 and 503 handled | PASS | Physical devices untested |
| Build | npm run lint, node --test, npm run build, git diff --check, bundle scan | Clean checks and no private key patterns | 7 tests passed, lint and build passed, no scanned patterns found | PASS | 566 kB chunk and stale browser data warnings |
| Preview | Direct refresh of 11 pages and two API paths | SPA HTML and protected JSON | All pages 200, both APIs 401 without token | PASS | Local Vite preview |
| Vercel | Hosted function and redirect smoke tests | Same behavior on approved host | No deployment authorized | BLOCKED | Verify preview before publishing |
| Optional features | Maps, real booking, translations, meal recognition | Outside scope | Preserved manual visits, English and food search | DEFERRED | Old language selectors had no working catalog |

### Running locally and on Vercel

From the folder containing package.json run `npm run dev` and open http://127.0.0.1:5187. The Vite plugin in vite.config.js calls both existing api/chatbot handlers directly. No separate server is needed. For built checks use `npm run build` then `npm run preview`. Static hosting alone cannot execute the handlers.

Local public settings are VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Put GROQ_API_KEY and GROQ_MODEL in ignored .env.local and fully restart the dev process after changes. Never use a VITE_ prefix for provider credentials. No provider means record lookups only. Use YYYY-MM-DD for dated calorie queries. Seasonal generation requires consent and an explicit button click. General seasonal advice remains available.

Use the same app root, npm ci, npm run build, dist and existing vercel.json. Set the same four variables in Vercel. Do not upload management or test credentials. Allow the exact approved origin and /login callbacks in Supabase. Check authenticated GET /api/chatbot/context/me and POST /api/chatbot/query in an authorized preview. Verify two-account isolation, provider responses, shared rate controls and redirect behavior before release.

---

## Checkpoint 1

Audit of the local working tree, including an existing edit to src/context/UserContext.jsx. Only this report was added. No account, database, configuration or deployment changes were made.

## Architecture

The nested Ayurmantra repository contains the app. The parent lockfile and empty roadmap-recreation folder are outside it. src/main.jsx mounts App.jsx with React 19, Vite 7, JavaScript, Tailwind 4, React Router 7 BrowserRouter and Auth, User and Diet providers. Login is public. ProtectedRoute wraps Layout with ten authenticated pages. Shared header, sidebar, profile fields, questionnaire step and dashboard components are reusable.

The browser uses supabase-js directly. Profile IDs correspond to Auth user IDs. The app links user_activity.food_id to foods.id in memory. Questions embed options, results embed quiz_sessions and responses embed questions and options. Consultation records use user_id. These are observed query paths. Full constraints, triggers, grants and RLS policies were unavailable. No schema migrations, server code, storage integration or Vercel config were found.

The import graph excludes Home, DoctorPortal, doctor components, DoshaContext, prakritiQuestionnaire, useCamera, App.css and the foodDatabase, nutritionCalculator, doshaCalculator and seasonUtils utilities. The sample IFCT data is inactive. The seasonal hook with mock coordinates is active.

## Feature audit

| Feature | Current implementation | Status | Identified issue | Required action | Priority |
|---|---|---|---|---|---|
| Public data access | Supabase public client | Working and verified | API root returned 401, individual food and question reads succeeded | Review schema and policies separately | High |
| Registration and sessions | Email/password, confirmation resend, session restoration, auth listener, logout, route guard | Implemented but not verified | Email enabled, signup allowed, auto-confirm off. Signup relies on site defaults, resend targets /login | Verify redirects, invalid credentials, refresh and logout | High |
| Isolation | User filters and local state | Implemented but not verified | Shared prakurti_user cache, diet plan survives logout in provider, editable doctor role, no policy definitions | Scope and clear state, guard stale requests, verify RLS and role enforcement with two test users | Critical |
| Profile | UserContext loads profile then profiles, saves by ID | Implemented but not verified | Singular endpoint returned 404. Fallback depends on error text. Plural accepted all save columns including gender and bmi | Target profiles explicitly, test creation, edits and dashboard name | High |
| Dashboard | UserContext, DietContext, dashboard panels | Partially working | Sidebar reads absent assessmentCompleted and always marks assessment required. Alerts treat loading or errors as missing. Greeting uses Auth name. Good status and 45 exercise minutes are fixed, water assumes 200 ml per matching item | Use resolved assessment and profile state, remove unsupported indicators and thresholds | High |
| Quick actions | QuickActions.jsx | Broken | All four lack click handlers. Diet Chart disabled despite /diet-chart | Connect existing routes, show scanner availability | High |
| Prakriti | Nine live questions with three options each, additive scores, exact leaders joined by hyphens, rounded profile shares | Implemented but not verified | All 27 options had text and numeric scores. Multiple writes can leave partial sessions. No near-tie rule. Dashboard bars scale by maximum | Preserve scoring, test ties, save, reassess, history and reload | High |
| PDF | Hidden iframe and print dialog | Partially working | Save as PDF depends on browser, no direct download | Test output and label clearly | Medium |
| Food search and nutrition | DietContext and utils/foodNutrition.js | Broken | Search on Dish Name returned 400, dish_name returned 200. All 8 named positive-calorie samples mapped to blank and zero. Popular list is first eight rows | Map live columns, verify units and provenance, preserve unknowns, test scaling | Critical |
| Logging and history | Insert, delete, daily clear, date grouping and nutrient details | Partially working | Same mapper breaks totals. Missing joins discarded, invalid quantities default to 100 g, errors become empty lists, no pagination or editing. Daily bounds for clear can go stale overnight | Verify ownership and dates, retain unresolved entries, test historical totals before considering any data repair | High |
| Meal recognition | Inactive mock camera hook | Not implemented | No recognition service | Mark unavailable | Low |
| Diet chart | Three meal lists, manual prompts and static advice | Frontend only | Empty lists sum to zero. Regeneration only sets a total the UI ignores. Reset toggles mode. Prompts assume calories. Autosave claim lacks persistence | Verify available plan tables and recommendation rules, reuse catalog, validate quantities and persist per user | High |
| AI chat | Bearer-authenticated browser calls | Broken | No configured server in this checkout. Context defaults missing nutrients to zero. Raw errors displayed | Implement authenticated serverless endpoints and verify model | High |
| Seasonal tips | Month logic and static recommendations | Partially working | Four-season title, six-season hook with simulated location and fixed summer preview disagree. No user-specific AI path | Share calendar logic and label general guidance | Medium |
| Consultation | Appointment insert and history, optional email | Implemented but not verified | Save and notification share failure handling, risking duplicate retries. No doctor acceptance flow | Validate future slots, separate saved details from email and booking status | Medium |
| Maps | Optional Maps and Places with skip handler | Intentionally deferred | Missing local key, tracked example contains a Google key pattern | Review exposure, retain skip and manual entry | High |
| Settings | Context updates, browser state, confirmed reset/logout | Partially working | Timer reports success without remote save. Reset inserts sample identity. Diet mode is transient | Separate preferences from profile, verify reload and account changes | High |
| Languages | Header offers EN, HI, TA, TE. Settings adds KN, ML | Frontend only | Independent selectors, no active i18next initialization or catalogs | Connect genuine translations or limit choices | Medium |
| Interface | Tailwind responsive layout and toasts | Implemented but not verified | Technical copy, raw errors, decorative clutter and misleading empty states | Refine shared components and test keyboard, mobile and desktop | Medium |
| Local production build | npm run build to dist | Working and verified | 629.25 kB JS chunk and outdated browser data warning | Consider route splitting after functional fixes | Medium |
| Deployment | Vite defaults | Not implemented | No in-repo SPA fallback or chat functions. Hosted settings unknown | Configure preview routing, Auth URLs and function environment before release | High |

## Evidence and access

- Read-only checks used the configured public client key. Private tables used zero-row requests only. Selected columns and joins for profiles, results, quiz_sessions, responses, user_activity and consultation_appointments returned 200. This does not establish row authorization or write access.
- Live foods fields include id, dish_name, calories, carbs, protein, fat, free_sugar, fibre, sodium, calcium, iron, vitamin_c, folate, vata_effect, pitta_effect, kapha_effect and created_at. Current scaling assumes values per 100 g. Targets are fixed at 2200 kcal, 75 g protein, 275 g carbohydrates and 90 mg vitamin C. Dataset origin and serving basis need confirmation.
- Node 22.12.0, existing dependencies, Vite 7.3.0 build passed. npm run lint failed with 25 errors and 6 warnings including effects, unused code, fast refresh and missing useState in inactive useCamera. No test or type-check script. No browser journeys, private records, database writes, paid API requests or deployments tested.
- Local .env supplies VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (publishable) and VITE_SUPABASE_CONSULTATION_TABLE. Optional overrides cover profile table, gender and BMI fields, foods and activity tables, timestamp and quantity. VITE_BACKEND_URL, VITE_CONSULTATION_EMAIL_ENDPOINT and VITE_GOOGLE_MAPS_API_KEY are absent locally. Git ignores .env and also lists the already tracked .env.example. The example contains different Supabase settings and a Google API key-shaped value in HEAD. Its validity and restrictions are unknown. Review with the key owner, replace exposed values with placeholders and cover local environment variants before release.

## Chat and hosting decision

src/pages/Chatbot.jsx defaults to http://localhost:5000. GET /api/chatbot/context/me expects structured profile, assessments, food summary/logs, appointments and optional PDF metadata. POST /api/chatbot/query sends only query and reads a top-level answer. Both send the Supabase bearer token. Messages stay in component memory. Backend retrieval, prompt, model, conversation state, authorization, rate limits and any vector search are unknown. The client contract alone cannot establish RAG.

Prefer same-origin Vercel Functions preserving these paths. Verify the token server-side, derive identity from it, query under user RLS, minimize context by question, limit input and per-user requests, handle timeouts and 429s, and keep model credentials server-only. Supabase Edge Functions are also viable with browser origin handling. No always-on server requirement emerged. Review any separate source before promising parity. Optional email can remain disabled.

## Progress tracker

1. Complete — audit, read-only probes, mapper reproduction, build and lint baseline. Review tracked key exposure promptly.
2. Pending — obtain policy/schema visibility and two controlled test accounts via secure local access. Verify isolation, fix food mapping and search, check profile, assessment and history persistence.
3. Pending — inspect prior backend if available, confirm xAI model and server-only XAI_API_KEY and XAI_MODEL as proposed names. Test a minimal request only with cost authorization.
4. Pending — diet generation and persistence, dashboard, seasonal consistency, consultation, settings, languages and UI.
5. Pending — regression, lint, security, responsive and end-to-end checks.
6. Pending — Vercel project root at package.json, build npm run build, output dist, SPA fallback excluding API routes, Auth redirects and approved preview checks. No publishing or database changes authorized by this audit.

## Follow-up / Core and brand

- App, UserContext, DietContext, foodNutrition, doshaCalculator and pages updated. Removed shared profile cache and role selector, fixed live column mapping, loading failures, dashboard and navigation. Added public/branding SVGs, responsive shell and illustrated authentication panel.
- Public food search and 150 g arithmetic passed on eight rows after correcting half-cent rounding. Core tests passed for missing values, real zeros and ties. Original per-100-g provenance, live writes and two-account RLS remain unverified. No schema or policy changes.

## Chat

- Chatbot.jsx and api/chatbot handlers use same-origin paths, verified Supabase identities, scoped structured reads, consent, provider timeout and per-instance limits. No vector search. Groq adapter is provisional based on credential format. Live provider and authenticated integration are unverified. No secrets taken from conversation. Configure distributed limits before public use.

## UI and remaining functionality

- Shared palette, sidebar, header, footer, loader, responsive login, dashboard and all signed-in pages refined. SVG wordmark and favicon in public/branding. Replaced mock seasons, inactive CTAs and technical copy. Consultation supports manual location and visit reminders, no booking. Maps optional.
- Diet drafts use the most recent usable dish per slot, with portion edits, food search and explicit device save. Settings persist diet preference per account on this browser. No cross-device plan storage, verified dosha-effect semantics or active translations. English only. Scanning unavailable.

## Verification and release

- Final npm run lint, node --test (4/4), git diff --check and npm run build passed. Main JS 558 kB, browser data update warning. No tested secret patterns or old localhost chat endpoint found in dist.
- Chrome with intercepted synthetic responses passed protected redirect, signup form switch, login, one-question assessment, dashboard, food search/log, history, meal draft portion edit and reload, preference reload, profile edit, empty manual consultation location and logout. All ten protected routes checked at 360, 768 and 1366 px with no measured page overflow. Screenshots in workspace previews. This does not verify actual account registration, confirmation, private database access or provider replies.
- Release blocked pending secure credentials, policy inspection, real two-account tests, nutrition source units, approved provider/model test and shared rate controls. Revoke exposed management and AI credentials and review previously tracked Maps key. No migrations applied or deployments made.
- Vercel root is the directory containing this package.json (Ayurmantra if importing the parent). Use Node 22, npm ci, npm run build, dist. vercel.json handles direct page refreshes. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Default consultation table is consultation_appointments. Only enable chat after provider confirmation with server-only GROQ_API_KEY and GROQ_MODEL. No management token in Vercel. Set Supabase Site URL to the approved origin and allow its /login path plus explicit preview and local /login URLs. Use a Vercel preview after approval to verify direct routes, confirmation callbacks and both API paths before production.
