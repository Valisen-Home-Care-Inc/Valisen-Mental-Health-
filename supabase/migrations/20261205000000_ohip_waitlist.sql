-- OHIP physician psychotherapy waitlist.
--
-- NOT YET APPLIED. Apply by hand only after the production requirements in
-- docs/OHIP_WAITLIST.md are confirmed (privacy assessment, data residency,
-- encryption key provisioning, retention schedule).
--
-- Personal fields arrive already encrypted by the application (AES-256-GCM).
-- This database never receives plaintext names, emails or phone numbers.
-- Tables are reachable only through the security-definer functions below,
-- which only the service role may execute.

create table if not exists public.ohip_waitlist_registrations (
  id uuid primary key,
  submission_id uuid not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'withdrawn')),
  full_name_enc text,
  email_enc text,
  phone_enc text,
  email_index text,
  contact_method text not null check (contact_method in ('email', 'phone')),
  referral_status text not null check (referral_status in ('not_yet', 'requested', 'sent', 'no_physician')),
  private_options_contact boolean not null default false,
  withdrawal_token_hash text not null unique check (withdrawal_token_hash ~ '^[0-9a-f]{64}$'),
  withdrawn_at timestamptz,
  constraint withdrawn_rows_hold_no_identifiers check (
    status = 'active'
    or (full_name_enc is null and email_enc is null and phone_enc is null and email_index is null)
  )
);

create index if not exists ohip_waitlist_email_index_idx
  on public.ohip_waitlist_registrations (email_index) where email_index is not null;

-- Append-only consent ledger: every grant, decline and withdrawal, with the
-- exact wording version and a hash of the wording shown.
create table if not exists public.ohip_waitlist_consent_events (
  id bigint generated always as identity primary key,
  registration_id uuid not null references public.ohip_waitlist_registrations (id),
  consent_key text not null check (consent_key in ('waitlist_administration', 'private_options_contact')),
  decision text not null check (decision in ('granted', 'declined', 'withdrawn')),
  wording_version text not null,
  wording_sha256 text not null check (wording_sha256 ~ '^[0-9a-f]{64}$'),
  recorded_at timestamptz not null default now()
);

create index if not exists ohip_waitlist_consent_registration_idx
  on public.ohip_waitlist_consent_events (registration_id);

alter table public.ohip_waitlist_registrations enable row level security;
alter table public.ohip_waitlist_consent_events enable row level security;
revoke all on table public.ohip_waitlist_registrations from public, anon, authenticated, service_role;
revoke all on table public.ohip_waitlist_consent_events from public, anon, authenticated, service_role;

create or replace function public.ohip_waitlist_register(
  p_id uuid,
  p_submission_id uuid,
  p_full_name_enc text,
  p_email_enc text,
  p_phone_enc text,
  p_email_index text,
  p_contact_method text,
  p_referral_status text,
  p_private_options_contact boolean,
  p_withdrawal_token_hash text,
  p_consent_events jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  event jsonb;
begin
  if exists (select 1 from public.ohip_waitlist_registrations where submission_id = p_submission_id) then
    return jsonb_build_object('status', 'replay');
  end if;

  insert into public.ohip_waitlist_registrations (
    id, submission_id, full_name_enc, email_enc, phone_enc, email_index,
    contact_method, referral_status, private_options_contact, withdrawal_token_hash
  ) values (
    p_id, p_submission_id, p_full_name_enc, p_email_enc, p_phone_enc, p_email_index,
    p_contact_method, p_referral_status, p_private_options_contact, p_withdrawal_token_hash
  );

  for event in select * from jsonb_array_elements(p_consent_events) loop
    insert into public.ohip_waitlist_consent_events (registration_id, consent_key, decision, wording_version, wording_sha256)
    values (p_id, event->>'consent_key', event->>'decision', event->>'wording_version', event->>'wording_sha256');
  end loop;

  return jsonb_build_object('status', 'created');
end;
$$;

create or replace function public.ohip_waitlist_withdraw(
  p_withdrawal_token_hash text,
  p_scope text,
  p_consent_events jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target uuid;
  event jsonb;
begin
  if p_scope not in ('private_options_contact', 'all') then
    raise exception 'invalid scope';
  end if;

  select id into target
  from public.ohip_waitlist_registrations
  where withdrawal_token_hash = p_withdrawal_token_hash and status = 'active'
  for update;

  if target is null then
    return jsonb_build_object('status', 'not_found');
  end if;

  update public.ohip_waitlist_registrations
  set private_options_contact = false
  where id = target;

  if p_scope = 'all' then
    -- Full withdrawal removes every identifier immediately. The consent
    -- ledger keeps only non-identifying proof of what was agreed and when.
    update public.ohip_waitlist_registrations
    set status = 'withdrawn', withdrawn_at = now(),
        full_name_enc = null, email_enc = null, phone_enc = null, email_index = null
    where id = target;
  end if;

  for event in select * from jsonb_array_elements(p_consent_events) loop
    insert into public.ohip_waitlist_consent_events (registration_id, consent_key, decision, wording_version, wording_sha256)
    values (target, event->>'consent_key', event->>'decision', event->>'wording_version', event->>'wording_sha256');
  end loop;

  return jsonb_build_object('status', 'withdrawn');
end;
$$;

create or replace function public.ohip_waitlist_admin_list()
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(row_to_json(r) order by r.created_at), '[]'::jsonb)
  from (
    select id, submission_id, created_at, status, full_name_enc, email_enc, phone_enc,
           email_index, contact_method, referral_status, private_options_contact,
           withdrawal_token_hash, withdrawn_at,
           '[]'::jsonb as consent_events
    from public.ohip_waitlist_registrations
  ) r;
$$;

revoke all on function public.ohip_waitlist_register(uuid, uuid, text, text, text, text, text, text, boolean, text, jsonb) from public, anon, authenticated;
revoke all on function public.ohip_waitlist_withdraw(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.ohip_waitlist_admin_list() from public, anon, authenticated;
grant execute on function public.ohip_waitlist_register(uuid, uuid, text, text, text, text, text, text, boolean, text, jsonb) to service_role;
grant execute on function public.ohip_waitlist_withdraw(text, text, jsonb) to service_role;
grant execute on function public.ohip_waitlist_admin_list() to service_role;
