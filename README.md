# expense-tracker

Фінансовий трекер: облік доходів і витрат за категоріями.

- `client/`: Next.js, React, Tailwind CSS, структура за Feature-Sliced Design
- `server/`: Express API на TypeScript
- `supabase/`: SQL-міграції для Postgres

Входу немає: дані спільні, їх бачить, додає й видаляє кожен, хто знає адресу сайту.

## Локальний запуск

Потрібен Node.js 22 або новіший.

1. Створіть проєкт у [Supabase](https://supabase.com).
2. Відкрийте SQL Editor і виконайте по черзі всі файли з `supabase/migrations/`. Для прикладу даних виконайте `supabase/test-data.sql`.
3. Створіть файли змінних і впишіть у `server/.env` URL проєкту та publishable key:

   ```sh
   cp server/.env.example server/.env
   cp client/.env.example client/.env.local
   ```

4. Запустіть сервер і клієнт у двох терміналах:

   ```sh
   cd server && npm install && npm run dev   # http://localhost:4000
   cd client && npm install && npm run dev   # http://localhost:3000
   ```

## Структура клієнта

```
client/
  app/            маршрути Next.js, лише реекспорт сторінок
  src/
    _app/         глобальні стилі, спільна обгортка сторінок
    _pages/       overview, transactions, analytics, settings
    widgets/      header, summary-cards, spending-calendar, budget-overview, expense-charts
    features/     transaction-form, delete-transaction, edit-budgets, create-category, delete-category, switch-currency
    entities/     transaction, category, budget, statistics
    shared/       api, config, currency, lib, ui
```

Шар імпортує лише з шарів, розташованих нижче. Шари `app` і `pages` мають префікс `_`, щоб не конфліктувати з папками Next.js.

## API

| Метод | Шлях | Опис |
| --- | --- | --- |
| GET | `/health` | Перевірка роботи сервера |
| GET | `/api/categories` | Категорії, разом із видаленими (`is_archived`) |
| POST | `/api/categories` | Створити категорію або повернути видалену |
| DELETE | `/api/categories/:id` | Видалити категорію. Старі операції її зберігають |
| GET | `/api/transactions?month=2026-12&limit=50&offset=0` | Операції. Необов'язкові фільтри: `month`, `search` (у нотатках), `category_id` |
| GET | `/api/transactions/summary` | Баланс, доходи, витрати |
| GET | `/api/transactions/extremes?month=2026-12` | Найбільші й найменші операції. Без `month` за весь час |
| POST | `/api/transactions` | Створити операцію |
| PUT | `/api/transactions/:id` | Змінити операцію |
| DELETE | `/api/transactions/:id` | Видалити операцію |
| GET | `/api/budgets` | Місячні ліміти за категоріями |
| PUT | `/api/budgets/:categoryId` | Встановити ліміт |
| DELETE | `/api/budgets/:categoryId` | Прибрати ліміт |
| GET | `/api/rates` | Курс євро до гривні й долара за НБУ |
| GET | `/api/stats/monthly?to=2026-12&months=6` | Суми за категоріями й місяцями |
| GET | `/api/stats/totals?from=2026-12-01&to=2026-12-15` | Суми за категоріями за проміжок. Без дат за весь час |
| GET | `/api/stats/daily?month=2026-12` | Витрати за днями |

## Деплой на Vercel

Створіть два проєкти з одного репозиторію:

| Проєкт | Root Directory | Змінні |
| --- | --- | --- |
| API | `server` | `CLIENT_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |
| Клієнт | `client` | `NEXT_PUBLIC_API_URL` |

1. Задеплойте API. Поки адреса клієнта невідома, вкажіть у `CLIENT_URL` значення `http://localhost:3000`.
2. Задеплойте клієнт, вказавши адресу API в `NEXT_PUBLIC_API_URL`.
3. Замініть `CLIENT_URL` на адресу клієнта й передеплойте API.
