-- Extend the existing provider_referrals table without altering historical records.
alter table public.provider_referrals add column if not exists consent_statement text;
alter table public.provider_referrals add column if not exists status_updated_at timestamptz;
alter table public.provider_referrals add column if not exists status_updated_by text;

create or replace function public.save_provider_coordination(
  p_id uuid, p_details jsonb, p_consent_version text, p_consent_statement text
) returns text language plpgsql security invoker set search_path = '' as $$
begin
  if p_id is null or p_consent_version is distinct from '2026-12-03-secure-v1'
    or p_details->'consent' is distinct from 'true'::jsonb
    or nullif(trim(p_consent_statement), '') is null then
    raise exception 'Invalid referral authorization';
  end if;
  insert into public.provider_referrals (id, details, consent_version, consent_statement)
    values (p_id, p_details, p_consent_version, p_consent_statement)
    on conflict (id) do nothing;
  if found then return 'created'; end if;
  if exists (select 1 from public.provider_referrals where id = p_id
    and details = p_details and consent_version = p_consent_version and consent_statement = p_consent_statement) then
    return 'existing';
  end if;
  raise exception 'Referral retry does not match receipt';
end;
$$;
revoke all on function public.save_provider_coordination(uuid,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.save_provider_coordination(uuid,jsonb,text,text) to service_role;

-- Assign individual approved coordinators separately from marketing staff.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'valisen_referral_coordinator') then
    create role valisen_referral_coordinator nologin;
  end if;
end $$;
grant usage on schema public to valisen_referral_coordinator;
grant select, update(status) on public.provider_referrals to valisen_referral_coordinator;
drop policy if exists coordinator_read on public.provider_referrals;
create policy coordinator_read on public.provider_referrals for select to valisen_referral_coordinator using (true);
drop policy if exists coordinator_status on public.provider_referrals;
create policy coordinator_status on public.provider_referrals for update to valisen_referral_coordinator using (true) with check (true);

create table if not exists public.provider_referral_status_log (
  referral_id uuid not null references public.provider_referrals(id) on delete cascade,
  changed_at timestamptz not null default now(),
  changed_by text not null,
  previous_status text not null,
  new_status text not null
);
alter table public.provider_referral_status_log enable row level security;
revoke all on public.provider_referral_status_log from public, anon, authenticated, service_role, valisen_referral_coordinator;

create or replace function public.record_provider_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.status_updated_at := now();
  new.status_updated_by := session_user;
  insert into public.provider_referral_status_log(referral_id, changed_by, previous_status, new_status)
    values (new.id, session_user, old.status, new.status);
  return new;
end;
$$;
revoke all on function public.record_provider_status_change() from public, anon, authenticated;
drop trigger if exists track_provider_status on public.provider_referrals;
create trigger track_provider_status before update of status on public.provider_referrals
  for each row when (new.status is distinct from old.status) execute function public.record_provider_status_change();
