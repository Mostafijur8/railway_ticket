# Project Work Status

**Last reviewed:** December 8, 2026
**Status:** Master data, passenger accounts, search, segment availability, atomic seat holds, bookings, demo payment, SSLCommerz hosted checkout, application-issued tickets, booking history, cancellation/refund, and admin booking/payment views are implemented. SSLCommerz merchant E2E and real-provider refunds remain unverified/unimplemented.

> This status is based on the files currently present in the project folder. The application database is authoritative for railway master data, seat inventory, bookings, and tickets. This application does not use Bangladesh Railway APIs and does not issue official Bangladesh Railway tickets.

## Completed

- [x] Created the project documentation set: overview, requirements, architecture, database design, API, UI/UX, security, testing, deployment, and development roadmap.
- [x] Recorded the project direction: application-managed railway data and booking lifecycle; app-issued tickets are not official railway tickets.
- [x] Set the initial development sequence and clarified that real payment integration is optional until a provider is selected and approved.
- [x] Renamed documentation files to use the `.md` extension.
- [x] Initialized the Next.js + TypeScript frontend in `client/` and the Express + TypeScript backend in `server/`.
- [x] Configured MongoDB, environment validation, request validation, centralized API errors, request logging, and a health endpoint.
- [x] Implemented passenger registration/login/logout, password hashing, signed access cookies, current-user lookup, and role middleware.
- [x] Implemented password reset with Better Auth one-time tokens, a reset-password page, rate-limited recovery endpoints, and Resend email delivery. Local development logs the reset link when `RESEND_API_KEY` and `EMAIL_FROM` are not configured; production returns a friendly unavailable message instead of exposing a raw API error.
- [x] Connected the registration/login forms and profile page through a same-origin Next.js API proxy.
- [x] Implemented profile updates for name, phone, and profile image by URL or resized local upload.
- [x] Implemented admin authorization, the management dashboard, account status/role controls, and administrative audit logging.
- [x] Implemented admin CRUD for stations, trains, routes, schedules, coaches, seats, and fares, including automatic seat generation and referential-integrity checks.
- [x] Implemented public station search, train/schedule search, schedule details, segment availability, and prorated fares from application-managed data.
- [x] Implemented concurrency-safe route-segment seat holds using atomic per-seat occupancy updates.
- [x] Implemented booking creation with a 15-minute seat hold and per-user idempotency keys.
- [x] Implemented booking details, booking history, and saved-passenger management.
- [x] Implemented a clearly labeled demo payment flow with initiation, confirmation, failure, and verification endpoints.
- [x] Added SSLCommerz sandbox/live hosted-checkout configuration, server-side transaction validation, callback/IPN handling, reconciliation safeguards, and booking/ticket confirmation after verified payment.
- [x] Implemented application-issued tickets created only after a verified demo payment.
- [x] Implemented cancellation before departure, seat release, ticket cancellation, and immediate full demo refunds.
- [x] Added admin list views for bookings, payments, cancellations, and refunds, plus booking/payment counts in reports.
- [x] Extended audit logging to booking and payment actions.
- [x] Added passenger and admin UI for search results, class/seat selection, passenger entry, checkout, ticket viewing, cancellation, saved passengers, and the demo payment flow.
- [x] Passed a live end-to-end smoke test against the configured MongoDB database covering search, fare proration, concurrent holds, segment seat reuse, booking, demo payment, ticket issuance, booking history, cancellation, and refund. Temporary test records were removed afterward.
- [x] Verified backend tests/build, client lint, client TypeScript, and production build.
- [x] Added dependency-free backend validation tests for registration, profile updates, and payment inputs.

## Remaining

### Accounts and administration

- [ ] Add optional refresh-token/session renewal.
- [ ] Add richer admin detail/edit actions for booking, payment, cancellation, and refund records.

### Payments and operations

