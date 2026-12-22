-- Видалення спільних категорій. Ліміт категорії зникає разом із нею.
create policy "delete shared categories" on public.categories
  for delete to anon, authenticated using (user_id is null);

grant delete on public.categories to anon, authenticated;

-- Переносить операції в іншу категорію й видаляє стару: або все разом, або нічого.
-- Повертає false, якщо такої категорії немає.
create function public.delete_category(p_id uuid, p_move_to uuid default null)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_move_to is not null then
    update public.transactions set category_id = p_move_to where category_id = p_id;
  end if;
  delete from public.categories where id = p_id;
  return found;
end;
$$;

revoke all on function public.delete_category(uuid, uuid) from public;
grant execute on function public.delete_category(uuid, uuid) to anon, authenticated;
