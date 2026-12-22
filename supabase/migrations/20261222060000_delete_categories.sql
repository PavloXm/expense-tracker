-- Видалена категорія лише ховається: старі операції зберігають її назву й суми.
alter table public.categories add column is_archived boolean not null default false;

create policy "archive shared categories" on public.categories
  for update to anon, authenticated
  using (user_id is null) with check (user_id is null);

grant update (is_archived) on public.categories to anon, authenticated;
