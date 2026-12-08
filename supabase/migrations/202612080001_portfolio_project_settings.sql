create table if not exists public.portfolio_project_settings (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  github_repo text unique check (
    github_repo is null or github_repo ~ '^defrywidhi/[A-Za-z0-9_.-]+$'
  ),
  approved boolean not null default false,
  title_id text,
  title_en text,
  summary_id text,
  summary_en text,
  display_order integer not null default 0 check (display_order between 0 and 999),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_portfolio_project_settings_updated_at
  on public.portfolio_project_settings;

create trigger trg_portfolio_project_settings_updated_at
before update on public.portfolio_project_settings
for each row
execute function public.set_updated_at();

alter table public.portfolio_project_settings enable row level security;
revoke all on table public.portfolio_project_settings from anon, authenticated;
grant all on table public.portfolio_project_settings to service_role;

insert into public.portfolio_project_settings (
  slug,
  github_repo,
  approved,
  display_order
) values
  ('portfolio-website', 'defrywidhi/porto_defry', true, 1),
  ('task-management-app', null, true, 2),
  ('inventory-dashboard', 'defrywidhi/ProjectMagang-SistemInventarisIT', true, 3)
on conflict (slug) do nothing;
