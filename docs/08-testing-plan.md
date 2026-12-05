# 08. Testing Plan
## Railway Ticket Booking System – Bangladesh Railway

**Document Version:** 1.0  
**Status:** Draft  
**Frontend:** Next.js + TypeScript  
**Backend:** Node.js + Express.js + TypeScript  
**Database:** MongoDB + Mongoose

---

# 1. Introduction

This document defines the testing strategy for the Railway Ticket Booking System.

The purpose is to ensure that all application features work correctly, securely, and reliably before production deployment.

Testing will cover:

- Frontend functionality.
- Backend API functionality.
- Database operations.
- Authentication and authorization.
- Application-managed railway data and booking workflows.
- Optional payment-provider integration after a provider is approved.
- Security.
- Performance.
- User experience.

## 1.1 Testing Objectives

- Identify bugs before production release.
- Verify functional requirements.
- Ensure data consistency.
- Prevent duplicate bookings and payments.
- Validate external integrations.
- Protect user information.
- Ensure responsive UI behavior.
- Verify system reliability.

---

# 2. Testing Strategy

The project will follow a layered testing strategy.

| Testing Type | Purpose |
|---|---|
| Unit Testing | Test individual functions and components |
| Integration Testing | Test interactions between modules |
| API Testing | Validate backend endpoints |
| Database Testing | Verify database operations and constraints |
| UI Testing | Verify frontend behavior |
| End-to-End Testing | Test complete user workflows |
| Security Testing | Identify security vulnerabilities |
| Performance Testing | Evaluate speed and stability |
| User Acceptance Testing | Verify business requirements |

---

# 3. Testing Environments

## 3.1 Development Environment

Used by developers during implementation.

Components:

- Local Next.js application.
- Local Express.js backend.
- Development MongoDB database.
- Mock external API responses where necessary.
- Payment gateway sandbox, when available.

## 3.2 Testing / Staging Environment

Used for integration and acceptance testing.

Components:

- Staging frontend.
- Staging backend.
- Separate staging database.
- Isolated application test data and controlled fixtures.
- Payment gateway sandbox credentials.

## 3.3 Production Environment

The live application environment.

Production testing must use approved procedures and must not create unauthorized real bookings or payments.

---

# 4. Unit Testing

Unit testing verifies individual functions, services, and components independently.

## 4.1 Frontend Unit Tests

Test:

- Form validation.
- Search form behavior.
- Date selection.
- Passenger input.
- Booking summary calculations.
- Payment status display.
- Ticket information display.
- UI component behavior.

Recommended tools:

- Vitest.
- React Testing Library.

## 4.2 Backend Unit Tests

Test:

- Authentication service.
- Password hashing.
- JWT generation and verification.
- User validation.
- Booking service.
- Payment status handling.
- Railway integration service.
- Authorization middleware.
- Error handling.

Recommended tool:

- Jest or Vitest.

## 4.3 Example Unit Test Cases

| Test ID | Test Case | Expected Result |
|---|---|---|
| UT-001 | Validate valid email | Validation succeeds |
| UT-002 | Validate invalid email | Validation fails |
| UT-003 | Hash password | Password is hashed |
| UT-004 | Verify correct password | Returns true |
| UT-005 | Verify incorrect password | Returns false |
| UT-006 | Generate JWT | Valid token generated |
| UT-007 | Verify expired JWT | Authentication rejected |
| UT-008 | Validate booking input | Valid input accepted |

---

# 5. Integration Testing

Integration testing verifies that multiple modules work together.

## 5.1 Authentication Integration

Test:

- Registration and database insertion.
- Login and password verification.
- JWT creation.
- Protected route access.
- Logout and session invalidation.
- Token refresh.

## 5.2 Booking Integration

Test:

- Train search and booking creation.
- Passenger information and booking records.
- Booking and payment relationship.
- Booking status updates.
- Application ticket issuance after verified payment.

## 5.3 Payment Integration

Test:

