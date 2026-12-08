# 05. API Documentation
## Railway Ticket Booking System – Bangladesh Railway

**Document Version:** 1.0  
**Status:** Draft – Subject to Official API Integration Validation  
**API Version:** v1  
**Base Path:** `/api/v1`

---

## 1. Introduction

This document defines the proposed REST API contracts for the Railway Ticket Booking System.

The backend API will manage authentication, passenger profiles, train searches, bookings, payments, tickets, cancellations, refunds, and administrative operations.

### 1.1 Important Integration Notice

This documentation describes the proposed API of our own application backend.

It does not represent the official Bangladesh Railway API documentation.

The following integrations are separate:

- **Our Backend API:** Developed using Node.js and Express.js.
- **Bangladesh Railway API:** Official external railway data and booking integration.
- **Payment Gateway APIs:** bKash, Nagad, and SSLCommerz.

Actual Railway API endpoints, request formats, authentication requirements, and supported operations must be confirmed through authorized Bangladesh Railway documentation and access.

All request and response examples in this document are illustrative internal API contracts.

> **Implementation notice (December 5, 2026):** Sections 5–10 below preserve the original proposal and contain superseded references to official Railway data. The implemented application-managed search, booking, demo payment, ticket, cancellation, and refund contract is documented in **Section 22**. Where this document conflicts with Section 22, Section 22 is authoritative.

---

## 2. API Standards

### 2.1 Base URL

Development:

```text
http://localhost:5000/api/v1
```

Production:

```text
https://your-domain.com/api/v1
```

### 2.2 HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Create a resource or perform an action |
| PATCH | Partially update a resource |
| PUT | Replace a resource |
| DELETE | Delete a resource |

### 2.3 Content Type

```http
Content-Type: application/json
Accept: application/json
```

### 2.4 API Versioning

All application endpoints will use:

```text
/api/v1/
```

Future breaking changes should use a new API version.

---

## 3. Authentication

Authentication will use JWT.

Access tokens should be delivered through secure, HttpOnly cookies where practical. If Bearer tokens are used instead, clients must handle token storage securely.

### 3.1 Register

**Endpoint:**

```http
POST /api/v1/auth/register
```

**Access:** Public

Request:

```json
{
  "name": "Rahim Ahmed",
  "email": "rahim@example.com",
  "phone": "01XXXXXXXXX",
  "password": "StrongPassword123"
}
```

Response:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "userId": "USER_ID",
    "name": "Rahim Ahmed",
    "email": "rahim@example.com",
    "role": "PASSENGER"
  }
}
```

### 3.2 Login

**Endpoint:**

```http
POST /api/v1/auth/login
```

**Access:** Public

Request:

```json
{
  "email": "rahim@example.com",
  "password": "StrongPassword123"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "USER_ID",
      "name": "Rahim Ahmed",
      "role": "PASSENGER"
    }
  }
}
```

The access token is delivered using the configured secure authentication mechanism.

### 3.3 Logout

```http
POST /api/v1/auth/logout
```

**Access:** Authenticated user

Response:

```json
{
  "success": true,
  "message": "Logout successful"
}
```

The server clears the authentication cookie or invalidates the relevant refresh session.

### 3.4 Refresh Token

```http
POST /api/v1/auth/refresh
```

**Access:** Valid refresh session

Response:

```json
{
  "success": true,
  "message": "Token refreshed successfully"
}
```

### 3.5 Get Current User

```http
GET /api/v1/auth/me
```

**Access:** Authenticated user

Response:

```json
{
  "success": true,
  "data": {
    "id": "USER_ID",
    "name": "Rahim Ahmed",
    "email": "rahim@example.com",
    "role": "PASSENGER"
  }
}
```

---

## 4. User Profile API

### 4.1 Get Profile

```http
GET /api/v1/users/me
```

**Access:** Authenticated user

### 4.2 Update Profile

```http
PATCH /api/v1/users/me
```

Request:

```json
{
  "name": "Rahim Ahmed",
  "phone": "01XXXXXXXXX"
}
```

### 4.3 Change Password

```http
PATCH /api/v1/users/change-password
```

Request:

```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

---

## 5. Railway Search API

> **Superseded:** The implemented search endpoints read application-managed data and are documented in Section 22.1. No Bangladesh Railway integration is used.

The original proposal below described a future authorized-railway integration.

### 5.1 Get Stations

```http
GET /api/v1/railway/stations
```

