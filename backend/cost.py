import time
from db import supabase

_cache = {"prices": {}, "loaded_at": 0}


def get_prices() -> dict:
    """Price table from Supabase, cached for 60 seconds."""
    if time.time() - _cache["loaded_at"] > 60:
        rows = supabase.table("model_prices").select("*").execute().data
        _cache["prices"] = {row["model"]: row for row in rows}
        _cache["loaded_at"] = time.time()
    return _cache["prices"]


def calculate_cost(model: str, prompt_tokens: int, completion_tokens: int) -> float:
    price = get_prices().get(model)
    if not price:
        return 0.0
    input_cost = prompt_tokens * float(price["input_per_million"])
    output_cost = completion_tokens * float(price["output_per_million"])
    return (input_cost + output_cost) / 1_000_000