- Payment initiation.
- Provider callback processing.
- Payment verification.
- Duplicate callback handling.
- Payment failure.
- Delayed payment notification.
- Reconciliation of uncertain transactions.

## 5.4 Database Integration

Test:

- User creation.
- Booking creation.
- Payment record creation.
- Ticket record creation.
- Reference relationships.
- Unique indexes.
- Atomic state updates.

---

# 6. API Testing

API testing verifies the backend REST API.

Recommended tools:

- Postman.
- Newman.
- Jest or Vitest with Supertest.

## 6.1 Authentication API

| Test ID | Endpoint | Test Scenario | Expected Result |
|---|---|---|---|
| API-001 | POST `/auth/register` | Valid registration | User created |
| API-002 | POST `/auth/register` | Duplicate email | Conflict returned |
| API-003 | POST `/auth/login` | Correct credentials | Login successful |
| API-004 | POST `/auth/login` | Wrong password | Unauthorized |
| API-005 | GET `/auth/me` | Valid session | User information returned |
| API-006 | GET `/auth/me` | No valid session | Unauthorized |

## 6.2 Application Railway Data API

| Test ID | Endpoint | Test Scenario | Expected Result |
|---|---|---|---|
| API-007 | GET `/railway/stations` | Valid station search | Station data returned |
| API-008 | GET `/railway/trains/search` | Valid journey search | Train results returned |
| API-009 | GET `/railway/availability` | Valid availability request | Application seat availability returned |
| API-010 | GET `/railway/fares` | Valid fare request | Application fare returned |
| API-011 | Search and availability | Unknown or invalid schedule | Safe validation/not-found response |

These tests must use isolated application test data; the project does not call Bangladesh Railway APIs.

## 6.3 Booking API

| Test ID | Endpoint | Test Scenario | Expected Result |
|---|---|---|---|
| API-012 | POST `/bookings` | Valid booking request | Booking request created |
| API-013 | POST `/bookings` | Invalid journey | Validation error |
| API-014 | GET `/bookings/my-bookings` | Authenticated passenger | Own bookings returned |
| API-015 | GET `/bookings/:bookingId` | Unauthorized owner | Access denied |
| API-016 | POST `/bookings/:bookingId/reconcile` | Uncertain booking | Reconciliation attempted |

## 6.4 Payment API

| Test ID | Endpoint | Test Scenario | Expected Result |
|---|---|---|---|
| API-017 | POST `/payments/initiate` | Valid payment request | Payment initiated |
| API-018 | POST `/payments/initiate` | Invalid provider | Validation error |
| API-019 | POST `/payments/webhook/:provider` | Valid provider notification | Notification verified |
| API-020 | POST `/payments/webhook/:provider` | Invalid notification | Rejected |
| API-021 | POST `/payments/:paymentId/verify` | Valid transaction | Payment verified |
| API-022 | GET `/payments/:paymentId` | Unauthorized user | Access denied |

## 6.5 Admin API

| Test ID | Endpoint | Test Scenario | Expected Result |
|---|---|---|---|
| API-023 | GET `/admin/users` | Admin access | User list returned |
| API-024 | GET `/admin/users` | Passenger access | Forbidden |
| API-025 | GET `/admin/bookings` | Admin access | Booking list returned |
| API-026 | GET `/admin/audit-logs` | Super Admin access | Logs returned |
| API-027 | GET `/admin/audit-logs` | Normal Admin access | Forbidden |

---

# 7. Database Testing

Database testing verifies MongoDB collections, schemas, indexes, and data integrity.

Collections to test:

- users
- bookings
- passengers
- payments
- tickets
- cancellations
- refunds
- notifications
- auditLogs
- railwaySyncLogs

## 7.1 Database Test Cases

| Test ID | Test Case | Expected Result |
|---|---|---|
| DB-001 | Create user | User stored successfully |
| DB-002 | Duplicate email | Unique constraint enforced |
| DB-003 | Create booking | Valid booking stored |
| DB-004 | Create payment | Payment linked to booking |
| DB-005 | Update payment status | Status updated correctly |
| DB-006 | Create ticket | Ticket linked correctly |
| DB-007 | Invalid document | Validation error |
| DB-008 | Unauthorized record access | Access rejected |

