import hashlib
import secrets
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from auth import get_current_user
from db import supabase

router = APIRouter(prefix="/api")


class KeyBody(BaseModel):
    name: str = Field(min_length=1, max_length=60)


def hash_key(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


@router.get("/keys")
def list_keys(user_id: str = Depends(get_current_user)):
    res = (
        supabase.table("api_keys")
        .select("id,name,key_prefix,created_at,last_used_at")
        .eq("user_id", user_id)
        .eq("revoked", False)
        .order("created_at", desc=True)
        .execute()
    )
    return res.data


@router.post("/keys")
def create_key(body: KeyBody, user_id: str = Depends(get_current_user)):
    key = "llmt_" + secrets.token_urlsafe(24)
    supabase.table("api_keys").insert({
        "user_id": user_id,
        "name": body.name,
        "key_prefix": key[:10],
        "key_hash": hash_key(key),
    }).execute()
    # the full key is shown only this one time
    return {"key": key}


@router.delete("/keys/{key_id}")
def revoke_key(key_id: str, user_id: str = Depends(get_current_user)):
    supabase.table("api_keys").update({"revoked": True}).eq("id", key_id).eq("user_id", user_id).execute()
    return {"ok": True}
