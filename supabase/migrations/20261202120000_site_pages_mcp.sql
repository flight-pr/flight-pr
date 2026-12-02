begin;

create table public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) between 3 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 1048576),
  published jsonb check (published is null or (jsonb_typeof(published) = 'object' and octet_length(published::text) <= 1048576)),
  version integer not null default 1 check (version > 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.staff_profiles(id) on delete set null,
  check ((published is null) = (published_at is null)),
  check (slug <> all(array['api','intranet','lp','t','portfolio','matrimoni','contatti','privacy','cookie-policy','chi-siamo','eventi','veronica','elimua','manzone','private-robots','media','mcp','login','activate','pages','signin-with-chatgpt','signout-with-chatgpt','callback']))
);
create function public.version_site_page() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.slug is distinct from old.slug or new.id is distinct from old.id then
    raise exception 'Page addresses cannot be changed';
  end if;
  new.version = old.version + 1;
  new.updated_at = clock_timestamp();
  return new;
end;
$$;
create trigger site_page_version before update on public.site_pages for each row execute function public.version_site_page();
alter table public.site_pages enable row level security;
create policy site_pages_public on public.site_pages for select to anon using (published is not null);
create policy site_pages_staff on public.site_pages for select to authenticated using (public.is_staff());
revoke all on public.site_pages from anon, authenticated;
-- Anonymous readers can only read the published snapshot, even via PostgREST.
grant select (id, slug, published, published_at) on public.site_pages to anon;
grant select on public.site_pages to authenticated;
grant all on public.site_pages to service_role;
create view public.published_site_pages with (security_invoker = true) as
  select id, slug, published, published_at from public.site_pages where published is not null;
grant select on public.published_site_pages to anon, authenticated, service_role;

