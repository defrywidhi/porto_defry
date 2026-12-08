alter table public.portfolio_project_settings
  add column if not exists category text check (category is null or category in ('web', 'mobile', 'other')),
  add column if not exists year text,
  add column if not exists tech_stack text[] not null default '{}',
  add column if not exists demo_url text check (demo_url is null or demo_url ~ '^https://'),
  add column if not exists role_id text,
  add column if not exists role_en text,
  add column if not exists background_id text,
  add column if not exists background_en text,
  add column if not exists solution_id text,
  add column if not exists solution_en text,
  add column if not exists result_id text,
  add column if not exists result_en text;