Optional query parameters:

```text
?search=Dhaka&page=1&limit=10
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "STATION_ID",
      "name": "Dhaka",
      "code": "STATION_CODE"
    }
  ]
}
```

Station identifiers and codes must come from an authorized railway data source.

### 5.2 Search Trains

```http
GET /api/v1/railway/trains/search
```

Query parameters:

```text
fromStation=SOURCE_ID
toStation=DESTINATION_ID
journeyDate=2026-12-15
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "trainId": "TRAIN_ID",
      "trainName": "TRAIN_NAME",
      "departureTime": "08:00",
      "arrivalTime": "14:00",
      "availableClasses": []
    }
  ]
}
```

Train information must be mapped from the official source. The example does not imply that these fields or values are currently available.

### 5.3 Get Train Details

```http
GET /api/v1/railway/trains/:trainId
```

**Access:** Public

### 5.4 Check Seat Availability

```http
GET /api/v1/railway/availability
```

Query parameters:

```text
trainId=TRAIN_ID
fromStation=SOURCE_ID
toStation=DESTINATION_ID
journeyDate=2026-12-15
classCode=CLASS_CODE
```

**Important:** Availability must be confirmed through the authorized railway source. Cached information must not be treated as authoritative.

### 5.5 Get Fare Information

```http
GET /api/v1/railway/fares
```

Query parameters:

```text
trainId=TRAIN_ID
fromStation=SOURCE_ID
toStation=DESTINATION_ID
classCode=CLASS_CODE
```

Fare values must be obtained from an authorized railway source.

---

## 6. Booking API

> **Superseded:** The implemented booking contract uses `scheduleId`, atomic segment seat holds, and a 15-minute demo-payment window. See Section 22.2.

### 6.1 Create Booking

```http
POST /api/v1/bookings
```

**Access:** Authenticated passenger

Request:

```json
{
  "trainId": "TRAIN_ID",
  "fromStation": "SOURCE_ID",
  "toStation": "DESTINATION_ID",
  "journeyDate": "2026-12-15",
  "classCode": "CLASS_CODE",
  "passengers": [
    {
      "name": "Rahim Ahmed",
      "age": 25,
      "gender": "MALE"
    }
  ]
}
```

Recommended header:

```http
Idempotency-Key: UNIQUE_REQUEST_KEY
```

Response:

```json
{
  "success": true,
  "message": "Booking request created",
  "data": {
    "bookingId": "BOOKING_ID",
    "status": "PENDING",
    "paymentStatus": "PENDING"
  }
}
```

**Important booking rules:**

- Validate the journey and passenger information.
- Recheck availability through the official Railway integration.
- Prevent duplicate booking requests using idempotency.
- Temporary seat reservation is allowed only if supported by the official Railway API.
- Confirm a booking only after receiving and validating official Railway confirmation.
- Payment success alone does not mean the railway ticket is confirmed.

### 6.2 Get Booking Details

```http
GET /api/v1/bookings/:bookingId
```

**Access:** Booking owner or authorized administrator

### 6.3 Get My Bookings

```http
GET /api/v1/bookings/my-bookings
```

Optional query:

```text
?page=1&limit=10&status=CONFIRMED
```

### 6.4 Reconcile Booking Status

```http
POST /api/v1/bookings/:bookingId/reconcile
```

**Access:** Authorized internal service or administrator

This endpoint checks an uncertain booking state against the official railway source, if the source provides the necessary capability.

---

## 7. Passenger API

> **Implementation note:** Saved passengers are stored per authenticated user and are not booking-specific. The implemented endpoints are documented in Section 22.2.

### 7.1 Add Passenger

```http
POST /api/v1/passengers
```

Request:

```json
{
  "name": "Rahim Ahmed",
  "age": 25,
  "gender": "MALE"
}
```

### 7.2 Get Saved Passengers

```http
GET /api/v1/passengers
```

### 7.3 Update Passenger

```http
PATCH /api/v1/passengers/:passengerId
```

### 7.4 Delete Passenger

```http
DELETE /api/v1/passengers/:passengerId
```

Passenger identity requirements must follow the official Railway rules.

---

## 8. Payment API

> **Superseded:** Only the clearly labeled `DEMO` provider is implemented. Demo initiation, confirmation, failure, and ticket issuance are documented in Section 22.3. Real bKash, Nagad, or SSLCommerz integration remains future work.

The original proposal listed these providers:

