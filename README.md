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
    _app/         глобальні стилі
    _pages/       dashboard
    widgets/      header, month-tabs, summary-cards, spending-calendar, expense-charts, category-comparison
    features/     add-transaction, delete-transaction, add-month, remove-month
    entities/     transaction, category, month, statistics
    shared/       api, config, lib, ui
```

Шар імпортує лише з шарів, розташованих нижче. Шари `app` і `pages` мають префікс `_`, щоб не конфліктувати з папками Next.js.

## API

| Метод | Шлях | Опис |
| --- | --- | --- |
| GET | `/health` | Перевірка роботи сервера |
| GET | `/api/categories` | Категорії |
| GET | `/api/transactions?month=2026-12&limit=50&offset=0` | Операції, `month` необов'язковий |
| GET | `/api/transactions/summary` | Баланс, доходи, витрати |
| POST | `/api/transactions` | Створити операцію |
| DELETE | `/api/transactions/:id` | Видалити операцію |
| GET | `/api/months` | Сторінки місяців |
| POST | `/api/months` | Додати сторінку місяця |
| DELETE | `/api/months/:month` | Прибрати сторінку, операції залишаються |
| GET | `/api/stats/monthly?to=2026-12&months=6` | Суми за категоріями й місяцями |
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
