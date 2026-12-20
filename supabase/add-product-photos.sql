-- The catalog cover remains in image_url. Keep additional photos in display order.
alter table public.products
  add column if not exists extra_image_urls text[] not null default '{}';
