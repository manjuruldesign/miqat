-- MIQAT is a watch brand from Dec 2026: the store menu shows two categories only.
-- Data only. Panjabi and attar are hidden from the menu (header, mobile menu, footer, homepage tiles,
-- search shortcuts); their categories and products stay in the database untouched.
-- Same effect as Admin -> Products -> Store menu, so it can be undone there.

update public.categories
set show_in_menu = false, show_dropdown = false, updated_at = now()
where slug in ('panjabi', 'attar');

update public.categories
set name = 'সিগনেচার কালেকশন',
    menu_label = 'সিগনেচার কালেকশন',
    description = 'হাতে বাছাই করা কয়েকটি মডেল, প্রতিদিন আর বিশেষ দিনের জন্য।',
    show_in_menu = true,
    sort_order = 0,
    updated_at = now()
where slug = 'watches';

update public.categories
set name = 'কাপল গিফট বক্স',
    menu_label = 'কাপল গিফট বক্স',
    description = 'দুজনের জন্য মানানসই জোড়া, গিফট বক্সে যত্নে প্যাক করা।',
    show_in_menu = true,
    sort_order = 1,
    updated_at = now()
where slug = 'gift-box';

update public.categories set sort_order = 2, updated_at = now() where slug = 'panjabi';
update public.categories set sort_order = 3, updated_at = now() where slug = 'attar';
