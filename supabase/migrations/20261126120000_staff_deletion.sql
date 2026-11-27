begin;

-- Delete the Auth account and membership together. Preserve business records.
alter table public.staff_profiles
  drop constraint staff_profiles_id_fkey,
  add constraint staff_profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;

alter table public.contact_activities
  drop constraint contact_activities_author_id_fkey,
  add constraint contact_activities_author_id_fkey foreign key (author_id) references public.staff_profiles(id) on delete set null;

alter table public.transfers
  alter column created_by drop not null,
  drop constraint transfers_created_by_fkey,
  add constraint transfers_created_by_fkey foreign key (created_by) references public.staff_profiles(id) on delete set null;

-- The Auth service can invoke this guard through a cascade. Use a fixed search
-- path and owner privileges to check membership regardless of the caller's RLS.
create or replace function public.protect_last_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  removing boolean;
begin
  perform pg_advisory_xact_lock(17621001);
  if tg_op = 'DELETE' then
    removing := true;
  else
    removing := new.role <> 'admin' or not new.active;
  end if;
  if old.role = 'admin' and old.active and removing
    and not exists(select 1 from public.staff_profiles where id <> old.id and role = 'admin' and active) then
    raise exception 'At least one active administrator is required';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.protect_last_admin() from public, anon, authenticated;
create trigger staff_last_admin_delete before delete on public.staff_profiles
  for each row execute function public.protect_last_admin();

commit;
