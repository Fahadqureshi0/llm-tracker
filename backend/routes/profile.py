from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from auth import get_current_user
from db import supabase

router = APIRouter(prefix="/api")


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, max_length=80)
    theme: Literal["light", "dark", "system"] | None = None
    monthly_budget_usd: float | None = Field(default=None, ge=0, le=1_000_000)


def get_or_create_profile(user_id: str) -> dict:
    rows = supabase.table("profiles").select("*").eq("user_id", user_id).execute().data
    if not rows:
        supabase.table("profiles").insert({"user_id": user_id}).execute()
        rows = supabase.table("profiles").select("*").eq("user_id", user_id).execute().data
    return rows[0]


def profile_response(user_id: str) -> dict:
    profile = get_or_create_profile(user_id)
    spend = supabase.rpc("month_spend", {"p_user": user_id}).execute().data
    profile["month_spend"] = float(spend or 0)
    return profile


@router.get("/profile")
def read_profile(user_id: str = Depends(get_current_user)):
    return profile_response(user_id)


@router.put("/profile")
def update_profile(body: ProfileUpdate, user_id: str = Depends(get_current_user)):
    get_or_create_profile(user_id)
    # only the fields the frontend actually sent (null clears a field)
    changes = body.model_dump(exclude_unset=True)
    if changes:
        supabase.table("profiles").update(changes).eq("user_id", user_id).execute()
    return profile_response(user_id)


@router.delete("/account")
def delete_account(user_id: str = Depends(get_current_user)):
    """Deletes the login. Calls, keys and profile are removed by ON DELETE CASCADE."""
    supabase.auth.admin.delete_user(user_id)
    return {"ok": True}