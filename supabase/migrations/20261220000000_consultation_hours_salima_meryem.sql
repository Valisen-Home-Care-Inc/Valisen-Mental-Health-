-- Consultation hours supplied by the clinic on December 20, 2026 (Toronto time):
--   Salima Chehardine: Monday and Friday, 9:00 to 11:00 AM.
--   Meryem Ibrahim:    Sunday and Tuesday, 9:00 AM to 5:00 PM.
--
-- RUN THIS BEFORE deploying the matching website code. The booking functions
-- reject any pool that names a therapist without shifts in this table, so the
-- website calendar would show "temporarily unavailable" for everyone if the
-- code went live first. Safe to run more than once; existing bookings stay.
begin;

insert into public.consultation_weekly_shifts (therapist_id, weekday, start_minute, end_minute) values
  ('salima-chehardine', 1, 540, 660),
  ('salima-chehardine', 5, 540, 660),
  ('meryem-ibrahim', 0, 540, 1020),
  ('meryem-ibrahim', 2, 540, 1020)
on conflict (therapist_id, weekday, start_minute) do update set end_minute = excluded.end_minute;

-- The QR check-in keeps its own list of therapist names. Add Salima so a
-- visitor who picks her there can send the request.
do $$
declare
  v_definition text := pg_get_functiondef(
    'public.save_checkpoint_call_request(text,uuid,uuid,text,text,text,text,text,text,text)'::regprocedure);
begin
  if position('salima-chehardine' in v_definition) = 0 then
    if position('''dayong-quan'')' in v_definition) = 0 then
      raise exception 'save_checkpoint_call_request has changed; add salima-chehardine to its therapist list by hand.';
    end if;
    execute replace(v_definition, '''dayong-quan'')', '''dayong-quan'',''salima-chehardine'')');
  end if;
end;
$$;

commit;