- bKash
- Nagad
- SSLCommerz

The backend will integrate with the respective authorized merchant APIs.

### 8.1 Initiate Payment

```http
POST /api/v1/payments/initiate
```

Request:

```json
{
  "bookingId": "BOOKING_ID",
  "provider": "BKASH"
}
```

Response:

```json
{
  "success": true,
  "message": "Payment initiated",
  "data": {
    "paymentId": "PAYMENT_ID",
    "status": "PENDING",
    "redirectUrl": "PROVIDER_CHECKOUT_URL"
  }
}
```

The actual checkout response depends on the selected payment provider.

### 8.2 Payment Return

```http
GET /api/v1/payments/return
```

This endpoint handles the customer's return from the payment gateway.

A browser redirect must not be considered proof of successful payment.

### 8.3 Payment Callback / Webhook

```http
POST /api/v1/payments/webhook/:provider
```

**Access:** Payment provider server, verified using the provider's documented authentication/signature mechanism.

The backend must:

- Verify the callback or webhook.
- Validate the transaction with the provider when required.
- Reject duplicate or invalid notifications.
- Store transaction references.
- Update payment status safely.
- Trigger the booking confirmation workflow only after payment verification and successful Railway confirmation.

### 8.4 Verify Payment

```http
POST /api/v1/payments/:paymentId/verify
```

**Access:** Authorized internal service or administrator

### 8.5 Get Payment Details

```http
GET /api/v1/payments/:paymentId
```

**Access:** Payment owner or authorized administrator

### 8.6 Payment Status

Possible statuses:

```text
INITIATED
PENDING
PROCESSING
SUCCESS
FAILED
CANCELLED
REFUNDED
RECONCILIATION_REQUIRED
```

---

## 9. Ticket API

> **Superseded:** Tickets are issued by this application after demo payment verification. They are not official railway tickets. See Section 22.4.

### 9.1 Get Ticket Details

```http
GET /api/v1/tickets/:ticketId
```

**Access:** Ticket owner or authorized administrator

Response:

```json
{
  "success": true,
  "data": {
    "ticketId": "TICKET_ID",
    "bookingId": "BOOKING_ID",
    "status": "ISSUED",
    "trainName": "TRAIN_NAME",
    "journeyDate": "2026-12-15",
    "fromStation": "SOURCE_NAME",
    "toStation": "DESTINATION_NAME"
  }
}
```

The ticket's authoritative reference and actual fields must follow the official Railway response.

### 9.2 Get Ticket by Booking

```http
GET /api/v1/tickets/booking/:bookingId
```

Ticket issuance must depend on official Railway confirmation.

---

## 10. Cancellation and Refund API

> **Superseded:** The implemented cancellation policy allows confirmed bookings to be cancelled before departure, releases seats, cancels the application ticket, and immediately completes a full demo refund. See Section 22.5 and [12-booking-payment-policy.md](12-booking-payment-policy.md).

The original proposal below was conditional on official railway support.

### 10.1 Request Cancellation

```http
POST /api/v1/cancellations
```

Request:

```json
{
  "bookingId": "BOOKING_ID",
  "reason": "Journey plan changed"
}
```

Response:

```json
{
  "success": true,
  "message": "Cancellation request submitted",
  "data": {
    "cancellationId": "CANCELLATION_ID",
    "status": "REQUESTED"
  }
}
```

### 10.2 Get Cancellation Status

```http
GET /api/v1/cancellations/:cancellationId
```

### 10.3 Get Refund Status

```http
GET /api/v1/refunds/:refundId
```

### 10.4 Refund Processing

Refunds must follow the actual Railway and payment-provider policies.

The system must not calculate or promise a refund amount using an invented policy.

---

## 11. Admin API

Admin endpoints require a valid session and role-based authorization. Master-data write operations also require a trusted request origin. Every successful mutation is written to the administrative audit log.

### 11.1 Users

#### List Users

```http
GET /api/v1/admin/users
```

Optional query parameters: `q` (name, email, or phone), `role`, `status`.

**Access:** ADMIN, SUPER_ADMIN

#### Update User Status

```http
PATCH /api/v1/admin/users/:userId/status
```

Request:

```json
{
  "status": "ACTIVE"
}
```

Allowed values: `ACTIVE`, `INACTIVE`, `SUSPENDED`.

**Access:** ADMIN, SUPER_ADMIN. Administrators cannot change their own status, and only a Super Admin can modify a Super Admin account.

