begin;
create schema if not exists clinic_intake;
revoke all on schema clinic_intake from public, anon, authenticated, service_role;

create table clinic_intake.ohip_waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  method text not null check (method in ('email','phone')),
  contact text not null check (length(contact) between 1 and 254),
  location text not null check (location in ('Ontario','Elsewhere in Canada','Outside Canada')),
  health_card text not null check (health_card in ('Yes','No','Unsure')),
  has_provider text not null check (has_provider in ('Yes','No','Unsure')),
  consent_version text not null,
  consent_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','contacted','handed_off')),
  updated_at timestamptz not null default now()
);
create unique index ohip_waitlist_identity on clinic_intake.ohip_waitlist(method,contact,lower(name));
create table clinic_intake.ohip_throttle (
  bucket text primary key, started_at timestamptz not null, attempts integer not null
);
create table clinic_intake.ohip_audit (
  entry_id uuid not null, action text not null, staff text not null, occurred_at timestamptz not null default now()
);
create table clinic_intake.ohip_notifications (
  id bigint generated always as identity primary key, created_at timestamptz not null default now(), acknowledged_at timestamptz
);
alter table clinic_intake.ohip_waitlist enable row level security;
alter table clinic_intake.ohip_throttle enable row level security;
alter table clinic_intake.ohip_audit enable row level security;
alter table clinic_intake.ohip_notifications enable row level security;
create role valisen_waitlist_coordinator nologin;
grant usage on schema clinic_intake to valisen_waitlist_coordinator;
grant select, delete, update(status) on clinic_intake.ohip_waitlist to valisen_waitlist_coordinator;
grant select, update(acknowledged_at) on clinic_intake.ohip_notifications to valisen_waitlist_coordinator;
create policy staff_queue on clinic_intake.ohip_waitlist for all to valisen_waitlist_coordinator using (true) with check (true);
create policy staff_notifications on clinic_intake.ohip_notifications for all to valisen_waitlist_coordinator using (true) with check (true);

create function clinic_intake.record_waitlist_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into clinic_intake.ohip_audit(entry_id,action,staff) values(old.id,
    case when TG_OP = 'DELETE' then 'removed' else new.status end, session_user);
  if TG_OP = 'DELETE' then return old; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger waitlist_change before update or delete on clinic_intake.ohip_waitlist
for each row execute function clinic_intake.record_waitlist_change();

create function public.submit_ohip_waitlist(p_entry jsonb, p_version text, p_bucket text)
returns text language plpgsql security definer set search_path = '' as $$
declare attempts_now integer; inserted integer;
begin
  if p_bucket is null or p_bucket !~ '^[0-9a-f]{64}$' or p_version is distinct from '2026-12-04' then raise exception 'Invalid submission'; end if;
  delete from clinic_intake.ohip_throttle where started_at < now() - interval '1 hour';
  insert into clinic_intake.ohip_throttle values (p_bucket,now(),1)
  on conflict (bucket) do update set attempts = clinic_intake.ohip_throttle.attempts + 1
  returning attempts into attempts_now;
  if attempts_now > 12 then return 'limited'; end if;
  insert into clinic_intake.ohip_waitlist(name,method,contact,location,health_card,has_provider,consent_version)
  values (p_entry->>'name',p_entry->>'method',p_entry->>'contact',p_entry->>'location',p_entry->>'healthCard',p_entry->>'provider',p_version)
  on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 1 then
    insert into clinic_intake.ohip_notifications default values;
    perform pg_notify('valisen_waitlist_intake','New request for coordinator review');
  end if;
  return 'received';
end $$;
revoke all on function public.submit_ohip_waitlist(jsonb,text,text) from public,anon,authenticated;
grant execute on function public.submit_ohip_waitlist(jsonb,text,text) to service_role;
revoke all on function clinic_intake.record_waitlist_change() from public,anon,authenticated,service_role;
commit;
