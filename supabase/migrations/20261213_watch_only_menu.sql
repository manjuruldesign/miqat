-- MIQAT is a watch brand from Dec 2026: the store menu shows two categories only.
-- Data only, nothing is deleted. Panjabi and attar are hidden from the menu (header, mobile menu, footer,
-- homepage tiles, search shortcuts) and their products are archived, so they leave search, listings and
-- product pages. Undo from Admin: Products -> Store menu, and set each product back to active.

update public.categories
set show_in_menu = false, show_dropdown = false, updated_at = now()
where slug in ('panjabi', 'attar');

update public.categories
set name = 'Signature collection',
    menu_label = 'Signature collection',
    description = 'হাতে বাছাই করা কয়েকটি মডেল, প্রতিদিন আর বিশেষ দিনের জন্য।',
    show_in_menu = true,
    sort_order = 0,
    updated_at = now()
where slug = 'watches';

update public.categories
set name = 'Couple gift box',
    menu_label = 'Couple gift box',
    description = 'দুজনের জন্য মানানসই জোড়া, গিফট বক্সে যত্নে প্যাক করা।',
    show_in_menu = true,
    sort_order = 1,
    updated_at = now()
where slug = 'gift-box';

update public.categories set sort_order = 2, updated_at = now() where slug = 'panjabi';
update public.categories set sort_order = 3, updated_at = now() where slug = 'attar';

-- Panjabi and attar products: archived, not deleted (orders and history keep pointing at them).
update public.products
set status = 'archived', updated_at = now()
where status = 'active'
  and category_id in (select id from public.categories where slug in ('panjabi', 'attar'));
