-- Optional shop contact details displayed on the public QR preview and printable poster.
alter table public.shops
  add column if not exists contact_phone text,
  add column if not exists address text;

alter table public.shops
  drop constraint if exists shops_contact_phone_length_check,
  add constraint shops_contact_phone_length_check check (contact_phone is null or char_length(contact_phone) <= 24),
  drop constraint if exists shops_address_length_check,
  add constraint shops_address_length_check check (address is null or char_length(address) <= 180);

grant update (contact_phone, address) on public.shops to authenticated;
