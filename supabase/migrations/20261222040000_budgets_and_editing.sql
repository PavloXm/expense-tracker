-- Місячний ліміт витрат для категорії. Один і той самий для всіх місяців.
create table public.budgets (
  category_id uuid primary key references public.categories (id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0)
);

alter table public.budgets enable row level security;

create policy "read budgets" on public.budgets
  for select to anon, authenticated using (true);
create policy "delete budgets" on public.budgets
  for delete to anon, authenticated using (true);
create policy "create budgets" on public.budgets
  for insert to anon, authenticated
  with check (
    exists (select 1 from public.categories c where c.id = category_id and c.kind = 'expense')
  );
create policy "update budgets" on public.budgets
  for update to anon, authenticated using (true)
  with check (
    exists (select 1 from public.categories c where c.id = category_id and c.kind = 'expense')
  );

-- Редагування операцій. Тип категорії має збігатися з типом операції.
create policy "update transactions" on public.transactions
  for update to anon, authenticated using (true)
  with check (
    exists (
      select 1 from public.categories c
      where c.id = transactions.category_id and c.kind = transactions.kind
    )
  );

revoke all on public.budgets from anon, authenticated;
grant select, insert, update, delete on public.budgets to anon, authenticated;
grant update on public.transactions to anon, authenticated;
