# Sweety – Blood Glucose Tracker

Sweety is a multi-user blood glucose tracking system for diabetes patients. It ships as:

1. A responsive **web application** (desktop, tablet, and mobile browsers)
2. An installable **Android application** built from the same React codebase with Ionic Capacitor

Both apps share one Node.js/Express API, JWT authentication, Prisma ORM, and PostgreSQL database. Every registered user is a **Patient** and can only access their own readings and reports.

## Features

- Patient registration and login with bcrypt password hashing and JWT sessions
- Add, view, edit, and delete blood glucose readings (4 time slots per day)
- Strict patient-level data isolation enforced on the backend
- Daily, month-to-date, and previous-month reports with charts
- Mobile-first UI with bottom navigation on small screens
- Capacitor Android packaging with session persistence and back-button handling
- Backend tests (Jest + Supertest) and frontend tests (Vitest + React Testing Library)

## Technology stack

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS, Axios, React Router, Recharts |
| Android | Ionic Capacitor, Gradle, Android Studio |
| Backend | Node.js, Express, JWT, bcrypt |
| Database | PostgreSQL + Prisma ORM |
| Testing | Jest, Supertest, Vitest, React Testing Library |

## Prerequisites

- Node.js 18+
- npm
- PostgreSQL 14+
- Android Studio / Android SDK (for Android builds)
- JDK 17+ (for Gradle)

## Project structure

```text
sweety/
├── client/                 # React + Vite + Capacitor
│   ├── android/            # Native Android project
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── platform/       # Native vs web helpers
│   │   └── utils/
│   ├── capacitor.config.json
│   └── package.json
├── server/                 # Express API
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── validators/
│   │   └── utils/
│   └── tests/
├── .env.example
├── README.md
└── package.json
```

---

## Web setup

### 1. Install dependencies

```bash
git clone <your-repo-url>
cd kenpath
npm install
npm run install:all
```

### 2. PostgreSQL setup

```bash
psql -d postgres -c "CREATE ROLE sweety LOGIN PASSWORD 'sweety' CREATEDB;"
psql -d postgres -c "CREATE DATABASE sweety OWNER sweety;"
psql -d postgres -c "CREATE DATABASE sweety_test OWNER sweety;"
```

### 3. Environment configuration

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Backend variables (`server/.env`):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_URL_TEST` | Test database connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `PORT` | API port (default `4000`) |
| `CLIENT_URL` | CORS origin for the web app |
| `NODE_ENV` | `development`, `test`, or `production` |
| `APP_TIMEZONE` | Timezone used for “today” / future-date checks |

Frontend variables (`client/.env`):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL. Leave empty in web dev to use the Vite proxy. |

### 4. Prisma migrate

```bash
cd server
npx prisma migrate deploy
npx prisma generate
```

Or from the repo root:

```bash
npm run db:migrate
npm run db:generate
```

### 5. Seed demo data

```bash
npm run db:seed
```

Demo login:

- **Email:** `demo@sweety.com`
- **Password:** `Demo@123`
- **Role:** `PATIENT`

The seed script is safe to re-run. It upserts the demo user and replaces that user’s sample readings.

### 6. Run the web app

```bash
npm run dev
```

- API: http://localhost:4000
- Web: http://localhost:5173

Or separately:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

### 7. Run tests

```bash
npm test
```

This runs:

- Backend: Jest + Supertest (auth, readings, ownership, reports)
- Frontend: Vitest + React Testing Library (forms, validation, protected routing)

---

## Android setup

The Android app uses the same React codebase. Capacitor packages the Vite build into a native shell (`com.sweety.glucosetracker`).

### Important: API URL on Android

Do **not** use `localhost` on a physical device.

| Target | `VITE_API_URL` |
| --- | --- |
| Android emulator | `http://10.0.2.2:4000` |
| Physical device | `http://YOUR_LAN_IP:4000` |
| Web browser | empty / Vite proxy |

Example:

```bash
cp client/.env.android.example client/.env
# edit VITE_API_URL, then:
cd client
npm run build
npx cap sync android
```

Make sure the API is running and reachable from the device/emulator, and that CORS `CLIENT_URL` allows the Capacitor origin if needed. For local HTTP development the Android app allows cleartext traffic.

