# LLM Meter: LLM Cost & Latency Tracker

Track cost, latency, tokens per second and error rate for every LLM call.
Run prompts on Groq models, compare models side by side, and send logs from your own apps.

**Stack:** React (Vite + Tailwind + Recharts) / FastAPI / Supabase (Postgres + Auth) / Groq

## Features
- Email + password sign up and login (Supabase Auth)
- **Playground**: run a prompt on any Groq model, see latency, tokens, tokens/sec and USD cost
- **Benchmark**: run one prompt on up to 5 models at once and compare speed and price
- **Dashboard**: total cost, calls, tokens, average and P95 latency, error rate, charts per day and per model
- **AI insights**: a Groq model reads your stats and suggests savings
- **Call log**: every call with time, model, tokens, latency, cost, status
- **API keys + `/api/ingest`**: log calls from your own apps (any provider)
- Per-user data: Row Level Security in Supabase, and every backend query is filtered by the logged-in user

## Folder structure
```
llm-tracker/
  supabase/schema.sql        tables, RLS, dashboard_stats() function, model prices
  backend/                   FastAPI
    main.py  config.py  db.py  auth.py  cost.py  groq_service.py  logger.py  seed_demo.py
    routes/  chat.py  stats.py  keys.py  ingest.py
  frontend/                  React + Vite
    src/  App.jsx  api.js  AuthContext.jsx  supabase.js  format.js
    src/pages/  Login  Dashboard  Playground  Benchmark  Calls  ApiKeys
  docker-compose.yml
```

## Setup

### 1. Supabase
1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
3. Open **Project Settings > API** and copy the Project URL, the `anon` key and the `service_role` key.
4. In **Authentication > Providers**, make sure Email is enabled. For quick local testing you can turn off
   "Confirm email" in Authentication settings, otherwise new users must click the confirmation email first.

### 2. Groq
Create an API key at console.groq.com/keys.

### 3. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then fill in the values
uvicorn main:app --reload --port 8000
```
Open http://localhost:8000/docs to see the API.

### 4. Frontend
```bash
cd frontend
npm install
cp .env.example .env               # then fill in the values
npm run dev
```
Open http://localhost:5173, create an account, and run a prompt in the Playground.

### Optional: demo data
Find your user id in Supabase > Authentication > Users, then:
```bash
cd backend
python seed_demo.py YOUR-USER-ID
```

### Optional: Docker
Put `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_API_URL` in a `.env` file next to
`docker-compose.yml`, fill `backend/.env`, then `docker compose up --build`.
Frontend: http://localhost:8080, backend: http://localhost:8000.
If you change the frontend URL, set `FRONTEND_URL` in `backend/.env` to match (CORS).

## Send logs from your own app
Create a key on the **API keys** page, then:
```bash
curl -X POST http://localhost:8000/api/ingest \
  -H "x-api-key: llmt_xxx" -H "Content-Type: application/json" \
  -d '{"model":"llama-3.1-8b-instant","prompt_tokens":120,"completion_tokens":300,"latency_ms":640}'
```
Cost is calculated from the `model_prices` table. For a non-Groq model, add a row to that table first.

## Important: check prices
Groq changes models and prices often. The prices in `schema.sql` are a starting point.
Compare them with console.groq.com/docs/models and edit the `model_prices` table in Supabase
(Table Editor) whenever they change. No code change is needed. The Playground only lists models that
are in your price table **and** currently served by Groq, so add a row for any new model you want to use.

## How latency and cost are measured
- **Latency** is wall-clock time of the Groq request, measured in the backend (includes network time).
- **Tokens/sec** is `completion_tokens / completion_time` from Groq's usage data.
- **Cost** is `(prompt_tokens x input price + completion_tokens x output price) / 1,000,000`.
- Average and P95 latency use successful calls only. Failed calls count toward the error rate.

## Deploying
- Backend: Render, Railway or Fly.io (use the Dockerfile). Set the same variables as `.env.example`.
- Frontend: Vercel or Netlify. Set the three `VITE_` variables and point `VITE_API_URL` to your backend.
- Set `FRONTEND_URL` on the backend to your deployed frontend URL.
- Never expose the `service_role` key or the Groq key in the frontend.

## Ideas to extend
Streaming with time-to-first-token, monthly budget alerts by email, per-project tags,
CSV export, more providers (OpenAI, Anthropic) via `/api/ingest`.
