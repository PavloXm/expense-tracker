-- Тестові операції за поточний і п'ять попередніх місяців. Виконувати в SQL Editor.
-- Повторний запуск замінює попередні тестові дані, власні записи не змінює.
-- Видалити тестові дані: delete from public.transactions where note like '[test]%';
do $$
begin
  delete from public.transactions where note like '[test]%';
  perform setseed(0.42);

  -- materialized: випадкове число потрібне окреме для кожного дня й категорії.
  with daily as materialized (
    select d::date as day, r.*, random() as roll
    from generate_series(
      date_trunc('month', current_date) - interval '5 months', current_date, interval '1 day'
    ) as d
    cross join (values
      (0.60, 'Groceries', 'Supermarket', 12, 55),
      (0.35, 'Transport', 'Fares and fuel', 4, 40),
      (0.18, 'Entertainment', 'Cafes and cinema', 15, 90),
      (0.08, 'Health', 'Pharmacy', 10, 80),
      (0.10, 'Other expenses', 'Shopping', 20, 180)
    ) as r (chance, category, note, base, spread)
  )
  insert into public.transactions (category_id, kind, amount, note, occurred_on)
  select c.id, c.kind, round(t.amount::numeric, 2), '[test] ' || t.note, t.day
  from (
    -- Регулярні операції раз на місяць.
    select m::date + r.day_offset as day, r.category, r.note, r.base + random() * r.spread as amount
    from generate_series(
      date_trunc('month', current_date) - interval '5 months',
      date_trunc('month', current_date),
      interval '1 month'
    ) as m
    cross join (values
      (0, 'Housing', 'Rent', 620, 0),
      (9, 'Housing', 'Utilities', 60, 60),
      (4, 'Salary', 'Salary', 2300, 0),
      (17, 'Other income', 'Side job', 100, 350)
    ) as r (day_offset, category, note, base, spread)

    union all

    -- Щоденні витрати: кожна категорія трапляється зі своєю ймовірністю.
    select daily.day, daily.category, daily.note, daily.base + random() * daily.spread
    from daily
    where daily.roll < daily.chance
  ) as t
  join public.categories c on c.name = t.category and c.user_id is null
  where t.day <= current_date;
end $$;
