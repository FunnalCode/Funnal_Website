-- Codes by text for mobiles in any country, not just the UK
alter table public.cp_phones drop constraint cp_phones_phone_check, add constraint cp_phones_phone_check check (phone ~ '^\+[1-9]\d{7,14}$'),
  drop constraint cp_phones_pending_check, add constraint cp_phones_pending_check check (pending ~ '^\+[1-9]\d{7,14}$');