#### Update User Role

```http
PATCH /api/v1/admin/users/:userId/role
```

Request:

```json
{
  "role": "ADMIN"
}
```

Allowed values: `PASSENGER`, `ADMIN`, `SUPER_ADMIN`.

**Access:** SUPER_ADMIN. A user cannot change their own role, and the last Super Admin cannot be demoted.

### 11.2 Railway Master Data

All master-data resources use the same CRUD shape.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/{resource}` | List records |
| POST | `/api/v1/admin/{resource}` | Create a record |
| GET | `/api/v1/admin/{resource}/:id` | Read a record |
| PATCH | `/api/v1/admin/{resource}/:id` | Update a record |
| DELETE | `/api/v1/admin/{resource}/:id` | Delete a record |

Supported resources: `stations`, `trains`, `routes`, `schedules`, `coaches`, `seats`, `fares`.

**Access:** ADMIN, SUPER_ADMIN

#### Station Payload

```json
{
  "name": "Dhaka Kamalapur",
  "code": "DHK",
  "city": "Dhaka",
  "isActive": true
}
```

#### Train Payload

```json
{
  "name": "Subarna Express",
  "number": "701",
  "type": "INTERCITY",
  "isActive": true
}
```

Train types: `INTERCITY`, `MAIL_EXPRESS`, `EXPRESS`, `LOCAL`, `COMMUTER`.

#### Route Payload

```json
{
  "name": "Dhaka - Chattogram",
  "code": "DHK-CTG",
  "stops": [
    {
      "station": "stationObjectId",
      "sequence": 1,
      "distanceKm": 0,
      "arrivalOffsetMinutes": 0,
      "departureOffsetMinutes": 0
    },
    {
      "station": "stationObjectId",
      "sequence": 2,
      "distanceKm": 264,
      "arrivalOffsetMinutes": 300,
      "departureOffsetMinutes": 300
    }
  ],
  "isActive": true
}
```

A route requires at least two stops. Sequences are consecutive from 1, stations cannot repeat, and distance and arrival offsets must not decrease.

#### Schedule Payload

```json
{
  "train": "trainObjectId",
  "route": "routeObjectId",
  "departureTime": "07:00",
  "daysOfWeek": [0, 1, 2, 3, 4, 5, 6],
  "isActive": true
}
```

Days use 0 (Sunday) through 6 (Saturday). The combination of train, route, and departure time is unique.

#### Coach Payload

```json
{
  "train": "trainObjectId",
  "number": "KA-1",
  "class": "SNIGDHA",
  "seatCount": 60,
  "isActive": true
}
```

Coach classes: `AC_BERTH`, `AC_SEAT`, `SNIGDHA`, `F_BERTH`, `F_SEAT`, `SHOVAN`, `SHULOV`.

Creating a coach generates its numbered seats. Reducing the seat count removes the highest-numbered generated seats.

#### Seat Payload

```json
{
  "coach": "coachObjectId",
  "number": "61",
  "isActive": true
}
```

#### Fare Payload

```json
{
  "route": "routeObjectId",
  "class": "SNIGDHA",
  "amount": 450,
  "currency": "BDT",
  "isActive": true
}
```

A fare is unique per route and class.

List responses return `{ "status": "ok", "data": [...] }`. Single-record responses return the record under `data`. Validation errors use `400 VALIDATION_ERROR`; duplicate unique values use `409 DUPLICATE_RESOURCE`; records referenced by other records cannot be deleted and return `409` with a descriptive code.

### 11.3 Get Audit Logs

```http
GET /api/v1/admin/audit-logs
```

**Access:** SUPER_ADMIN

Returns the latest 200 administrative actions, including the actor, action, resource, summary, request identifier, and timestamp.

### 11.4 Get Reports

```http
GET /api/v1/admin/reports
```

**Access:** ADMIN, SUPER_ADMIN

Reports must use verified application records and clearly distinguish pending or unreconciled transactions. The current implementation returns counts for users, stations, trains, routes, schedules, coaches, seats, and fares.

---

## 12. Role-Based Access Control

| Feature | Guest | Passenger | Admin | Super Admin |
|---|---:|---:|---:|---:|
| Search trains | Yes | Yes | Yes | Yes |
| Check availability | Yes | Yes | Yes | Yes |
| Register / Login | Yes | Yes | Yes | Yes |
| Manage own profile | No | Yes | Yes | Yes |
| Create booking | No | Yes | No | No |
| View own bookings | No | Yes | No | No |
| Make payment | No | Yes | No | No |
| View own tickets | No | Yes | No | No |
| Manage users | No | No | Yes | Yes |
| View all bookings | No | No | Yes | Yes |
| View payment records | No | No | Yes | Yes |
| View audit logs | No | No | No | Yes |
| Manage system settings | No | No | Limited | Yes |

All access restrictions must also be enforced on the backend, not only in the frontend.

---

## 13. Standard API Response

### 13.1 Success Response

```json
{
  "success": true,
  "message": "Request successful",
  "data": {}
}
```

### 13.2 Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

### 13.3 Paginated Response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 100,
    "totalPages": 10
  }
}
```

