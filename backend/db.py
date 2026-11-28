from supabase import create_client
from config import SUPABASE_URL, SUPABASE_SERVICE_KEY

# Service-role client: bypasses RLS, so every query MUST filter by user_id.
supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
