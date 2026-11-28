from db import supabase


def save_call(user_id: str, source: str, prompt: str, r: dict) -> None:
    """Store one LLM call result in the llm_calls table."""
    supabase.table("llm_calls").insert({
        "user_id": user_id,
        "model": r["model"],
        "provider": r.get("provider", "groq"),
        "source": source,
        "prompt_tokens": r["prompt_tokens"],
        "completion_tokens": r["completion_tokens"],
        "total_tokens": r["prompt_tokens"] + r["completion_tokens"],
        "cost_usd": r["cost_usd"],
        "latency_ms": r["latency_ms"],
        "tokens_per_second": r["tokens_per_second"],
        "status": r["status"],
        "error": r.get("error"),
        "prompt_preview": (prompt or "")[:200],
    }).execute()