---

## 14. HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 202 | Accepted for processing |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource Not Found |
| 409 | Conflict |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
| 502 | External service returned an invalid or unsuccessful response |
| 503 | Service Unavailable |
| 504 | External service timeout |

---

## 15. Common Error Codes

| Error Code | Description |
|---|---|
| VALIDATION_ERROR | Invalid request data |
| AUTH_REQUIRED | Authentication required |
| INVALID_CREDENTIALS | Invalid login credentials |
| ACCESS_DENIED | Insufficient permission |
| RESOURCE_NOT_FOUND | Requested resource not found |
| DUPLICATE_REQUEST | Duplicate idempotency request |
| SEAT_UNAVAILABLE | Official source reports no availability |
| RAILWAY_SERVICE_ERROR | Railway integration failed |
| PAYMENT_FAILED | Payment was unsuccessful |
| PAYMENT_PENDING | Payment is still processing |
| PAYMENT_VERIFICATION_FAILED | Payment verification failed |
| BOOKING_FAILED | Booking operation failed |
| BOOKING_RECONCILIATION_REQUIRED | Booking status is uncertain |
| RATE_LIMIT_EXCEEDED | Too many requests |

---

## 16. API Validation Rules

The backend must validate:

- Required fields.
- Email format.
- Phone number format.
- Non-empty passwords; no minimum-length or character-composition rules.
- Valid MongoDB identifiers.
- Journey date and station identifiers.
- Source and destination must be different.
- Passenger information.
- Booking ownership.
- Payment provider.
- Payment transaction references.
- User role and permissions.

All external responses must be validated before they are stored or used.

---

## 17. Security Requirements

The API must implement:

1. JWT authentication.
2. Role-Based Access Control (RBAC).
3. Password hashing using bcrypt or an approved password-hashing algorithm.
4. Secure HttpOnly cookies where cookie-based authentication is used.
5. HTTPS in production.
6. Request validation and sanitization.
7. Rate limiting.
8. CORS configuration.
9. Secure environment variables.
10. Payment webhook signature verification.
11. Idempotency for payment and booking requests.
12. Audit logging for sensitive administrative operations.
13. Protection against unauthorized data access.
14. No logging of passwords, secrets, or full payment credentials.

---

## 18. Idempotency and Concurrency

Booking and payment requests may be retried because of network failures.

The system must:

- Use idempotency keys for sensitive operations.
- Prevent duplicate payment initiation.
- Process duplicate payment callbacks safely.
- Track external transaction references.
- Use atomic database updates where appropriate.
- Avoid assuming MongoDB transactions can include external Railway or payment operations.
- Reconcile uncertain states instead of automatically marking them successful or failed.

---

## 19. External Integration Dependencies

| Integration | Purpose | Dependency |
|---|---|---|
| Bangladesh Railway | Train search, availability, booking, ticket operations | Official API access and documentation |
| bKash | Payment processing | Merchant credentials and API documentation |
| Nagad | Payment processing | Merchant credentials and API documentation |
| SSLCommerz | Payment processing | Merchant credentials and API documentation |

### Important Open Questions

1. Does Bangladesh Railway provide authorized API access to this application?
2. Which Railway operations are officially supported?
3. Does the API support seat availability by journey segment?
4. Does it support booking creation and ticket issuance?
5. Does it support cancellation and refund operations?
6. What are the official passenger identity requirements?
7. Which payment gateway merchant credentials will be provided?
8. What are the official cancellation and refund rules?
9. What are the permitted caching and data-retention rules?

These questions must be resolved before production integration.

---

## 20. API Documentation Maintenance

All API changes must be documented.

