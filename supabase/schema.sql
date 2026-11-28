-- Run this whole file in Supabase -> SQL Editor.

-- 1. Prices (USD per 1M tokens). Edit these rows when Groq changes prices.
create table if not exists model_prices (
  model text primary key,
  provider text not null default 'groq',
  input_per_million numeric not null,
  output_per_million numeric not null,
  active boolean not null default true
);

insert into model_prices (model, input_per_million, output_per_million) values
  ('llama-3.1-8b-instant',    0.05,  0.08),
  ('llama-3.3-70b-versatile', 0.59,  0.79),
  ('openai/gpt-oss-20b',      0.075, 0.30),
  ('openai/gpt-oss-120b',     0.15,  0.60)
on conflict (model) do update
  set input_per_million = excluded.input_per_million,
      output_per_million = excluded.output_per_million;

-- 2. Every LLM call we log
create table if not exists llm_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  model text not null,
  provider text not null default 'groq',
  source text not null default 'playground',   -- playground | benchmark | api
  prompt_tokens int not null default 0,
  completion_tokens int not null default 0,
  total_tokens int not null default 0,
  cost_usd numeric(14,8) not null default 0,
  latency_ms int,
  tokens_per_second numeric,
  status text not null default 'success',      -- success | error
  error text,
  prompt_preview text,
  created_at timestamptz not null default now()
);
create index if not exists llm_calls_user_time on llm_calls (user_id, created_at desc);

-- 3. API keys for the /api/ingest endpoint (only the hash is stored)
create table if not exists api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  revoked boolean not null default false,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

-- 4. Row Level Security: users can only read their own rows.
alter table model_prices enable row level security;
alter table llm_calls enable row level security;
alter table api_keys enable row level security;

create policy "prices readable" on model_prices for select to authenticated using (true);
create policy "own calls" on llm_calls for select to authenticated using (auth.uid() = user_id);
create policy "own keys" on api_keys for select to authenticated using (auth.uid() = user_id);
-- Inserts/updates are done by the backend with the service-role key.

-- 5. One function that builds the whole dashboard
create or replace function dashboard_stats(p_user uuid, p_days int)
returns json language sql stable as $$
  with base as (
    select * from llm_calls
    where user_id = p_user
      and created_at >= now() - make_interval(days => p_days)
  )
  select json_build_object(
    'summary', (
      select json_build_object(
        'total_calls', count(*),
        'total_cost', coalesce(sum(cost_usd), 0),
        'total_tokens', coalesce(sum(total_tokens), 0),
        'avg_latency_ms', coalesce(round(avg(latency_ms) filter (where status = 'success')), 0),
        'p95_latency_ms', coalesce(round((percentile_cont(0.95) within group (order by latency_ms)
                           filter (where status = 'success'))::numeric), 0),
        'error_rate', coalesce(round(100.0 * count(*) filter (where status = 'error') / nullif(count(*), 0), 2), 0)
      ) from base
    ),
    'daily', (
      select coalesce(json_agg(d order by d.day), '[]'::json) from (
        select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as day,
               count(*) as calls,
               sum(cost_usd) as cost,
               round(avg(latency_ms) filter (where status = 'success')) as avg_latency,
               round((percentile_cont(0.95) within group (order by latency_ms)
                      filter (where status = 'success'))::numeric) as p95_latency
        from base group by 1
      ) d
    ),
    'by_model', (
      select coalesce(json_agg(m order by m.cost desc), '[]'::json) from (
        select model,
               count(*) as calls,
               sum(cost_usd) as cost,
               sum(total_tokens) as tokens,
               round(avg(latency_ms) filter (where status = 'success')) as avg_latency,
               round((percentile_cont(0.95) within group (order by latency_ms)
                      filter (where status = 'success'))::numeric) as p95_latency,
               round(avg(tokens_per_second), 1) as avg_tps
        from base group by model
      ) m
    )
  );
$$;

-- Only the backend (service role) may call it, so users cannot read each other's stats.
revoke execute on function dashboard_stats(uuid, int) from public, anon, authenticated;
grant execute on function dashboard_stats(uuid, int) to service_role;
