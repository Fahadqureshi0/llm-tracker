from datetime import datetime, timezone
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field
from cost import calculate_cost
from db import supabase
from logger import save_call
from routes.keys import hash_key

router = APIRouter(prefix="/api")


class IngestBody(BaseModel):
    model: str
    provider: str = "custom"
    prompt_tokens: int = Field(ge=0)
    completion_tokens: int = Field(ge=0)
    latency_ms: int = Field(ge=0)
    status: str = "success"
    error: str | None = None
    prompt_preview: str | None = Field(default=None, max_length=200)


@router.post("/ingest")
def ingest(body: IngestBody, x_api_key: str = Header()):
    """Lets your own apps send call logs using a project API key."""
    rows = (
        supabase.table("api_keys")
        .select("id,user_id")
        .eq("key_hash", hash_key(x_api_key))
        .eq("revoked", False)
        .execute()
        .data
    )
    if not rows:
        raise HTTPException(status_code=401, detail="Invalid API key")

    key = rows[0]
    tps = None
    if body.latency_ms > 0:
        tps = round(body.completion_tokens / (body.latency_ms / 1000), 1)  # approximate

    result = {
        "model": body.model,
        "provider": body.provider,
        "status": body.status,
        "error": body.error,
        "latency_ms": body.latency_ms,
        "prompt_tokens": body.prompt_tokens,
        "completion_tokens": body.completion_tokens,
        "tokens_per_second": tps,
        "cost_usd": calculate_cost(body.model, body.prompt_tokens, body.completion_tokens),
    }
    save_call(key["user_id"], "api", body.prompt_preview or "", result)
    supabase.table("api_keys").update(
        {"last_used_at": datetime.now(timezone.utc).isoformat()}
    ).eq("id", key["id"]).execute()
    return {"ok": True, "cost_usd": result["cost_usd"]}
