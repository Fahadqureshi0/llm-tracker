import time
from groq import Groq
from config import GROQ_API_KEY
from cost import calculate_cost, get_prices

client = Groq(api_key=GROQ_API_KEY)
_live = {"ids": set(), "loaded_at": 0}


def live_model_ids() -> set:
    """Model ids that Groq currently serves (cached for 10 minutes)."""
    if time.time() - _live["loaded_at"] > 600:
        try:
            _live["ids"] = {m.id for m in client.models.list().data}
            _live["loaded_at"] = time.time()
        except Exception:
            pass  # keep the old list if Groq is unreachable
    return _live["ids"]


def available_models() -> list:
    """Models in our price table that Groq still serves."""
    live = live_model_ids()
    active = [p for p in get_prices().values() if p["active"]]
    served = [p for p in active if not live or p["model"] in live]
    return served or active


def run_prompt(model: str, prompt: str, max_tokens: int = 1024) -> dict:
    """Call Groq once and measure latency, tokens and cost."""
    start = time.perf_counter()
    try:
        res = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=max_tokens,
        )
    except Exception as e:
        return {
            "model": model,
            "provider": "groq",
            "status": "error",
            "error": str(e)[:300],
            "answer": "",
            "latency_ms": int((time.perf_counter() - start) * 1000),
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "tokens_per_second": None,
            "cost_usd": 0.0,
        }

    latency_ms = int((time.perf_counter() - start) * 1000)
    usage = res.usage
    completion_time = getattr(usage, "completion_time", None)  # seconds, from Groq
    tps = None
    if completion_time:
        tps = round(usage.completion_tokens / completion_time, 1)

    return {
        "model": model,
        "provider": "groq",
        "status": "success",
        "error": None,
        "answer": res.choices[0].message.content or "",
        "latency_ms": latency_ms,
        "prompt_tokens": usage.prompt_tokens,
        "completion_tokens": usage.completion_tokens,
        "tokens_per_second": tps,
        "cost_usd": calculate_cost(model, usage.prompt_tokens, usage.completion_tokens),
    }
