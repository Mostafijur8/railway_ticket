# Project Decisions and Documentation Baseline

**Version:** 1.1  
**Decision date:** December 2, 2026  
**Applies to:** All documents in this folder

## Confirmed project direction

This project is an independently operated full-stack railway booking application. It will not connect to Bangladesh Railway APIs or claim to create Bangladesh Railway tickets. The application will use its own MongoDB records as the source of truth for stations, trains, routes, schedules, coaches, seats, fares, seat inventory, bookings, and tickets. Administrators will create and maintain this data through the admin application.

All displayed train and ticket information describes services configured in this application. It must not be presented as live or officially verified Bangladesh Railway data. Tickets are application-issued booking confirmations and are not official railway tickets.

The application owns its booking lifecycle and seat-allocation rules. Seat availability is calculated from this application's bookings and configured journey segments. Seat holds, expiry, payment deadlines, cancellation, and refunds are application policies and must be implemented consistently and documented in the user interface. Prevent overlapping bookings with atomic inventory updates or equivalent concurrency control.

Payment gateway selection is still open. Until a provider is selected and approved, use a clearly labeled demo/sandbox payment flow; never treat a simulated payment as a real transaction. Production payments require provider credentials and verified callbacks. A payment gateway is not required to develop the rest of the application.

## Documentation precedence

Where an older document mentions official Railway API access, official Railway confirmation, external railway synchronization, or a production dependency on Bangladesh Railway authorization, that material is superseded by this decision. Replace it with application-managed data and application-owned booking behavior. Payment provider approval remains a separate future dependency for real online payments.

## Immediate development sequence

1. Set up the Next.js/TypeScript client and Express/TypeScript server.
2. Configure MongoDB, environment examples, validation, logging, and health check.
3. Build authentication and role-based admin access.
4. Build admin CRUD for stations, trains, routes, schedules, coaches, seats, and fares.
5. Build search, segment-based availability, atomic seat holds, bookings, and ticket confirmations.
6. Add demo payment first; integrate a real provider after selection and approval.
7. Build passenger booking history and admin reporting, then prepare deployment.

**End of Document**
