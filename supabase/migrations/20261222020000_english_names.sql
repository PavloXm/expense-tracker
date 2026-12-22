-- Англійські назви спільних категорій.
update public.categories c set name = t.en
from (values
  ('Зарплата', 'Salary'),
  ('Інші доходи', 'Other income'),
  ('Продукти', 'Groceries'),
  ('Транспорт', 'Transport'),
  ('Житло', 'Housing'),
  ('Здоров''я', 'Health'),
  ('Розваги', 'Entertainment'),
  ('Інші витрати', 'Other expenses')
) as t (uk, en)
where c.user_id is null and c.name = t.uk;

-- Нотатки тестових операцій із test-data.sql. Власні нотатки не змінюються.
update public.transactions x set note = t.en
from (values
  ('[тест] Супермаркет', '[test] Supermarket'),
  ('[тест] Проїзд і пальне', '[test] Fares and fuel'),
  ('[тест] Кафе та кіно', '[test] Cafes and cinema'),
  ('[тест] Аптека', '[test] Pharmacy'),
  ('[тест] Покупки', '[test] Shopping'),
  ('[тест] Оренда', '[test] Rent'),
  ('[тест] Комунальні', '[test] Utilities'),
  ('[тест] Зарплата', '[test] Salary'),
  ('[тест] Підробіток', '[test] Side job')
) as t (uk, en)
where x.note = t.uk;
