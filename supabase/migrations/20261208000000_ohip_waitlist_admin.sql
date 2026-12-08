-- OHIP waitlist: staff workflow stage, test labelling and admin actions.
-- Apply by hand in Supabase after 20261205000000_ohip_waitlist.sql. Safe to re-run.

alter table public.ohip_waitlist_registrations
  add column if not exists stage text not null default 'new',
  add column if not exists is_test boolean not null default false,
  add column if not exists updated_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'ohip_waitlist_stage_check'
  ) then
    alter table public.ohip_waitlist_registrations
      add constraint ohip_waitlist_stage_check
      check (stage in ('new', 'contacted', 'referral_received', 'booked', 'closed'));
  end if;
end $$;

-- Staff list now includes stage and test flag.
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
           withdrawal_token_hash, withdrawn_at, stage, is_test, updated_at,
           '[]'::jsonb as consent_events
    from public.ohip_waitlist_registrations
  ) r;
$$;

-- Change stage and/or test flag. Null arguments leave a value unchanged.
create or replace function public.ohip_waitlist_admin_update(
  p_id uuid,
  p_stage text,
  p_is_test boolean
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_stage is not null and p_stage not in ('new', 'contacted', 'referral_received', 'booked', 'closed') then
    raise exception 'invalid stage';
  end if;
  update public.ohip_waitlist_registrations
  set stage = coalesce(p_stage, stage),
      is_test = coalesce(p_is_test, is_test),
      updated_at = now()
  where id = p_id;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  return jsonb_build_object('status', 'updated');
end;
$$;

-- Staff removal (e.g. the person asked by phone): same effect as the
-- registrant's own "leave the waitlist", identifiers deleted, consent logged.
create or replace function public.ohip_waitlist_admin_remove(
  p_id uuid,
  p_consent_events jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  event jsonb;
begin
  update public.ohip_waitlist_registrations
  set status = 'withdrawn', withdrawn_at = now(), updated_at = now(),
      private_options_contact = false,
      full_name_enc = null, email_enc = null, phone_enc = null, email_index = null
  where id = p_id and status = 'active';
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  for event in select * from jsonb_array_elements(p_consent_events) loop
    insert into public.ohip_waitlist_consent_events (registration_id, consent_key, decision, wording_version, wording_sha256)
    values (p_id, event->>'consent_key', event->>'decision', event->>'wording_version', event->>'wording_sha256');
  end loop;
  return jsonb_build_object('status', 'removed');
end;
$$;

-- Permanently delete an entry, only if it is labelled as a test.
create or replace function public.ohip_waitlist_admin_delete_test(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (select 1 from public.ohip_waitlist_registrations where id = p_id and is_test) then
    return jsonb_build_object('status', 'not_found');
  end if;
  delete from public.ohip_waitlist_consent_events where registration_id = p_id;
  delete from public.ohip_waitlist_registrations where id = p_id and is_test;
  return jsonb_build_object('status', 'deleted');
end;
$$;

revoke all on function public.ohip_waitlist_admin_list() from public, anon, authenticated;
revoke all on function public.ohip_waitlist_admin_update(uuid, text, boolean) from public, anon, authenticated;
revoke all on function public.ohip_waitlist_admin_remove(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.ohip_waitlist_admin_delete_test(uuid) from public, anon, authenticated;
grant execute on function public.ohip_waitlist_admin_list() to service_role;
grant execute on function public.ohip_waitlist_admin_update(uuid, text, boolean) to service_role;
grant execute on function public.ohip_waitlist_admin_remove(uuid, jsonb) to service_role;
grant execute on function public.ohip_waitlist_admin_delete_test(uuid) to service_role;
