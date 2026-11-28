import json
from fastapi import APIRouter, Depends, Query
from auth import get_current_user
from config import INSIGHTS_MODEL
from db import supabase
from groq_service import run_prompt

router = APIRouter(prefix="/api")


def load_stats(user_id: str, days: int) -> dict:
    res = supabase.rpc("dashboard_stats", {"p_user": user_id, "p_days": days}).execute()
    return res.data


@router.get("/stats")
def stats(days: int = Query(7, ge=1, le=90), user_id: str = Depends(get_current_user)):
    return load_stats(user_id, days)


@router.get("/calls")
def calls(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user_id: str = Depends(get_current_user),
):
    res = (
        supabase.table("llm_calls")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .range(offset, offset + limit - 1)
        .execute()
    )
    return res.data


@router.post("/insights")
def insights(days: int = Query(7, ge=1, le=90), user_id: str = Depends(get_current_user)):
    data = load_stats(user_id, days)
    if data["summary"]["total_calls"] == 0:
        return {"insights": "No calls yet. Run a prompt in the Playground first."}

    prompt = (
        f"You are an LLM cost and latency analyst. Below are one user's usage stats "
        f"for the last {days} days (cost in USD, latency in milliseconds).\n\n"
        f"{json.dumps(data)}\n\n"
        "Give 3 to 5 short, specific recommendations to reduce cost or latency "
        "(for example model swaps, lower max_tokens, caching, batching). "
        "Mention real numbers from the stats. Plain text, one recommendation per line, no tables."
    )
    result = run_prompt(INSIGHTS_MODEL, prompt, max_tokens=2000)
    return {"insights": result["answer"] or result["error"] or "No answer returned."}
