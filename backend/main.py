from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import FRONTEND_URL
from routes import chat, ingest, keys, profile, stats

app = FastAPI(title="LLM Cost & Latency Tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(stats.router)
app.include_router(keys.router)
app.include_router(ingest.router)
app.include_router(profile.router)


@app.get("/health")
def health():
    return {"status": "ok"}