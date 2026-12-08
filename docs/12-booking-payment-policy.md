# Booking, Fare, Payment, and Cancellation Policy

**Version:** 1.0  
**Effective:** December 5, 2026  
**Scope:** Application-managed railway booking lifecycle

## 1. Status of this application

This application is an independent booking system. It does not connect to Bangladesh Railway systems and does not create official Bangladesh Railway tickets. Public timetable information from TrainJatri is used as a schedule reference; all searchable records, routes, schedules, coaches, seats, fares, bookings, payments, and tickets are managed by this application. App-managed seats, fares, and tickets are not official Railway inventory or products.

The application database is the source of truth. Displayed availability is calculated from application records only.

The public timetable snapshot was last updated by its source on August 24, 2026. The imported routes use approximate distances derived from scheduled travel time (0.8 km per minute), not official railway distances. The initial app-managed full-route fares are BDT 500 for Shovan and BDT 800 for Snigdha; these are application defaults, not published Bangladesh Railway fares, and administrators may change them.

## 2. Journey and segment model

- A route consists of ordered stops with sequence numbers, cumulative distance, and arrival/departure offsets.
- A **segment** is the interval between two consecutive stops.
- A passenger travelling from stop A to stop B occupies every segment from A up to, but not including, B.
- A seat can be sold more than once on the same schedule/date when the journeys do not overlap in segments. For example, Dhaka → Cumilla and Cumilla → Chattogram can use the same seat.
- A seat cannot be sold to overlapping journeys on the same schedule/date.

## 3. Fare policy

- Administrators configure one base fare per route and travel class.
- The fare for a segment is prorated by distance:

  `segmentFare = round(baseFare × segmentDistance ÷ routeDistance)`

- The result is rounded to the nearest whole BDT amount and is at least BDT 1 when the base fare is positive.
- A full-route journey uses the configured base fare.
- The booking stores the base fare, per-passenger fare, distance, and total amount as a snapshot. Later admin fare changes do not alter existing bookings.

## 4. Seat holds and concurrency

- Creating a booking attempts to acquire every required seat segment atomically.
- A successful hold creates `PENDING` booking with a 15-minute expiry.
- Occupancy entries store `{ schedule, journeyDate, seat, segment, bookingId, expiresAt }`.
- A hold is active while `expiresAt` is in the future. Confirmed occupancy uses a null expiry.
- Atomic `findOneAndUpdate` conditions prevent two overlapping holds on the same seat. A unique index on `{ schedule, journeyDate, seat }` prevents duplicate occupancy documents.
- If some seats cannot be acquired, the booking is rejected and any partial holds for that booking are released.
- Expired `PENDING` bookings are marked `EXPIRED` and their occupancy entries are released. Unfinished demo payments are cancelled; unresolved SSLCommerz payments are marked `RECONCILIATION_REQUIRED` so a delayed provider success is not mistaken for a cancellation.

## 5. Booking lifecycle

| Status | Meaning |
|---|---|
| `PENDING` | Seats are held; demo payment has not been verified. |
| `CONFIRMED` | Demo payment verified; seats locked; application ticket issued. |
| `FAILED` | Reserved for a terminal failure state. |
| `CANCELLED` | Booking cancelled before departure. |
| `EXPIRED` | Seat hold expired before payment confirmation. |
| `RECONCILIATION_REQUIRED` | Payment or booking state is uncertain and requires support review before retrying or issuing a ticket. |

Payment status values include `PENDING`, `PROCESSING`, `PAID`, `FAILED`, `REFUND_PENDING`, `REFUNDED`, and `RECONCILIATION_REQUIRED`.

## 6. Payment providers

- `PAYMENT_PROVIDER=DEMO` selects the local no-money demo flow.
- A demo payment is created with status `PENDING` and mode `DEMO`.
- Confirmation is an explicit server action, not a browser redirect.
- Confirming a demo payment:
  1. verifies the booking is still `PENDING` and not expired;
  2. atomically changes the booking to `CONFIRMED`/`PAID`;
  3. locks the held seat segments;
  4. issues one application ticket.
- Failing a demo payment marks that payment `FAILED` and leaves the booking `PENDING` until the hold expires. The passenger may start another demo payment while the hold remains active.
- The API response and UI must always label demo payment behavior. No real money is transferred.
- SSLCommerz hosted checkout is supported in `sandbox` or `live` mode. Set `PAYMENT_PROVIDER=SSLCOMMERZ`; configure the store credentials, public HTTPS callback base URL, and client URL in the server environment. Keep credentials out of source control and the frontend.
- Success callbacks and IPNs are confirmed through SSLCommerz's server-side validation API. A booking is confirmed and its ticket issued only after transaction ID, validation ID, amount, currency, and risk status are checked.
- Sandbox mode is for testing and does not transfer real money. Live mode requires an approved merchant account and HTTPS callback/client URLs.
- An uncertain provider response, payment after a seat hold expires, or mismatched/high-risk transaction is held for manual reconciliation. The passenger must not retry or pay again until it is reviewed.

## 7. Ticket policy

- A ticket is issued only after a booking is confirmed and its selected payment provider is verified.
- Ticket issuance is unique per booking.
- The ticket contains snapshots of train, route, journey date, times, class, passengers, coach/seat assignments, and amount.
- A ticket is an application-issued document, not an official railway ticket.

## 8. Cancellation and refunds

- A confirmed booking can be cancelled until its scheduled departure time.
- Cancellation:
  1. records the cancellation;
  2. atomically changes the booking to `CANCELLED`;
  3. releases the seat segments for future bookings;
  4. marks the application ticket `CANCELLED`;
  5. creates a refund for a successful demo payment.
- Demo refunds are full and immediate, with method `DEMO`.
- Cancelled bookings show `REFUNDED` when the demo refund completed.
- SSLCommerz refunds are not implemented. In-app cancellation is blocked for bookings with an SSLCommerz payment until a verified provider refund workflow is available.

## 9. Idempotency and ownership

- Booking creation requires an `Idempotency-Key` header. A unique `{ userId, idempotencyKey }` index ensures retries return the original booking instead of creating a duplicate.
- Booking, payment, ticket, cancellation, and saved-passenger endpoints enforce ownership unless the caller is an administrator.
- Administrative list endpoints require `ADMIN` or `SUPER_ADMIN`.

## 10. Known limitations

- The environment does not use MongoDB multi-document transactions for the booking flow. Concurrency is enforced through atomic conditional updates and unique indexes.
- The background expiry worker runs only in long-lived server processes. Serverless deployments need a scheduled job to call the expiry path.
- Provider reconciliation is manual; no automated operator workflow or real SSLCommerz refunds are implemented.

**End of Document**