create table public.mcp_oauth_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 160),
  redirect_uris text[] not null check (cardinality(redirect_uris) between 1 and 5),
  created_at timestamptz not null default now()
);
create table public.mcp_oauth_codes (
  code_hash text primary key check (code_hash ~ '^[a-f0-9]{64}$'),
  client_id uuid not null references public.mcp_oauth_clients(id) on delete cascade,
  user_id uuid not null references public.staff_profiles(id) on delete cascade,
  redirect_uri text not null,
  resource text not null,
  scope text not null,
  code_challenge text not null check (code_challenge ~ '^[A-Za-z0-9_-]{43}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table public.mcp_oauth_tokens (
  id uuid primary key default gen_random_uuid(),
  access_hash text not null unique check (access_hash ~ '^[a-f0-9]{64}$'),
  refresh_hash text not null unique check (refresh_hash ~ '^[a-f0-9]{64}$'),
  family_id uuid not null default gen_random_uuid(),
  revoked_at timestamptz,
  client_id uuid not null references public.mcp_oauth_clients(id) on delete cascade,
  user_id uuid not null references public.staff_profiles(id) on delete cascade,
  resource text not null,
  scope text not null,
  expires_at timestamptz not null,
  refresh_expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index mcp_tokens_user on public.mcp_oauth_tokens(user_id);
create index mcp_tokens_family on public.mcp_oauth_tokens(family_id);
create index mcp_tokens_expiry on public.mcp_oauth_tokens(refresh_expires_at);
create index mcp_codes_expiry on public.mcp_oauth_codes(expires_at);
alter table public.mcp_oauth_clients enable row level security;
alter table public.mcp_oauth_codes enable row level security;
alter table public.mcp_oauth_tokens enable row level security;
revoke all on public.mcp_oauth_clients, public.mcp_oauth_codes, public.mcp_oauth_tokens from anon, authenticated;
grant all on public.mcp_oauth_clients, public.mcp_oauth_codes, public.mcp_oauth_tokens to service_role;

create table public.mcp_oauth_limits (
  key_hash text not null check (key_hash ~ '^[a-f0-9]{64}$'),
  bucket timestamptz not null,
  attempts integer not null check (attempts > 0),
  primary key (key_hash, bucket)
);
alter table public.mcp_oauth_limits enable row level security;
revoke all on public.mcp_oauth_limits from anon, authenticated;
grant all on public.mcp_oauth_limits to service_role;
create function public.consume_mcp_oauth_limit(p_action text, p_key text, p_global boolean) returns boolean language plpgsql set search_path = '' as $$
declare window_start timestamptz; max_attempts integer; accepted integer;
begin
  if p_action = 'register' then
    window_start := date_trunc('hour', now()); max_attempts := case when p_global then 300 else 30 end;
  elsif p_action = 'token' then
    window_start := date_trunc('minute', now()); max_attempts := case when p_global then 3000 else 240 end;
  else raise exception 'Unsupported OAuth limit'; end if;
  insert into public.mcp_oauth_limits as limits(key_hash,bucket,attempts) values(p_key,window_start,1)
    on conflict(key_hash,bucket) do update set attempts=limits.attempts+1 where limits.attempts < max_attempts
    returning attempts into accepted;
  return accepted is not null;
end;
$$;
revoke all on function public.consume_mcp_oauth_limit(text, text, boolean) from public, anon, authenticated;
grant execute on function public.consume_mcp_oauth_limit(text, text, boolean) to service_role;

-- Consume a code or rotate a refresh token and issue its replacement in one
-- transaction. Keep rotated hashes until expiry to detect refresh-token reuse.
create function public.exchange_mcp_oauth_token(
  p_grant_type text, p_client_id uuid, p_old_hash text, p_resource text,
  p_redirect_uri text, p_code_challenge text, p_scope text,
  p_access_hash text, p_refresh_hash text
) returns jsonb language plpgsql set search_path = '' as $$
declare
  c public.mcp_oauth_codes%rowtype;
  t public.mcp_oauth_tokens%rowtype;
  staff_id uuid;
  granted_scope text;
  family uuid := gen_random_uuid();
  refresh_expiry timestamptz := now() + interval '30 days';
begin
  if p_grant_type = 'authorization_code' then
    select * into c from public.mcp_oauth_codes where code_hash = p_old_hash
      and client_id = p_client_id and resource = p_resource
      and redirect_uri = p_redirect_uri and code_challenge = p_code_challenge
      and expires_at > now() for update;
    if not found then return jsonb_build_object('error', 'invalid_grant'); end if;
    staff_id := c.user_id; granted_scope := c.scope;
  elsif p_grant_type = 'refresh_token' then
    select * into t from public.mcp_oauth_tokens where refresh_hash = p_old_hash
      and client_id = p_client_id and resource = p_resource for update;
    if not found then return jsonb_build_object('error', 'invalid_grant'); end if;
    if t.revoked_at is not null then
      update public.mcp_oauth_tokens set revoked_at = now() where family_id = t.family_id;
      return jsonb_build_object('error', 'invalid_grant');
    end if;
    if t.refresh_expires_at <= now() then return jsonb_build_object('error', 'invalid_grant'); end if;
    staff_id := t.user_id; granted_scope := t.scope;
    family := t.family_id; refresh_expiry := t.refresh_expires_at;
    if p_scope is not null then
      if not (string_to_array(p_scope, ' ') <@ string_to_array(t.scope, ' ')) then
        return jsonb_build_object('error', 'invalid_scope');
      end if;
      granted_scope := p_scope;
    end if;
  else return jsonb_build_object('error', 'unsupported_grant_type');
  end if;
  if not exists(select 1 from public.staff_profiles where id = staff_id and active) then
    return jsonb_build_object('error', 'invalid_grant');
  end if;
  if p_grant_type = 'authorization_code' then
    delete from public.mcp_oauth_codes where code_hash = p_old_hash;
  else
    update public.mcp_oauth_tokens set revoked_at = now() where id = t.id;
  end if;
  insert into public.mcp_oauth_tokens(access_hash, refresh_hash, family_id, client_id, user_id, resource, scope, expires_at, refresh_expires_at)
    values(p_access_hash, p_refresh_hash, family, p_client_id, staff_id, p_resource, granted_scope, now() + interval '1 hour', refresh_expiry);
  return jsonb_build_object('scope', granted_scope);
end;
$$;
revoke all on function public.exchange_mcp_oauth_token(text, uuid, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.exchange_mcp_oauth_token(text, uuid, text, text, text, text, text, text, text) to service_role;

create function public.revoke_mcp_oauth_token(p_hash text, p_client_id uuid) returns void language plpgsql set search_path = '' as $$
declare family uuid;
begin
  select family_id into family from public.mcp_oauth_tokens
    where client_id = p_client_id and (access_hash = p_hash or refresh_hash = p_hash) for update;
  if found then update public.mcp_oauth_tokens set revoked_at = now() where family_id = family; end if;
end;
$$;
revoke all on function public.revoke_mcp_oauth_token(text, uuid) from public, anon, authenticated;
grant execute on function public.revoke_mcp_oauth_token(text, uuid) to service_role;

-- Schedule this function daily with the project's scheduler; expired rows never
-- authenticate even when housekeeping has not run.
create function public.cleanup_mcp_oauth() returns void language sql set search_path = '' as $$
  delete from public.mcp_oauth_codes where expires_at < now();
  delete from public.mcp_oauth_tokens where refresh_expires_at < now();
  delete from public.mcp_oauth_limits where bucket < now() - interval '1 day';
$$;
revoke all on function public.cleanup_mcp_oauth() from public, anon, authenticated;
grant execute on function public.cleanup_mcp_oauth() to service_role;
commit;
