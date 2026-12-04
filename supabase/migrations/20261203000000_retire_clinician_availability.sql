-- Remove future capacity only. Preserve previous bookings and clinical records.
delete from public.consultation_weekly_shifts where therapist_id = 'wilfred-bengnwi';
