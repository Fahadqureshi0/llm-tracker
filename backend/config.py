import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_ANON_KEY = os.environ["SUPABASE_ANON_KEY"]
SUPABASE_SERVICE_KEY = os.environ["SUPABASE_SERVICE_KEY"]
GROQ_API_KEY = os.environ["GROQ_API_KEY"]
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
INSIGHTS_MODEL = os.getenv("INSIGHTS_MODEL", "openai/gpt-oss-20b")