### Configure Capacitor

Already configured in `client/capacitor.config.json`:

- App name: **Sweety**
- Package ID: **com.sweety.glucosetracker**
- Web assets directory: `dist`

Useful commands:

```bash
cd client
npm run build
npx cap sync android
npx cap open android
```

### Open in Android Studio

```bash
cd client
npx cap open android
```

Or open `client/android` directly in Android Studio.

### Build and install the debug APK

From the command line:

```bash
cd client
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Debug APK path:

```text
client/android/app/build/outputs/apk/debug/app-debug.apk
```

Install on a device/emulator:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Or use **Run** in Android Studio.

### Generate a signed release APK / AAB

1. In Android Studio: **Build → Generate Signed Bundle / APK**
2. Create or select a keystore
3. Choose **Android App Bundle** (Play Store) or **APK**
4. Select the **release** build type and finish

CLI alternative after creating a keystore and configuring `signingConfigs` in `app/build.gradle`:

```bash
cd client/android
./gradlew assembleRelease
# or
./gradlew bundleRelease
```

Release outputs:

- APK: `app/build/outputs/apk/release/`
- AAB: `app/build/outputs/bundle/release/`

### Android behaviours included

- Bottom navigation: Home, Readings, Reports, Profile
- Hardware back-button handling
- Keyboard resize (`adjustResize`)
- Portrait and landscape (`fullUser`)
- Session persistence via Capacitor Preferences
- Network error messages when the API is unreachable
- Expired JWT handling that clears the session and returns to login

### Android verification checklist

Test on an emulator (and a physical device when available):

- [ ] App installs and launches
- [ ] Register / login / logout
- [ ] Reading CRUD
- [ ] Reports and charts
- [ ] Bottom navigation and back button
- [ ] Keyboard does not hide primary actions
- [ ] API connectivity with a non-localhost URL
- [ ] Session survives app restart
- [ ] Offline / unreachable API shows a clear error

---

## Patient role and access control

- Every registered user is assigned role `PATIENT`
- There are no Admin or Doctor roles in this submission
- The authenticated user ID always comes from the verified JWT
- All reading and report queries filter by that user ID
- Ownership is checked before get/update/delete by ID
- Users cannot read another patient’s readings or reports

## Validation rules

| Rule | Message |
| --- | --- |
| Value required | Please enter a glucose value. |
| Whole number 40–600 | Value must be between 40 and 600 mg/dl. |
| One reading per slot per day | You already have an After lunch reading for this date. |
| Max 4 readings per day | You can add only 4 readings per day. |
| No future dates | Date cannot be in the future. |

Duplicate slot prevention also uses a PostgreSQL unique constraint on `(user_id, reading_date, time_slot)`. The max-four rule is enforced inside a transaction with a per-user row lock.

## API endpoints

### Auth

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | Yes |

### Readings

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/readings` | Yes |
| GET | `/api/readings` | Yes |
| GET | `/api/readings/:id` | Yes |
| PUT | `/api/readings/:id` | Yes |
| DELETE | `/api/readings/:id` | Yes |

### Reports

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Yes |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Yes |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Yes |

Send `Authorization: Bearer <token>` on protected routes.

## Docker (optional)

```bash
docker compose up --build
```

Then open http://localhost:5173 and seed if needed:

```bash
docker compose exec api node prisma/seed.js
```

## Assumptions

- Calendar dates are stored and compared as `YYYY-MM-DD` to avoid timezone day-shifts.
- “Today” / future-date checks use `APP_TIMEZONE` (default `Asia/Kolkata`).
- The monthly report is the entire **previous calendar month** relative to the selected date.
- Month-to-date uses the selected date as the end of the range.
- Averages are rounded to 1 decimal place.
- Web tokens are stored in `localStorage`; Android tokens use Capacitor Preferences (app-private storage).
- Only the Patient role is implemented, as required.

## Future improvements

- httpOnly cookie sessions
- Per-user timezone setting
- Stronger password policy and email verification
- Optional Doctor role with assigned patients (bonus only)
- Encrypted Android Keystore-backed token storage
- End-to-end Playwright / Detox coverage

## Screenshots

Place UI captures in `screenshots/` and link them here for submission demos.