## 7.2 Data Consistency

Verify:

- Booking references are valid.
- Payment references are valid.
- Ticket references are valid.
- Passenger ownership is correct.
- Duplicate transaction references are prevented where required.
- Booking and payment states remain consistent.
- Failed external operations are recorded safely.

---

# 8. End-to-End Testing

End-to-End (E2E) testing verifies complete user journeys.

Recommended tool:

- Playwright.

## 8.1 Passenger Registration Workflow

1. Open homepage.
2. Click Register.
3. Enter user information.
4. Submit registration.
5. Verify successful account creation.
6. Log in.

Expected result: Passenger can register and authenticate successfully.

## 8.2 Train Search Workflow

1. Open homepage.
2. Select source station.
3. Select destination station.
4. Choose journey date.
5. Submit search.
6. View search results.
7. Open train details.

Expected result: Valid search results are displayed from the configured Railway data source or test fixture.

## 8.3 Booking Workflow

1. Log in.
2. Search for a train.
3. Select a journey.
4. Enter passenger information.
5. Review booking details.
6. Submit booking request.
7. Verify booking status.

Expected result: Booking request and seat hold are created using application-managed schedule and inventory.

## 8.4 Payment Workflow

1. Open a pending booking.
2. Select an available payment provider.
3. Initiate payment.
4. Complete sandbox payment.
5. Receive provider notification.
6. Verify payment.
7. Check booking status.

Expected result: Payment and booking statuses are updated independently and correctly.

## 8.5 Ticket Workflow

1. Open My Bookings.
2. Select a confirmed booking.
3. Open ticket details.
4. Verify ticket information.
5. Print or download if supported.

Expected result: Only an app-issued ticket from a verified payment is displayed; it is not an official Bangladesh Railway ticket.

---

# 9. Security Testing

Security testing must verify that the system protects user and transaction information.

## 9.1 Authentication Testing

- Invalid login attempts.
- Expired JWT.
- Invalid JWT signature.
- Revoked refresh token.
- Unauthorized protected route access.

## 9.2 Authorization Testing

- Passenger accessing another passenger's booking.
- Passenger accessing admin routes.
- Admin accessing Super Admin-only operations.
- Unauthorized account status changes.
- Unauthorized ticket access.

## 9.3 Input Security Testing

- NoSQL injection attempts.
- XSS payloads.
- Invalid identifiers.
- Unexpected request fields.
- Oversized request bodies.

## 9.4 Payment Security Testing

- Forged payment callback.
- Duplicate callback.
- Incorrect transaction amount.
- Invalid transaction reference.
- Payment success without verified provider confirmation.
- Payment success while Railway confirmation is uncertain.

Expected result: All invalid or unauthorized operations are rejected safely.

---

# 10. Performance Testing

Performance testing measures response time, stability, and system behavior under load.

Recommended tools:

- k6.
- Apache JMeter.

## 10.1 Performance Scenarios

Test:

- Homepage loading.
- Station search.
- Train search.
- User login.
- Booking creation.
- Booking history.
- Admin dashboard.

## 10.2 Initial Performance Targets

These are proposed engineering targets, not measured results or external provider guarantees.

| Metric | Initial Target |
|---|---|
| Simple API response | Under 500 ms at the 95th percentile |
| Database query | Under 200 ms for typical indexed queries |
| Frontend initial load | Under 3 seconds on the agreed test profile |
| Error rate under expected load | Below 1% |
| Concurrent users | Define and test against an agreed workload |

External Railway and payment-provider response times must be measured separately.

## 10.3 Load Testing

Test the system under:

- Normal expected traffic.
- Increased concurrent requests.
- Peak search traffic.
- Repeated booking requests.
- Delayed external API responses.

Do not use production booking or payment endpoints for unauthorized load testing.

---

# 11. User Acceptance Testing (UAT)

