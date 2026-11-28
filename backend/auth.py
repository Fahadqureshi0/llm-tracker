import httpx
from fastapi import Header, HTTPException
from config import SUPABASE_URL, SUPABASE_ANON_KEY


def get_current_user(authorization: str = Header(default="")) -> str:
    """Check the Supabase login token and return the user id."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing token")

    token = authorization[7:]
    response = httpx.get(
        f"{SUPABASE_URL}/auth/v1/user",
        headers={"apikey": SUPABASE_ANON_KEY, "Authorization": f"Bearer {token}"},
        timeout=10,
    )
    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return response.json()["id"]