- [ ] Configure sandbox merchant credentials and public callback URLs, then run a complete provider sandbox transaction.
- [ ] Add operational monitoring, job scheduling, and alerting for seat-hold expiry and payment reconciliation.
- [ ] Implement and test a provider-backed refund workflow before allowing cancellation of SSLCommerz-paid bookings.

### Public timetable data

- [x] Add a versioned TrainJatri timetable snapshot covering 25 services and 50 directional train numbers, with schedule-data validation tests.
- [x] Add a repeatable, conflict-checking importer for stations, trains, directional routes/schedules, app-managed coaches/seats, and app-managed fares. The importer does not overwrite existing records and refuses production by default.
- [ ] Run the importer against the intended application database after confirming its target; public timetable schedules, approximate distances, app-managed fares/seats, and tickets are not official Railway inventory or products.

### Quality and release

- [ ] Expand automated tests to cover booking/payment services, API/database integration, and end-to-end workflows; the existing live smoke test was executed as a temporary external script.
- [ ] Complete security, accessibility, and responsive-interface verification.
- [ ] Prepare staging and production configuration, HTTPS, backups, monitoring, and rollback procedures.
- [ ] Complete deployment and production readiness review.

## Notes

- The first-admin command is `cd server` then `npm run provision:super-admin -- <registered-email>`. It requires typing the same email to confirm, only promotes an active passenger, and permanently claims the first-admin bootstrap lock after success.
- Admin pages require an account with the `ADMIN` or `SUPER_ADMIN` role. Master data is maintained at `/admin/stations`, `/admin/trains`, `/admin/routes`, `/admin/schedules`, `/admin/coaches`, `/admin/seats`, and `/admin/fares`.
- Creating a coach generates its numbered seats. Seat counts can be adjusted later, and the highest-numbered generated seats are removed when capacity is reduced.
- Seat availability is calculated per route segment. A seat can be sold for non-overlapping segments of the same schedule and date.
- Fares are prorated from the admin-configured route/class fare by travelled distance and rounded to the nearest whole BDT amount.
- A booking starts as `PENDING` with a 15-minute seat hold. Demo payment confirmation changes it to `CONFIRMED`, sets payment status to `PAID`, locks the held segments, and issues exactly one application ticket.
- Cancellation is allowed for confirmed bookings before scheduled departure. Seats are released, the ticket is marked cancelled, and demo payments are refunded in full immediately. Real payment refunds are not implemented.
- Demo payments are explicitly labeled in the API and UI. No real money moves, and no official railway ticket is created.
- The confirmed test database contains application-managed master data, 100 synthetic test records (`DMO-101`–`DMO-200`) using Bangladesh passenger-train names with daily test schedules/coaches/400 seats, and a test-only `ADMIN`; these codes and schedules are not 100 verified real services. No existing records were deleted.
- Add the searchable demo trains with `cd server` then `npm run seed:demo-trains`; it requires the base `npm run seed:demo` data and is safe to rerun.
- Set the Bangladesh train names with `cd server` then `npm run seed:bangladesh-train-names`; this changes train display names only, not train codes or test schedules.
- Public timetable records can be checked without writes using `cd server` then `npm run seed:bangladesh-public-trains -- --dry-run`; import into the configured non-production database with `npm run seed:bangladesh-public-trains`. Production requires the explicit `--allow-production` option. The importer uses TrainJatri schedule references, approximate distances, and app-managed default fares (Shovan BDT 500; Snigdha BDT 800), and will not overwrite conflicting train/route/coach/fare data.
- Password reset emails use Resend. Set `RESEND_API_KEY` and `EMAIL_FROM` in the backend environment, and set `CLIENT_PUBLIC_URL` when the public client origin differs from `CLIENT_ORIGIN`. Without email credentials, development logs the reset link and production returns a friendly unavailable message.
- Backend validation tests run with `cd server` then `npm test`; this command also performs the TypeScript build.
- “Completed” above means the feature is implemented and, where noted, verified against the configured database. It does not imply production readiness.
- No official Bangladesh Railway API or data source is part of the project direction.
- Keep this file current by checking off work only after it is implemented and verified.