UAT verifies whether the application meets business and user requirements.

Test participants may include:

- Passenger representatives.
- Project owner.
- Administrators.
- QA testers.

## 11.1 UAT Checklist

- [ ] Registration works.
- [ ] Login works.
- [ ] Train search works.
- [ ] Search results are understandable.
- [ ] Booking workflow is clear.
- [ ] Passenger information is validated.
- [ ] Payment workflow is understandable.
- [ ] Booking status is accurate.
- [ ] Confirmed ticket information is accessible.
- [ ] Admin dashboard works.
- [ ] Unauthorized actions are blocked.
- [ ] Mobile interface works correctly.

---

# 12. Browser and Device Testing

Test the application on commonly used browsers:

- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.
- Safari, where available.

Test device categories:

- Android mobile.
- iPhone.
- Tablet.
- Laptop.
- Desktop.

Verify:

- Responsive layout.
- Navigation.
- Forms.
- Buttons.
- Tables.
- Dialogs.
- Payment redirects.
- Ticket printing.

---

# 13. Test Data Management

Testing must use controlled test data.

Requirements:

- Use separate test and production databases.
- Do not use real passenger information unnecessarily.
- Use sandbox payment transactions where available.
- Use mock Railway responses when authorized live access is unavailable.
- Remove or anonymize test data when appropriate.
- Never commit credentials or sensitive test data to source control.

Example test account:

```text
Email: passenger@example.com
Password: Use-a-test-only-password
Role: PASSENGER
```

The example is illustrative and must not be used as a production credential.

---

# 14. Bug Reporting and Tracking

Every discovered issue must be recorded.

## 14.1 Bug Report Format

| Field | Description |
|---|---|
| Bug ID | Unique issue identifier |
| Title | Short issue description |
| Module | Affected module |
| Severity | Critical, High, Medium, Low |
| Priority | Urgency of fixing |
| Steps to Reproduce | How to reproduce |
| Expected Result | Expected behavior |
| Actual Result | Observed behavior |
| Status | Open, In Progress, Fixed, Retested |

## 14.2 Bug Severity

| Severity | Description |
|---|---|
| Critical | Data loss, security breach, or major transaction failure |
| High | Core functionality unavailable |
| Medium | Feature works incorrectly in some cases |
| Low | Minor UI or usability issue |

---

# 15. Regression Testing

Regression testing must be performed after significant code changes.

Important regression areas:

- Authentication.
- Train search.
- Booking creation.
- Payment processing.
- Ticket issuance.
- Cancellation and refund.
- Admin permissions.
- Database consistency.

Existing functionality must continue to work after new changes.

---

# 16. Testing Tools

| Tool | Purpose |
|---|---|
| Vitest | Unit testing |
| React Testing Library | Frontend component testing |
| Node.js `node:test` | Backend unit tests without an additional dependency |
| Supertest | Express API testing |
| Postman | Manual API testing |
| Newman | Automated Postman collections |
| Playwright | End-to-end testing |
| k6 | Performance testing |
| Apache JMeter | Load testing |
| ESLint | Code quality |
| TypeScript | Static type checking |

Choose one primary unit-testing framework for each test environment to avoid unnecessary duplicate dependencies.

---

# 17. Testing Acceptance Criteria

The project can move toward production release when:

- Critical unit tests pass.
- Integration tests pass.
- Required API tests pass.
- Database integrity tests pass.
- Main E2E workflows pass.
- Security tests have no unresolved critical or high-severity issues.
- Performance targets are evaluated and accepted.
- UAT is approved.
- External integrations are validated using authorized credentials.
- No unresolved critical booking or payment defects remain.

---

# 18. Open Questions

1. Which real payment provider, if any, will be approved?
2. What is the expected peak concurrent user count?
3. Which browsers and devices are officially supported?
4. Who will approve User Acceptance Testing?
5. What performance targets are required for production?

---

# 19. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | 2026-12-01 | Initial testing plan |

---

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md](00-project-decisions.md).
