<div align="center">

# LLM Meter

**Cost, latency and reliability tracking for every LLM call.**

Run prompts on Groq models, benchmark them side by side, and log calls from your own applications, all in one dashboard.

[**Live Demo**](https://llm-tracker-snowy.vercel.app/) · [Features](#features) · [Quick Start](#quick-start) · [API](#api-reference) · [Deployment](#deployment)

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38BDF8?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036)

</div>

---

## Live Demo

Try the deployed app: **(https://llm-tracker-snowy.vercel.app/)**

Create an account, open the Playground, and run your first prompt to see latency, token usage and cost in real time.

## Overview

LLM Meter helps developers understand what their LLM usage actually costs and how it performs. It records cost, latency, throughput (tokens per second) and error rate for each call, then turns that data into charts and actionable insights.

## Features

| Area | Description |
|------|-------------|
| **Authentication** | Email and password sign up and login powered by Supabase Auth |
| **Playground** | Run a prompt on any Groq model and view latency, token counts, tokens/sec and USD cost |
| **Benchmark** | Run one prompt on up to 5 models at once and compare speed and price side by side |
| **Dashboard** | Total cost, calls, tokens, average and P95 latency, error rate, with charts per day and per model |
| **AI Insights** | A Groq model analyzes your usage stats and recommends ways to reduce spend |
| **Call Log** | Full history of calls: time, model, tokens, latency, cost and status |
| **API Keys + Ingest** | Log calls from your own apps (any provider) through `/api/ingest` |
| **Data Isolation** | Row Level Security in Supabase, plus every backend query scoped to the authenticated user |

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Recharts
- **Backend:** FastAPI (Python)
- **Database and Auth:** Supabase (PostgreSQL, Row Level Security)
- **LLM Provider:** Groq

## Project Structure

```
llm-tracker/
├── supabase/
│   └── schema.sql            # Tables, RLS policies, dashboard_stats() function, model prices
├── backend/                  # FastAPI service
│   ├── main.py
│   ├── config.py
│   ├── db.py
│   ├── auth.py
│   ├── cost.py
│   ├── groq_service.py
│   ├── logger.py
│   ├── seed_demo.py
│   └── routes/
│       ├── chat.py
│       ├── stats.py
│       ├── keys.py
│       └── ingest.py
├── frontend/                 # React + Vite app
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── AuthContext.jsx
│       ├── supabase.js
│       ├── format.js
│       └── pages/            # Login, Dashboard, Playground, Benchmark, Calls, ApiKeys
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- A [Supabase](https://supabase.com) account
- A [Groq](https://console.groq.com/keys) API key

### 1. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor**, paste the full contents of `supabase/schema.sql`, and run it.
3. Go to **Project Settings > API** and copy the **Project URL**, the **anon** key and the **service_role** key.
4. Under **Authentication > Providers**, confirm that Email is enabled.

> **Tip:** For quick local testing, disable "Confirm email" in the Authentication settings. Otherwise, new users must confirm their address before signing in.

### 2. Run the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # fill in your values
uvicorn main:app --reload --port 8000
```

Interactive API docs are available at http://localhost:8000/docs.

### 3. Run the frontend

```bash
cd frontend
npm install
cp .env.example .env             # fill in your values
npm run dev
```

Open http://localhost:5173, create an account, and run a prompt in the Playground.

### Optional: load demo data

Find your user ID in **Supabase > Authentication > Users**, then run:

```bash
cd backend
python seed_demo.py YOUR-USER-ID
```

### Optional: run with Docker

1. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_API_URL` to a `.env` file next to `docker-compose.yml`.
2. Fill in `backend/.env`.
3. Start the stack:

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| Backend | http://localhost:8000 |

If you change the frontend URL, update `FRONTEND_URL` in `backend/.env` to match (required for CORS).

## API Reference

### `POST /api/ingest`

Log LLM calls from your own applications, regardless of provider. Create a key on the **API Keys** page first.

```bash
curl -X POST http://localhost:8000/api/ingest \
  -H "x-api-key: llmt_xxx" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama-3.1-8b-instant",
    "prompt_tokens": 120,
    "completion_tokens": 300,
    "latency_ms": 640
  }'
```

Cost is calculated from the `model_prices` table. For a non-Groq model, add a row for it to that table first.

## Metrics Methodology

| Metric | How it is calculated |
|--------|----------------------|
| **Latency** | Wall-clock time of the Groq request, measured in the backend (includes network time) |
| **Tokens/sec** | `completion_tokens / completion_time`, from Groq's usage data |
| **Cost** | `(prompt_tokens × input_price + completion_tokens × output_price) / 1,000,000` |
| **Average and P95 latency** | Computed over successful calls only |
| **Error rate** | Failed calls divided by total calls |

## Keeping Prices Accurate

Groq updates its models and pricing frequently, so the prices in `schema.sql` should be treated as a starting point.

- Compare them against [console.groq.com/docs/models](https://console.groq.com/docs/models).
- Edit the `model_prices` table in the Supabase **Table Editor** whenever prices change. No code change is needed.
- The Playground lists only models that are in your price table **and** currently served by Groq. Add a row for any new model you want to use.

## Deployment

| Component | Recommended platforms | Notes |
|-----------|----------------------|-------|
| **Backend** | Render, Railway, Fly.io | Use the included Dockerfile and set the same variables as `.env.example` |
| **Frontend** | Vercel, Netlify | Set the three `VITE_` variables and point `VITE_API_URL` to your backend |

Also set `FRONTEND_URL` on the backend to your deployed frontend URL.

> **Security:** Never expose the Supabase `service_role` key or your Groq API key in the frontend.

## Roadmap

- [ ] Streaming with time-to-first-token measurement
- [ ] Monthly budget alerts by email
- [ ] Per-project tags
- [ ] CSV export
- [ ] Additional providers (OpenAI, Anthropic) via `/api/ingest`

## Contributing

Contributions, issues and feature requests are welcome. Feel free to open an issue or submit a pull request.

## License

Add your license here (for example, MIT).
