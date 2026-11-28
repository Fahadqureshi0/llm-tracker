from concurrent.futures import ThreadPoolExecutor
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from auth import get_current_user
from groq_service import available_models, run_prompt
from logger import save_call

router = APIRouter(prefix="/api")


class ChatBody(BaseModel):
    model: str
    prompt: str = Field(min_length=1, max_length=4000)
    max_tokens: int = Field(default=1024, ge=16, le=4096)


class BenchmarkBody(BaseModel):
    models: list[str] = Field(min_length=1, max_length=5)
    prompt: str = Field(min_length=1, max_length=4000)
    max_tokens: int = Field(default=512, ge=16, le=4096)


def check_models(models: list[str]) -> None:
    allowed = {m["model"] for m in available_models()}
    for m in models:
        if m not in allowed:
            raise HTTPException(status_code=400, detail=f"Model not available: {m}")


@router.get("/models")
def list_models(user_id: str = Depends(get_current_user)):
    return available_models()


@router.post("/chat")
def chat(body: ChatBody, user_id: str = Depends(get_current_user)):
    check_models([body.model])
    result = run_prompt(body.model, body.prompt, body.max_tokens)
    save_call(user_id, "playground", body.prompt, result)
    return result


@router.post("/benchmark")
def benchmark(body: BenchmarkBody, user_id: str = Depends(get_current_user)):
    check_models(body.models)

    # run all models at the same time so the comparison is fair
    with ThreadPoolExecutor(max_workers=len(body.models)) as pool:
        futures = [pool.submit(run_prompt, m, body.prompt, body.max_tokens) for m in body.models]
        results = [f.result() for f in futures]

    for r in results:
        save_call(user_id, "benchmark", body.prompt, r)
    return results
