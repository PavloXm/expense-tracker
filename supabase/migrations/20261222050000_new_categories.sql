-- Нові спільні категорії. Однакові назви в межах одного типу заборонено.
create unique index categories_shared_name_idx
  on public.categories (kind, lower(name)) where user_id is null;

create policy "create shared categories" on public.categories
  for insert to anon, authenticated
  with check (user_id is null);

grant insert (name, kind, user_id) on public.categories to anon, authenticated;
