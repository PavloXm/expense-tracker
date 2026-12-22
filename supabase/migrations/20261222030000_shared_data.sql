-- Сайт працює без входу: дані спільні, їх бачить і змінює кожен відвідувач.
do $$
begin
  if (select count(distinct user_id) from public.transactions) > 1 then
    raise exception 'Операції належать кільком користувачам, їхні дані стали б спільними.';
  end if;
end $$;

drop policy "read own and default categories" on public.categories;
drop policy "create own categories" on public.categories;
drop policy "read own transactions" on public.transactions;
drop policy "create own transactions" on public.transactions;
drop policy "delete own transactions" on public.transactions;
drop policy "manage own month pages" on public.month_pages;

-- Записи більше не прив'язані до користувача, тож не зникнуть разом із ним.
alter table public.transactions drop column user_id;
create index transactions_date_idx on public.transactions (occurred_on desc);

delete from public.month_pages a using public.month_pages b
where a.month = b.month and a.user_id > b.user_id;
alter table public.month_pages drop column user_id;
alter table public.month_pages add primary key (month);

create policy "read default categories" on public.categories
  for select to anon, authenticated using (user_id is null);
create policy "read transactions" on public.transactions
  for select to anon, authenticated using (true);
create policy "delete transactions" on public.transactions
  for delete to anon, authenticated using (true);
create policy "manage month pages" on public.month_pages
  for all to anon, authenticated using (true) with check (true);

-- Тип категорії має збігатися з типом операції.
create policy "create transactions" on public.transactions
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.categories c
      where c.id = transactions.category_id and c.kind = transactions.kind
    )
  );

revoke insert on public.categories from authenticated;
grant select on public.categories, public.transaction_summary, public.month_list,
  public.monthly_category_totals, public.daily_expense_totals to anon;
grant select, insert, delete on public.transactions to anon;
grant select, insert, delete on public.month_pages to anon;