Before changing an endpoint, verify:

- Frontend compatibility.
- Backend compatibility.
- Database impact.
- Authentication and authorization.
- External integration impact.
- Error handling.
- Testing requirements.

An OpenAPI/Swagger specification should be maintained as the implementation becomes stable.

---

## 21. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | 2026-12-01 | Initial proposed API documentation |

---

## 22. Implemented Application-Managed API Contract (December 5, 2026)

This section describes the API that is actually implemented. It supersedes conflicting material in Sections 5–10. The application database is authoritative; no Bangladesh Railway API is used.

### 22.0 Response envelope and authentication

Success responses:

```json
{
  "status": "ok",
  "data": {}
}
```

Error responses:

```json
{
  "status": "error",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "issues": [
      { "path": "journeyDate", "message": "Journey date cannot be in the past" }
    ]
  }
}
```

Protected endpoints use the application session cookie (Better Auth session or the signed `railway_access` cookie). Mutating passenger endpoints also validate the request origin.

#### Password recovery

```http
POST /api/v1/auth/password/forgot
Content-Type: application/json

{ "email": "passenger@example.com" }
```

Always returns the same generic success message for a valid email address so account existence is not disclosed. When Resend is configured (`RESEND_API_KEY` and `EMAIL_FROM`), the account service emails a one-time reset link that expires after one hour. Production returns `PASSWORD_RESET_UNAVAILABLE` when email delivery is not configured.

```http
POST /api/v1/auth/password/reset
Content-Type: application/json

{ "token": "<one-time-token>", "newPassword": "new-password" }
```

The token is single-use. An expired or already-used token returns `INVALID_RESET_TOKEN`.

### 22.1 Public railway search

#### List stations

```http
GET /api/v1/railway/stations?search=Dhaka&page=1&limit=20
```

Returns active stations as `data: [{ id, name, code, city }]`. `limit` is capped at 50.

#### Search services

```http
GET /api/v1/railway/trains/search?fromStation=SOURCE_ID&toStation=DESTINATION_ID&journeyDate=2026-12-15
```

Returns one entry per operating schedule. The same train may appear more than once with different schedules.

```json
{
  "status": "ok",
  "data": [
    {
      "scheduleId": "SCHEDULE_ID",
      "trainId": "TRAIN_ID",
      "trainName": "Subarna Express",
      "trainNumber": "701",
      "trainType": "INTERCITY",
      "routeId": "ROUTE_ID",
      "routeName": "Dhaka - Chattogram",
      "routeCode": "DHK-CTG",
      "fromStation": { "id": "SOURCE_ID", "name": "Dhaka", "code": "DHK" },
      "toStation": { "id": "DESTINATION_ID", "name": "Chattogram", "code": "CTG" },
      "journeyDate": "2026-12-15",
      "departureTime": "07:00",
      "arrivalTime": "12:30",
      "departureDayOffset": 0,
      "arrivalDayOffset": 0,
      "duration": "5h 30m",
      "durationMinutes": 330,
      "distanceKm": 320,
      "classes": [
        {
          "class": "AC_SEAT",
          "baseFare": 1000,
          "fare": 1000,
          "availableSeats": 10,
          "coachCount": 1,
          "currency": "BDT",
          "seats": []
        }
      ],
      "availableClasses": ["AC_SEAT"],
      "lowestFare": 1000
    }
  ]
}
```

Rules:

- The journey date must use `YYYY-MM-DD`, cannot be in the past, and the departure time for that date must still be in the future.
- The stations must be different and must appear in origin-to-destination order on the route.
- Fares are prorated by travelled distance from the admin-configured route/class fare.
- `classes` includes configured classes even when sold out; `availableClasses` includes only classes with available seats.
- Seat candidate arrays may be included for availability views.

#### Schedule details

```http
GET /api/v1/railway/schedules/:scheduleId?fromStation=SOURCE_ID&toStation=DESTINATION_ID&journeyDate=2026-12-15
```

Returns the same service fields as search plus `stops`, which lists station, sequence, distance, and arrival/departure offsets.

#### Availability

```http
GET /api/v1/railway/availability?scheduleId=SCHEDULE_ID&fromStation=SOURCE_ID&toStation=DESTINATION_ID&journeyDate=2026-12-15&classCode=AC_SEAT
```

Returns:

