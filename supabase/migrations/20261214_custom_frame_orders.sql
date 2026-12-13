-- Custom name frames: the customer picks a design, lists the names, and orders.
-- Each design is an ordinary product in the "custom-frames" category (photos and price
-- are managed in Admin -> Products). The names list for an order is kept in
-- order_frame_details, so the owner can see and copy it from the order page.

-- 1. Category for the designs. Hidden from the header menu: the page is linked from the
--    gift box dropdown instead.
insert into public.categories (name, slug, menu_label, description, show_in_menu, show_dropdown, sort_order)
select 'নামসহ হাদিয়া ফ্রেম', 'custom-frames', 'নামসহ হাদিয়া ফ্রেম',
       'ডিজাইন বেছে নিন, নামগুলো লিখে দিন। প্রিন্টের আগে আমরা WhatsApp-এ প্রিভিউ পাঠাই।',
       false, false, 20
where not exists (select 1 from public.categories where slug = 'custom-frames');

-- 2. Names and print details per order.
create table if not exists public.order_frame_details (
  order_id uuid primary key references public.orders(id) on delete cascade,
  design_slug text not null,
  names text[] not null check (cardinality(names) between 1 and 300),
  institution text check (length(institution) <= 150),
  year_label text check (length(year_label) <= 40),
  instructions text check (length(instructions) <= 500),
  created_at timestamptz not null default now()
);

alter table public.order_frame_details enable row level security;

drop policy if exists "Staff read frame details" on public.order_frame_details;
create policy "Staff read frame details" on public.order_frame_details
  for select to authenticated using (public.is_staff());

drop policy if exists "Staff update frame details" on public.order_frame_details;
create policy "Staff update frame details" on public.order_frame_details
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Staff delete frame details" on public.order_frame_details;
create policy "Staff delete frame details" on public.order_frame_details
  for delete to authenticated using (public.is_staff());

-- 3. Storefront entry point. Validates the design and names, then places the order
--    through place_order_v2 (same customer, delivery and payment rules as checkout)
--    and stores the names. Quantity = number of names.
create or replace function public.place_frame_order(
  p_design text,
  p_names jsonb,
  p_institution text,
  p_year text,
  p_instructions text,
  p_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_zone text,
  p_payment text
)
 returns table(order_id uuid, order_no bigint, subtotal numeric, shipping_fee numeric, discount numeric, total numeric)
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_names text[];
  v_count int;
  v_items jsonb := '[]'::jsonb;
  v_left int;
  v_row record;
begin
  if not exists (
    select 1 from products pr join categories c on c.id = pr.category_id
    where pr.slug = p_design and pr.status = 'active' and c.slug = 'custom-frames'
  ) then
    raise exception 'That design is no longer available';
  end if;

  if p_names is null or jsonb_typeof(p_names) <> 'array' then
    raise exception 'Add at least one name';
  end if;
  select coalesce(array_agg(trim(n)), '{}') into v_names
  from jsonb_array_elements_text(p_names) n
  where trim(n) <> '';
  v_count := cardinality(v_names);
  if v_count = 0 then
    raise exception 'Add at least one name';
  end if;
  if v_count > 300 then
    raise exception 'Too many names in one order';
  end if;
  if exists (select 1 from unnest(v_names) n where length(n) > 80) then
    raise exception 'A name is too long';
  end if;
  if length(coalesce(p_institution, '')) > 150 or length(coalesce(p_year, '')) > 40
     or length(coalesce(p_instructions, '')) > 500 then
    raise exception 'Some details are too long';
  end if;

  -- place_order_v2 caps one line at 20, so larger groups go in as several lines.
  v_left := v_count;
  while v_left > 0 loop
    v_items := v_items || jsonb_build_array(jsonb_build_object('slug', p_design, 'qty', least(20, v_left)));
    v_left := v_left - 20;
  end loop;

  select * into v_row from place_order_v2(
    v_items, p_name, p_phone, p_email, p_address, p_zone, p_payment,
    'Custom frame order: ' || v_count || ' name' || case when v_count = 1 then '' else 's' end
      || '. Full list under Frame details.'
  );

  insert into order_frame_details (order_id, design_slug, names, institution, year_label, instructions)
  values (
    v_row.order_id, p_design, v_names,
    nullif(trim(coalesce(p_institution, '')), ''),
    nullif(trim(coalesce(p_year, '')), ''),
    nullif(trim(coalesce(p_instructions, '')), '')
  );

  return query select v_row.order_id, v_row.order_no, v_row.subtotal, v_row.shipping_fee, v_row.discount, v_row.total;
end;
$function$;

revoke all on function public.place_frame_order(text, jsonb, text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.place_frame_order(text, jsonb, text, text, text, text, text, text, text, text, text) to anon, authenticated;
