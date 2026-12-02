begin;
create table public.code_proposals (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (length(slug) between 3 and 80 and slug ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$'),
 title text not null check(length(title) between 1 and 160),
 version integer not null default 1 check(version > 0),
 branch text not null default '', base_commit text, commit text, digest text,
 files jsonb not null default '[]'::jsonb check(jsonb_typeof(files)='array'),
 state text not null default 'draft' check(state in ('draft','preparing','prepared','verifying','verified','publishing','published')),
 deployment_id text, verified_commit text, verification_run bigint, verified_at timestamptz, published_url text,
 created_by uuid references public.staff_profiles(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.code_proposal_assets (
 id uuid primary key default gen_random_uuid(), proposal_id uuid not null references public.code_proposals(id) on delete cascade,
 name text not null, size integer not null check(size between 1 and 26214400), sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 content_type text not null check(content_type in ('image/webp','image/png','image/jpeg','image/avif')),
 key text not null unique, upload_id text not null, status text not null check(status in ('uploading','ready')), url text,
 created_at timestamptz not null default now()
);
alter table public.code_proposals enable row level security;
alter table public.code_proposal_assets enable row level security;
revoke all on public.code_proposals, public.code_proposal_assets from anon, authenticated;
grant all on public.code_proposals, public.code_proposal_assets to service_role;
-- Reserve slugs across the separate archives; advisory lock also closes concurrent creates.
create function public.reserve_proposal_slug() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(new.slug, 0));
 if tg_table_name <> 'code_proposals' and exists(select 1 from public.code_proposals where slug=new.slug) then raise exception 'Slug reserved by code proposal'; end if;
 if tg_table_name='code_proposals' and (exists(select 1 from public.site_pages where slug=new.slug) or exists(select 1 from public.landing_pages where slug=new.slug)) then raise exception 'Slug already in use'; end if;
 return new;
end; $$;
create trigger reserve_code_proposal before insert or update of slug on public.code_proposals for each row execute function public.reserve_proposal_slug();
create trigger reserve_cms_proposal before insert or update of slug on public.site_pages for each row execute function public.reserve_proposal_slug();
create trigger reserve_landing_proposal before insert or update of slug on public.landing_pages for each row execute function public.reserve_proposal_slug();
commit;
