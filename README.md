# expense-tracker

Фінансовий трекер: облік доходів і витрат за категоріями.

- `client/`: Next.js, React, Tailwind CSS, структура за Feature-Sliced Design
- `server/`: Express API на TypeScript
- `supabase/`: SQL-міграції для Postgres

Браузер входить через Supabase Auth і передає токен в API. Сервер перевіряє токен і звертається до бази від імені користувача, тому Row Level Security віддає лише його дані.

## Локальний запуск

Потрібен Node.js 22 або новіший.

1. Створіть проєкт у [Supabase](https://supabase.com).
2. Відкрийте SQL Editor і виконайте вміст `supabase/migrations/20261222000000_init.sql`.
3. В Authentication → URL Configuration вкажіть Site URL `http://localhost:3000` і додайте Redirect URL `http://localhost:3000/auth/callback`.
4. Створіть файли змінних і впишіть URL проєкту та publishable key:

   ```sh
   cp server/.env.example server/.env
   cp client/.env.example client/.env.local
   ```

5. Запустіть сервер і клієнт у двох терміналах:

   ```sh
   cd server && npm install && npm run dev   # http://localhost:4000
   cd client && npm install && npm run dev   # http://localhost:3000
   ```

## Структура клієнта

```
client/
  app/            маршрути Next.js, лише реекспорт сторінок
  proxy.ts        оновлення сесії та захист сторінок
  src/
    _app/         глобальні стилі
    _pages/       dashboard, login
    widgets/      header, summary-cards
    features/     auth, add-transaction, delete-transaction
    entities/     transaction, category
    shared/       api, config, lib, supabase, ui
```

Шар імпортує лише з шарів, розташованих нижче. Шари `app` і `pages` мають префікс `_`, щоб не конфліктувати з папками Next.js.

## API

Усі маршрути `/api` потребують заголовка `Authorization: Bearer <token>`.

| Метод | Шлях | Опис |
| --- | --- | --- |
| GET | `/health` | Перевірка роботи сервера |
| GET | `/api/categories` | Категорії |
| GET | `/api/transactions?limit=50&offset=0` | Операції |
| GET | `/api/transactions/summary` | Баланс, доходи, витрати |
| POST | `/api/transactions` | Створити операцію |
| DELETE | `/api/transactions/:id` | Видалити операцію |

## Деплой на Vercel

Створіть два проєкти з одного репозиторію:

| Проєкт | Root Directory | Змінні |
| --- | --- | --- |
| API | `server` | `CLIENT_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |
| Клієнт | `client` | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |

1. Задеплойте API. Поки адреса клієнта невідома, вкажіть у `CLIENT_URL` значення `http://localhost:3000`.
2. Задеплойте клієнт, вказавши адресу API в `NEXT_PUBLIC_API_URL`.
3. Замініть `CLIENT_URL` на адресу клієнта й передеплойте API.
4. У Supabase змініть Site URL на адресу клієнта та додайте Redirect URL `https://<адреса клієнта>/auth/callback`.