```json
{
  "status": "ok",
  "data": {
    "scheduleId": "SCHEDULE_ID",
    "journeyDate": "2026-12-15",
    "classes": [
      {
        "class": "AC_SEAT",
        "baseFare": 1000,
        "fare": 1000,
        "availableSeats": 10,
        "coachCount": 1,
        "currency": "BDT",
        "seats": [
          {
            "seatId": "SEAT_ID",
            "coachId": "COACH_ID",
            "coachNumber": "KA-1",
            "seatNumber": "1",
            "class": "AC_SEAT"
          }
        ]
      }
    ]
  }
}
```

Availability is calculated for the requested segment. A seat is available when none of the journey's segments has an active hold or confirmed occupancy.

### 22.2 Bookings, history, and saved passengers

#### Create booking

```http
POST /api/v1/bookings
Idempotency-Key: 8f04de0a-...
Content-Type: application/json
```

**Access:** authenticated `PASSENGER`.

```json
{
  "scheduleId": "SCHEDULE_ID",
  "fromStation": "SOURCE_ID",
  "toStation": "DESTINATION_ID",
  "journeyDate": "2026-12-15",
  "classCode": "AC_SEAT",
  "passengers": [
    { "name": "Rahim Ahmed", "age": 25, "gender": "MALE" },
    { "name": "Karim Ahmed", "age": 22, "gender": "MALE" }
  ]
}
```

- Between 1 and 6 passengers.
- The header is required and must match `[A-Za-z0-9._:-]{8,120}`.
- The same user and idempotency key return the existing booking rather than creating another.
- Seats are allocated atomically per route segment. If all required seats cannot be held, the request fails with `409 SEAT_UNAVAILABLE` and any partial holds are released.
- The response is `201` with the booking document, `bookingId`, `status: "PENDING"`, `paymentStatus: "PENDING"`, and an `expiresAt` seat-hold deadline 15 minutes in the future.

Booking statuses: `PENDING`, `CONFIRMED`, `FAILED`, `CANCELLED`, `EXPIRED`, `RECONCILIATION_REQUIRED`.

#### List my bookings

```http
GET /api/v1/bookings/my-bookings?page=1&limit=10&status=CONFIRMED
```

**Access:** authenticated user. Returns `{ bookings, pagination }`. Each booking includes `ticketId`, `ticketReference`, and `ticketStatus` when a ticket exists. Expired holds are released before listing.

#### Get booking

```http
GET /api/v1/bookings/:bookingId
```

**Access:** booking owner or administrator. Returns the booking, its `payments`, `ticket`, `ticketId`, `cancellation`, and `paymentDeadline`.

#### Saved passengers

```http
GET    /api/v1/passengers
POST   /api/v1/passengers
PATCH  /api/v1/passengers/:id
DELETE /api/v1/passengers/:id
```

**Access:** authenticated user; records are scoped to the current user.

```json
{
  "name": "Rahim Ahmed",
  "age": 25,
  "gender": "MALE"
}
```

Gender values: `MALE`, `FEMALE`, `OTHER`. Saved passengers do not reserve seats.

### 22.3 Demo payments

The only implemented provider is `DEMO`. No real money moves. API responses include `mode: "DEMO"` and a notice stating that the payment is a demo.

#### Initiate demo payment

```http
POST /api/v1/payments
Content-Type: application/json
```

**Access:** booking owner.

```json
{
  "bookingId": "BOOKING_ID"
}
```

Returns `201` with `payment`, `paymentId`, `bookingId`, `mode: "DEMO"`, and `notice`. If a pending demo payment already exists for the booking, it is reused. The booking must be `PENDING`.

#### Confirm demo payment

```http
POST /api/v1/payments/:paymentId/demo/confirm
```

**Access:** payment owner or administrator.

A successful confirmation:

- verifies the booking has not expired;
- atomically changes the booking to `CONFIRMED` and payment status to `PAID`;
- locks the seat occupancy entries;
- issues one application ticket.

Returns the payment, confirmed booking, `ticket`, and `ticketId`. Retrying after success is safe and returns the existing ticket.

#### Fail demo payment

```http
POST /api/v1/payments/:paymentId/demo/fail
Content-Type: application/json
```

```json
{ "reason": "Passenger declined the demo payment" }
```

**Access:** payment owner. The payment becomes `FAILED`; the booking remains `PENDING` until its hold expires, so another demo payment can be attempted.

#### Get payment

```http
GET /api/v1/payments/:paymentId
```

