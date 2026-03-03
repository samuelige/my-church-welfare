# Attendance App (Next.js + Tailwind + TypeScript)

This app provides:

- Member registration (first name, last name, phone number, address, age)
- Member class auto-calculation from age:
	- Elementary: 0-9
	- Junior: 10-15
	- Adult: 16+
- Attendance marking per service date/name
- Default absence behavior for unmarked members when service is finalized
- Export by class filter (Elementary, Junior, Adult)
- Google Sheets persistence for member and attendance data
- WhatsApp welfare message for absentees (via Twilio WhatsApp)

## Architecture

All application source code lives in `src/`.

- `src/app` → Next.js UI + API controllers
- `src/application` → use cases (application layer)
- `src/core` → domain types, contracts, policies
- `src/infrastructure` → Google Sheets/Twilio adapters and repository implementations
- `src/shared` → cross-cutting utility helpers

SOLID principles are enforced with dependency inversion through interfaces in `src/core/contracts.ts`.
Implementation style is functional (factory functions and pure functions), not class-based.

## TDD

Unit tests are set up with Vitest.

- Run tests once: `npm run test`
- Run in watch mode: `npm run test:watch`

Current tests cover policy and use-case behavior in:

- `src/core/policies/__tests__`
- `src/application/useCases/__tests__`

## Implemented Patterns

- Domain Model
- Repository
- Strategy
- Adapter
- Command / Use Case
- Query Object
- Template Method
- Composition Root / Dependency Injection
- Controller
- Container + Presentational UI

## 1) Setup

Copy environment variables:

```bash
cp .env.example .env.local
```

Fill `.env.local`:

- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (keep escaped newlines as `\n`)
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM` (example: `whatsapp:+14155238886`)

## 2) Google Sheets Preparation

1. Create a Google Cloud service account.
2. Enable Google Sheets API.
3. Share your target spreadsheet with the service account email.
4. Put the spreadsheet ID in `.env.local`.

The app auto-creates/uses these tabs and headers:

- `Members`
- `Attendance`

## 3) Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Dashboard UX

- Dashboard cards for quick service stats
- Class filtering (`All`, `Elementary`, `Junior`, `Adult`)
- Search by name/phone
- Paginated members table
- Paginated attendance table
- CSV export for filtered attendance page

## 4) API Endpoints

- `POST /api/members/register`
- `GET /api/members?class=Elementary|Junior|Adult`
- `POST /api/attendance/mark`
- `POST /api/attendance/finalize`
- `GET /api/attendance?serviceDate=YYYY-MM-DD&class=Elementary|Junior|Adult`
- `GET /api/health`

## 5) Important Behavior

- Every attendance mark updates Google Sheets immediately.
- Unmarked members are treated as absent when service is finalized.
- Finalization writes absent rows and sends WhatsApp welfare messages.
- If Twilio credentials are missing, attendance still saves, and notification status is marked as skipped.
