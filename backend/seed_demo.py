"""Adds fake calls so the dashboard is not empty.
Usage: python seed_demo.py <your-user-id>
(find your user id in Supabase -> Authentication -> Users)
"""
import random
import sys
from datetime import datetime, timedelta, timezone
from cost import calculate_cost, get_prices
from db import supabase

user_id = sys.argv[1]
models = list(get_prices().keys())
speed = {m: random.randint(150, 900) for m in models}  # fake tokens/sec per model

rows = []
for _ in range(300):
    model = random.choice(models)
    prompt_tokens = random.randint(50, 1500)
    completion_tokens = random.randint(30, 800)
    latency = int(300 + completion_tokens / speed[model] * 1000 + random.randint(0, 400))
    failed = random.random() < 0.03
    when = datetime.now(timezone.utc) - timedelta(minutes=random.randint(0, 14 * 24 * 60))
    rows.append({
        "user_id": user_id,
        "model": model,
        "source": "api",
        "prompt_tokens": prompt_tokens,
        "completion_tokens": completion_tokens,
        "total_tokens": prompt_tokens + completion_tokens,
        "cost_usd": 0 if failed else calculate_cost(model, prompt_tokens, completion_tokens),
        "latency_ms": latency,
        "tokens_per_second": speed[model],
        "status": "error" if failed else "success",
        "error": "rate_limit_exceeded" if failed else None,
        "prompt_preview": "demo call",
        "created_at": when.isoformat(),
    })

supabase.table("llm_calls").insert(rows).execute()
print(f"Inserted {len(rows)} demo calls")
