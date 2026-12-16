# Sweety – Blood Glucose Tracker

Sweety is a small web app for recording up to 4 blood glucose readings a day and viewing daily and monthly reports.

Stack: React frontend, Node.js + Express API, PostgreSQL database.

## What you can do

- Sign up and log in. Passwords are stored with bcrypt.
- Add, view, edit and delete your own readings.
- See daily, month-to-date and previous-month reports (highest, lowest, average, count).
- View a line chart of daily averages for the selected month.

## Requirements

- Node.js 18 or newer
- PostgreSQL 14 or newer
- npm

Docker is optional. A `docker-compose.yml` file is included if you prefer containers.

## Install

```bash
git clone <your-repo-url>
cd kenpath
npm install
npm run install:all
```

## Database setup

Create a database user and two databases (one for the app, one for tests):

```bash
psql -d postgres -c "CREATE ROLE sweety LOGIN PASSWORD 'sweety';"
psql -d postgres -c "CREATE DATABASE sweety OWNER sweety;"
psql -d postgres -c "CREATE DATABASE sweety_test OWNER sweety;"
```

Copy the example env file and edit it if your database credentials differ:

```bash
cp .env.example server/.env
```

`server/.env` is the file the API actually reads. The root `.env.example` lists every variable.

Then create the tables:

```bash
npm run db:migrate
```

## Seed a demo user

```bash
npm run db:seed
```

Demo login:

- Email: `xavier.j@example.org`
- Password: `password123`

The seed script creates sample readings for the previous month, the current month, and today.

## Run the app

From the project root:

```bash
npm run dev
```

- API: http://localhost:4000
- Client: http://localhost:5173

You can also run them separately:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

## Run tests

The API tests use `DATABASE_URL_TEST`. Make sure that database exists and `server/.env` is set.

```bash
npm test
```

This runs:

- Jest + SuperTest tests for auth, readings and reports
- React Testing Library tests for the reading form

## Docker (optional)

```bash
docker compose up --build
```

Then open http://localhost:5173.

To load demo data inside Docker:

```bash
docker compose exec api node src/seed.js
```

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/readings?page=1&limit=20` | List the logged-in user's readings |
| POST | `/api/readings` | Add a reading |
| PUT | `/api/readings/:id` | Edit a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | 1st of the month to the selected date |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Whole previous month |

Send `Authorization: Bearer <token>` on reading and report routes.

## Validation messages

| Rule | Message shown in the UI |
| --- | --- |
| Value is required | Please enter a glucose value. |
| Whole number between 40 and 600 | Value must be between 40 and 600 mg/dl. |
| One reading per slot per day | You already have an After lunch reading for this date. |
| Maximum 4 readings per day | You can add only 4 readings per day. |
| Date cannot be in the future | Date cannot be in the future. |

## Notes

### Assumptions

- Dates are calendar dates (`YYYY-MM-DD`). A date is "in the future" when it is after today in `APP_TIMEZONE` (default `Asia/Kolkata`).
- Glucose values must be whole numbers. Decimals such as `110.5` are rejected.
- The 4 daily slots are the only allowed slots, so a user can never store more than 4 readings on one day. If a day already has 4 readings, the API returns the 4-per-day message before the duplicate-slot message.
- Month-to-date uses the selected date, not necessarily today. Example: selected date 15 Oct 2026 → 1 Oct 2026 to 15 Oct 2026.
- The monthly report is always the whole previous calendar month relative to the selected date. Example: 15 Oct 2026 → 1 Sep 2026 to 30 Sep 2026.
- Averages are rounded to 1 decimal place with standard half-up rounding (`Math.round(n * 10) / 10`).
- JWTs are stored in `localStorage`. This is simple for a fresher project; httpOnly cookies would be safer in production.
- Pagination defaults to 10 readings per page in the UI and accepts `page` and `limit` on `GET /api/readings`.

### What I would improve with more time

- httpOnly cookie sessions and CSRF protection
- A timezone setting per user
- Stronger password rules and email verification
- Doctor role so a clinician can view assigned patients
- Redis caching for reports, cleared when a reading changes
- A daily reminder job for users with fewer than 4 readings
- More end-to-end tests that click through the real UI

## Screenshots

| Screen | Image |
| --- | --- |
| Login | ![Login](screenshots/login.png) |
| Readings | ![Readings](screenshots/readings.png) |
| Validation error | ![Validation](screenshots/validation.png) |
| Reports | ![Reports](screenshots/reports.png) |
| Mobile readings | ![Mobile](screenshots/mobile.png) |
