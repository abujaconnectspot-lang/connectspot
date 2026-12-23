-- Add amount column for the amount in the selected payment currency.
alter table public.payments
  add column if not exists amount numeric;

comment on column public.payments.amount is 'Payment amount in the selected currency (not kobo).';