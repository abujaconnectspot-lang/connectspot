-- Enable the cheaper multi-month option and keep pricing copy consistent.
-- Legal pages remain templates for lawyer review.

update public.app_settings
set value = jsonb_set(
  coalesce(value, '{}'::jsonb),
  '{multiMonthPlans}',
  'true'::jsonb
)
where key = 'feature_flags';

update public.plans
set active = true
where code = 'premium_quarterly';

update public.plans
set active = false
where code = 'premium_semiannual';