**Access:** payment owner or administrator. Returns the payment, related ticket, and demo notice.

Payment statuses: `INITIATED`, `PENDING`, `PROCESSING`, `SUCCESS`, `FAILED`, `CANCELLED`, `REFUNDED`, `RECONCILIATION_REQUIRED`.

### 22.4 Application tickets

```http
GET /api/v1/tickets/:ticketId
GET /api/v1/tickets/booking/:bookingId
```

**Access:** ticket owner or administrator.

A ticket is issued only for a confirmed booking and contains snapshots of train, route, journey date, times, class, passengers, coach/seat assignments, and amount. Ticket statuses: `ISSUED`, `CANCELLED`.

These are application-issued tickets, not official Bangladesh Railway tickets.

### 22.5 Cancellations and refunds

#### Cancel a confirmed booking

```http
POST /api/v1/cancellations
Content-Type: application/json
```

**Access:** booking owner.

```json
{
  "bookingId": "BOOKING_ID",
  "reason": "Journey plan changed"
}
```

Rules:

- The booking must be `CONFIRMED`.
- The scheduled departure must be in the future.
- The booking becomes `CANCELLED`; seats are released and the ticket becomes `CANCELLED`.
- A successful demo payment is refunded in full immediately. The booking payment status becomes `REFUNDED`.
- A cancellation is stored once per booking.

Returns `cancellation`, `refund`, `ticket`, and the policy text.

#### Cancellation history

```http
GET /api/v1/cancellations/my-cancellations
GET /api/v1/cancellations/:cancellationId
```

**Access:** authenticated user; owner or administrator for the detail route.

#### Refund history

```http
GET /api/v1/refunds/my-refunds
```

**Access:** authenticated user. Returns the current user's refund records.

### 22.6 Admin booking and payment views

All routes require `ADMIN` or `SUPER_ADMIN`.

| Method | Path | Query | Purpose |
|---|---|---|---|
| GET | `/api/v1/admin/bookings` | `q`, `status`, `limit` | List bookings with `passengerName` and `passengerCount` |
| GET | `/api/v1/admin/bookings/:id` | — | Read one booking |
| GET | `/api/v1/admin/payments` | `q`, `status`, `limit` | List payment records |
| GET | `/api/v1/admin/payments/:id` | — | Read one payment |
| GET | `/api/v1/admin/cancellations` | `q`, `status`, `limit` | List cancellations with related refund |
| GET | `/api/v1/admin/refunds` | `q`, `status`, `limit` | List refund records |

`/api/v1/admin/reports` now also returns `totalBookings`, `confirmedBookings`, `cancelledBookings`, `successfulPayments`, `totalRefunds`, and `refundedAmount` (BDT).

### 22.7 Relevant error codes

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `INVALID_JOURNEY_DATE` | 400 | Journey date is not `YYYY-MM-DD` |
| `JOURNEY_DATE_IN_PAST` | 400 | Journey date is before today in Dhaka |
| `INVALID_SEGMENT` | 400 | Stations are not in route order |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | Booking idempotency key missing or invalid |
| `SCHEDULE_NOT_FOUND` | 404 | Schedule does not exist |
| `BOOKING_NOT_FOUND` | 404 | Booking does not exist |
| `PAYMENT_NOT_FOUND` | 404 | Payment does not exist |
| `TICKET_NOT_FOUND` | 404 | Ticket does not exist |
| `FORBIDDEN` | 403 | Caller does not own the record |
| `SEAT_UNAVAILABLE` | 409 | Overlapping seats are already held or sold |
| `CLASS_NOT_AVAILABLE` | 409 | Class is not configured for the service |
| `BOOKING_EXPIRED` | 409 | Seat hold expired before payment |
| `BOOKING_NOT_PAYABLE` | 409 | Booking status does not allow payment |
| `BOOKING_ALREADY_CONFIRMED` | 409 | Booking is already paid |
| `PAYMENT_NOT_CONFIRMABLE` | 409 | Payment status cannot be confirmed |
| `BOOKING_NOT_CANCELLABLE` | 409 | Booking is not confirmed or cannot be cancelled |
| `DEPARTURE_PASSED` | 409 | Journey has already departed |
| `LIVE_PAYMENT_NOT_SUPPORTED` | 400 | Only demo payments are implemented |

For full fare, hold, payment, ticket, and cancellation rules, see [12-booking-payment-policy.md](12-booking-payment-policy.md).

---

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).
