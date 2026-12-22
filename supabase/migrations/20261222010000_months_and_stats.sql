-- Сторінки місяців, які користувач додав вручну (зокрема ще порожні).
create table public.month_pages (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  created_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.month_pages enable row level security;

create policy "manage own month pages" on public.month_pages
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Усі view мають security_invoker, тому RLS діє і в них.
create view public.month_list with (security_invoker = true) as
select month, bool_or(pinned) as pinned, bool_or(has_data) as has_data
from (
  select month, true as pinned, false as has_data from public.month_pages
  union all
  select distinct to_char(occurred_on, 'YYYY-MM'), false, true from public.transactions
) as months
group by month;

create view public.monthly_category_totals with (security_invoker = true) as
select to_char(occurred_on, 'YYYY-MM') as month, kind, category_id, sum(amount) as total
from public.transactions
group by 1, 2, 3;

create view public.daily_expense_totals with (security_invoker = true) as
select occurred_on as day, sum(amount) as total
from public.transactions
where kind = 'expense'
group by 1;

revoke all on public.month_pages, public.month_list, public.monthly_category_totals,
  public.daily_expense_totals from anon, authenticated;
grant select, insert, update, delete on public.month_pages to authenticated;
grant select on public.month_list, public.monthly_category_totals, public.daily_expense_totals
  to authenticated;
