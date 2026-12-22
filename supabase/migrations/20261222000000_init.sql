create type public.transaction_kind as enum ('income', 'expense');

-- user_id = null означає спільну категорію за замовчуванням, доступну всім.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  kind public.transaction_kind not null,
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  kind public.transaction_kind not null,
  amount numeric(12, 2) not null check (amount > 0),
  note text check (char_length(note) <= 200),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index categories_user_id_idx on public.categories (user_id);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index transactions_category_id_idx on public.transactions (category_id);

alter table public.categories enable row level security;
alter table public.transactions enable row level security;

create policy "read own and default categories" on public.categories
  for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));

create policy "create own categories" on public.categories
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "read own transactions" on public.transactions
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Категорія має бути доступна користувачу й мати той самий тип, що й операція.
create policy "create own transactions" on public.transactions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.categories c
      where c.id = transactions.category_id and c.kind = transactions.kind
    )
  );

create policy "delete own transactions" on public.transactions
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- security_invoker: підсумок рахується з урахуванням RLS поточного користувача.
create view public.transaction_summary with (security_invoker = true) as
select
  coalesce(sum(amount) filter (where kind = 'income'), 0) as income,
  coalesce(sum(amount) filter (where kind = 'expense'), 0) as expense,
  coalesce(sum(case when kind = 'income' then amount else -amount end), 0) as balance
from public.transactions;

revoke all on public.categories, public.transactions, public.transaction_summary from anon, authenticated;
grant select, insert on public.categories to authenticated;
grant select, insert, delete on public.transactions to authenticated;
grant select on public.transaction_summary to authenticated;

insert into public.categories (user_id, name, kind) values
  (null, 'Зарплата', 'income'),
  (null, 'Інші доходи', 'income'),
  (null, 'Продукти', 'expense'),
  (null, 'Транспорт', 'expense'),
  (null, 'Житло', 'expense'),
  (null, 'Здоров''я', 'expense'),
  (null, 'Розваги', 'expense'),
  (null, 'Інші витрати', 'expense');
