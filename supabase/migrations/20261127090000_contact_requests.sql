begin;
create table public.contact_requests (
  id uuid primary key,
  event_type text not null check (event_type in ('Matrimonio','Diciottesimo','Compleanno','Anniversario','Evento','Conferenza','Servizi Enterprise','Altro')),
  name text not null check (length(name) between 1 and 80), surname text not null check (length(surname) between 1 and 80),
  company text not null default '' check (length(company) <= 160), phone text not null check (length(phone) between 6 and 50), email text not null default '' check (length(email) <= 254),
  event_date date, date_undecided boolean not null default true, place text not null default '' check (length(place) <= 120),
  services text[] not null default '{}' check (services <@ array['Fotografia','Video','Drone']::text[] and cardinality(services) <= 3),
  note text not null default '' check (length(note) <= 2000),
  preferred_channel text not null check (preferred_channel in ('Messaggio','Telefonata','Indifferente')),
  preferred_slot text not null check (preferred_slot in ('Indifferente','Mattina · 9–12','Pausa pranzo · 12–14','Pomeriggio · 14–18','Sera · 18–20')),
  status text not null default 'Nuova' check (status in ('Nuova','In lavorazione','Gestita','Archiviata')),
  privacy_accepted_at timestamptz not null default now(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index contact_requests_newest on public.contact_requests(created_at desc, id);
create trigger contact_requests_updated before update on public.contact_requests for each row execute function public.touch_updated_at();
alter table public.contact_requests enable row level security;
create policy contact_requests_read on public.contact_requests for select to authenticated using(public.is_staff());
create policy contact_requests_update on public.contact_requests for update to authenticated using(public.is_staff()) with check(public.is_staff());
revoke all on public.contact_requests from anon, authenticated;
grant select on public.contact_requests to authenticated;
grant update(status) on public.contact_requests to authenticated;
grant all on public.contact_requests to service_role;

create table public.contact_request_limits (key text primary key, window_start timestamptz not null, attempts integer not null);
alter table public.contact_request_limits enable row level security;
revoke all on public.contact_request_limits from public, anon, authenticated;
grant all on public.contact_request_limits to service_role;

-- Service-only atomic receipt: retries keep the same ID and never duplicate a request.
create function public.submit_contact_request(p_key text, p_request jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  request_id uuid := (p_request->>'id')::uuid;
  attempts integer;
begin
  if length(p_key) <> 64 then raise exception 'Invalid request key'; end if;
  perform pg_advisory_xact_lock(hashtextextended(request_id::text, 1));
  if exists(select 1 from public.contact_requests where id = request_id) then return request_id; end if;
  insert into public.contact_request_limits as limits(key,window_start,attempts) values(p_key,now(),1)
  on conflict(key) do update set
    attempts = case when limits.window_start < now() - interval '1 hour' then 1 else limits.attempts + 1 end,
    window_start = case when limits.window_start < now() - interval '1 hour' then now() else limits.window_start end
  returning limits.attempts into attempts;
  if attempts > 5 then raise exception 'contact_request_rate_limit'; end if;
  insert into public.contact_requests(id,event_type,name,surname,company,phone,email,event_date,date_undecided,place,services,note,preferred_channel,preferred_slot)
  values(request_id,p_request->>'event_type',p_request->>'name',p_request->>'surname',p_request->>'company',p_request->>'phone',p_request->>'email',
    (p_request->>'event_date')::date,(p_request->>'date_undecided')::boolean,p_request->>'place',array(select jsonb_array_elements_text(p_request->'services')),
    p_request->>'note',p_request->>'preferred_channel',p_request->>'preferred_slot');
  delete from public.contact_request_limits where window_start < now() - interval '2 days';
  return request_id;
end;
$$;
revoke all on function public.submit_contact_request(text,jsonb) from public, anon, authenticated;
grant execute on function public.submit_contact_request(text,jsonb) to service_role;
commit;
