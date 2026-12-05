# Database Design Document
# Railway Ticket Booking System â€“ Bangladesh Railway

| Document Information | Details |
|---|---|
| Document ID | DOC-004 |
| Project Name | Railway Ticket Booking System |
| Database | MongoDB |
| ODM | Mongoose |
| Backend | Node.js + Express.js + TypeScript |
| Version | 1.0 |
| Status | Draft |
| Last Updated | December 2026 |

---

# 1. Introduction

## 1.1 Purpose

This document defines the database architecture and data structures for the Railway Ticket Booking System.

It describes:
- Database collections
- Document structures
- Field definitions
- Data types
- Validation rules
- Relationships
- Indexing strategy
- Data integrity
- Security considerations
- Data retention

## 1.2 Database Objectives

| ID | Objective | Description |
|---|---|---|
| DB-OBJ-001 | Data Integrity | Maintain accurate application records |
| DB-OBJ-002 | Consistency | Prevent inconsistent booking and payment records |
| DB-OBJ-003 | Performance | Optimize frequently used queries |
| DB-OBJ-004 | Security | Protect personal and transaction information |
| DB-OBJ-005 | Scalability | Support future application growth |
| DB-OBJ-006 | Reliability | Maintain traceable booking and payment history |

## 1.3 Database Technology

| Technology | Purpose |
|---|---|
| MongoDB | NoSQL database |
| Mongoose | Schema modeling and validation |
| MongoDB Atlas | Proposed managed database hosting |
| MongoDB Transactions | Multi-document consistency where supported |

---

# 2. Database Architecture

## 2.1 Collection Overview

The application will use the following primary collections.

| Collection | Description |
|---|---|
| users | User account information |
| stations | Application-managed station master data |
| trains | Application-managed train master data |
| routes | Ordered station stops, distances, and travel offsets |
| schedules | Train runs on a route with departure time and operating days |
| coaches | Coach composition and class capacity per train |
| seats | Individual seats generated from coach capacity |
| fares | Application-configured fare per route and class |
| bookings | Booking records |
| passengers | Passenger information |
| payments | Payment transactions |
| tickets | Confirmed ticket records |
| cancellations | Cancellation requests and results |
| refunds | Refund records |
| notifications | User notifications |
| auditLogs | Important system activity |
| systemSettings | One-time bootstrap locks and system configuration |
| railwaySyncLogs | External railway API synchronization history (not used in the current project direction) |

All railway master data is application-managed. Train, station, route, schedule, coach, seat, and fare availability are stored in this database and are not retrieved from Bangladesh Railway systems.

---

# 3. Collection Design

## 3.1 Users Collection

**Collection:** `users`

**Purpose:** Store registered passenger and administrative account information.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique user ID |
| name | String | Yes | Full name |
| email | String | Conditional | Email address |
| phone | String | Conditional | Phone number |
| passwordHash | String | Yes | Hashed password |
| role | String | Yes | User role |
| status | String | Yes | Account status |
| emailVerified | Boolean | Yes | Email verification status |
| phoneVerified | Boolean | Yes | Phone verification status |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update timestamp |

### Role Values

- PASSENGER
- ADMIN
- SUPER_ADMIN

### Status Values

- ACTIVE
- INACTIVE
- SUSPENDED

### Validation Rules

- Name must not be empty.
- At least one approved login identifier must be provided.
- Email must be unique when provided.
- Phone must be unique when provided.
- Password must be stored as a secure hash.
- Role must be validated on the backend.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| email | Unique, partial | Prevent duplicate emails |
| phone | Unique, partial | Prevent duplicate phone numbers |
| role | Normal | Filter users by role |
| status | Normal | Filter account status |

---

## 3.2 Bookings Collection

**Collection:** `bookings`

**Purpose:** Store booking requests and their lifecycle status.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Booking ID |
| bookingReference | String | Yes | Unique internal reference |
| userId | ObjectId | Yes | Reference to user |
| railwayBookingReference | String | Conditional | Official railway reference |
| trainId | String | Yes | Official train identifier |
| trainName | String | No | Display snapshot |
| fromStationId | String | Yes | Origin station identifier |
| toStationId | String | Yes | Destination station identifier |
| journeyDate | Date | Yes | Journey date |
| travelClass | String | Yes | Selected class |
| passengerCount | Number | Yes | Passenger quantity |
| fareAmount | Number | Conditional | Authoritative fare snapshot |
| currency | String | Yes | Currency code |
| bookingStatus | String | Yes | Booking lifecycle status |
| paymentStatus | String | Yes | Payment lifecycle status |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update timestamp |

### Booking Status

- INITIATED
- PENDING
- CONFIRMED
- FAILED
- CANCELLED
- EXPIRED
- RECONCILIATION_REQUIRED

### Payment Status

- NOT_REQUIRED
- PENDING
- PROCESSING
- PAID
- FAILED
- REFUND_PENDING
- PARTIALLY_REFUNDED
- REFUNDED
- RECONCILIATION_REQUIRED

### Important Rules

1. A booking must belong to a valid user.
2. Booking references must be unique.
3. Official booking references must be stored when returned.
4. Fare information must come from an authoritative source.
5. Booking confirmation requires official railway confirmation.
6. Payment success and booking confirmation must remain separate statuses.
7. Duplicate booking attempts must be handled safely.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| bookingReference | Unique | Booking lookup |
| userId + createdAt | Compound | User booking history |
| railwayBookingReference | Partial | Official reference lookup |
| bookingStatus + createdAt | Compound | Booking administration |

---

## 3.3 Passengers Collection

**Collection:** `passengers`

**Purpose:** Store passenger information associated with a booking.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Passenger record ID |
| bookingId | ObjectId | Yes | Related booking |
| fullName | String | Yes | Passenger name |
| age | Number | Conditional | Passenger age |
| gender | String | Conditional | Gender, if required |
| identificationType | String | Conditional | Approved identification type |
| identificationReference | String | Conditional | Protected identification reference |
| seatReference | String | Conditional | Official seat reference |
| ticketReference | String | Conditional | Official passenger ticket reference |
| createdAt | Date | Yes | Creation timestamp |

### Validation Rules

- Passenger must belong to a booking.
- Passenger count must match booking requirements.
- Required identification fields depend on official railway rules.
- Sensitive identification data must be protected.
- Do not assume a seat is confirmed until official confirmation is received.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| bookingId | Normal | Find booking passengers |
| ticketReference | Partial | Ticket lookup |

---

## 3.4 Payments Collection

**Collection:** `payments`

**Purpose:** Store payment transaction records for bKash, Nagad, and SSLCommerz.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Payment ID |
| bookingId | ObjectId | Yes | Related booking |
| userId | ObjectId | Yes | Paying user |
| transactionReference | String | Yes | Internal transaction reference |
| provider | String | Yes | Payment provider |
| providerTransactionId | String | Conditional | Provider transaction ID |
| amount | Number | Yes | Payment amount |
| currency | String | Yes | Currency code |
| paymentStatus | String | Yes | Payment status |
| verificationStatus | String | Yes | Verification status |
| initiatedAt | Date | Yes | Initiation time |
| verifiedAt | Date | No | Verification time |
| createdAt | Date | Yes | Creation timestamp |
| updatedAt | Date | Yes | Last update timestamp |

### Provider Values

- BKASH
- NAGAD
- SSLCOMMERZ

### Payment Status

- INITIATED
- PENDING
- PROCESSING
- SUCCESS
- FAILED
- CANCELLED
- REFUNDED
- RECONCILIATION_REQUIRED

### Verification Status

- NOT_VERIFIED
- PENDING
- VERIFIED
- REJECTED

### Validation Rules

- Payment must reference an existing booking.
- Amount must be greater than zero.
- Provider must be an approved provider.
- Transaction references must be unique.
- Provider transaction IDs must be unique where present.
- Payment success requires server-side verification.
- Duplicate callbacks must not create duplicate successful transactions.

### Indexes

| Index | Type | Purpose |
|---|---|---|
| transactionReference | Unique | Internal transaction lookup |
| bookingId + createdAt | Compound | Booking payment history |
| providerTransactionId | Partial, unique | Provider transaction lookup |
| paymentStatus + createdAt | Compound | Payment monitoring |

---

## 3.5 Tickets Collection

**Collection:** `tickets`

**Purpose:** Store official ticket references and confirmation information.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Internal ticket ID |
| bookingId | ObjectId | Yes | Related booking |
| userId | ObjectId | Yes | Ticket owner |
| railwayTicketReference | String | Conditional | Official ticket identifier |
| railwayBookingReference | String | Conditional | Official booking identifier |
| ticketStatus | String | Yes | Ticket status |
| issuedAt | Date | Conditional | Official issue time |
| journeyDate | Date | Yes | Journey date |
| ticketSnapshot | Object | Conditional | Approved ticket information |
| createdAt | Date | Yes | Record creation time |

### Ticket Status

- PENDING
- ISSUED
- CANCELLED
- EXPIRED
- FAILED

### Rules

- Ticket issuance requires official confirmation.
- Internal ticket IDs must not be represented as official ticket numbers.
- Ticket information must match the official railway response.
- Ticket access must be restricted to authorized users.

---

## 3.6 Cancellations Collection

**Collection:** `cancellations`

**Purpose:** Track ticket cancellation requests and official results.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Cancellation ID |
| bookingId | ObjectId | Yes | Related booking |
| ticketId | ObjectId | Conditional | Related ticket |
| userId | ObjectId | Yes | Requesting user |
| railwayCancellationReference | String | Conditional | Official reference |
| reason | String | No | Cancellation reason |
| status | String | Yes | Cancellation status |
| requestedAt | Date | Yes | Request time |
| processedAt | Date | No | Processing time |

### Cancellation Status

- REQUESTED
- PROCESSING
- APPROVED
- REJECTED
- COMPLETED
- FAILED

### Rules

Cancellation eligibility, deadlines, charges, and refund amounts must follow the applicable official railway policies.

---

## 3.7 Refunds Collection

**Collection:** `refunds`

**Purpose:** Track refund requests and provider or railway refund results.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Refund ID |
| bookingId | ObjectId | Yes | Related booking |
| paymentId | ObjectId | Yes | Related payment |
| cancellationId | ObjectId | Conditional | Related cancellation |
| refundReference | String | Yes | Internal refund reference |
| providerRefundReference | String | Conditional | Provider refund reference |
| refundAmount | Number | Yes | Refund amount |
| status | String | Yes | Refund status |
| requestedAt | Date | Yes | Request time |
| completedAt | Date | No | Completion time |

### Refund Status

- REQUESTED
- PROCESSING
- COMPLETED
- FAILED
- REJECTED

### Rules

- Refund amounts must be determined using applicable official rules.
- Refunds must reference the original payment.
- Duplicate refund processing must be prevented.
- Refund completion requires provider or authorized service verification.

---

## 3.8 Notifications Collection

**Collection:** `notifications`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Notification ID |
| userId | ObjectId | Yes | Recipient |
| type | String | Yes | Notification type |
| title | String | Yes | Notification title |
| message | String | Yes | Notification message |
| isRead | Boolean | Yes | Read status |
| relatedBookingId | ObjectId | No | Related booking |
| createdAt | Date | Yes | Creation timestamp |

### Notification Types

- BOOKING
- PAYMENT
- TICKET
- CANCELLATION
- REFUND
- SYSTEM

### Indexes

- userId + createdAt
- userId + isRead

---

## 3.9 Audit Logs Collection

**Collection:** `auditLogs`

**Purpose:** Maintain a trace of important administrative and system operations.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Log ID |
| actorId | String | Yes | User or system actor identifier |
| actorEmail | String | No | Actor email for administrative review |
| actorRole | String | Yes | Actor role at the time of the action |
| action | String | Yes | CREATE, UPDATE, DELETE, STATUS_CHANGE, or ROLE_CHANGE |
| resource | String | Yes | Resource category (station, train, route, schedule, coach, seat, fare, user) |
| resourceId | String | No | Affected record identifier |
| summary | String | No | Short, non-sensitive description of the change |
| requestId | String | No | Correlation identifier from the API request log |
| createdAt | Date | Yes | Event time |

Never store passwords, authentication tokens, merchant secrets, or sensitive personal information in audit metadata. The current implementation writes audit entries for administrative master-data and account changes.

---

## 3.10 Railway Sync Logs Collection

**Collection:** `railwaySyncLogs`

**Purpose:** Track communication with the authorized Official Railway API.

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Log ID |
| operation | String | Yes | API operation |
| requestReference | String | Conditional | Internal request reference |
| externalReference | String | Conditional | Railway reference |
| status | String | Yes | SUCCESS or FAILURE |
| responseCode | String | Conditional | External response code |
| durationMs | Number | No | Request duration |
| errorCategory | String | No | Error classification |
| createdAt | Date | Yes | Event time |

Do not store full sensitive request or response payloads.

---

## 3.11 Railway Master Data Collections

These collections implement the application-managed railway data described in the project direction update. Administrators maintain them through the admin API; passengers only read the active records exposed by passenger features.

### Stations

**Collection:** `stations`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Station ID |
| name | String | Yes | Station name, unique |
| code | String | Yes | Short uppercase code, unique |
| city | String | Yes | City name |
| isActive | Boolean | Yes | Whether the station is available for new routes |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique `name`, unique `code`.

### Trains

**Collection:** `trains`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Train ID |
| name | String | Yes | Display name |
| number | String | Yes | Train number, unique uppercase |
| type | String | Yes | INTERCITY, MAIL_EXPRESS, EXPRESS, LOCAL, or COMMUTER |
| isActive | Boolean | Yes | Whether the train can be scheduled |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique `number`.

### Routes

**Collection:** `routes`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Route ID |
| name | String | Yes | Route name |
| code | String | Yes | Short uppercase code, unique |
| stops | Array | Yes | Ordered stop documents (see below) |
| isActive | Boolean | Yes | Whether the route can be scheduled or priced |
| createdAt / updatedAt | Date | Yes | Timestamps |

Each stop contains `station` (reference to `stations`), `sequence`, `distanceKm`, `arrivalOffsetMinutes`, and `departureOffsetMinutes`. Offsets are minutes from the first stop.

Rules: at least two stops; each station appears once; sequences are consecutive starting at 1; the first arrival offset is 0; departure is not earlier than arrival; distance and arrival offsets do not decrease along the route.

Indexes: unique `code`.

### Schedules

**Collection:** `schedules`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Schedule ID |
| train | ObjectId | Yes | Reference to `trains` |
| route | ObjectId | Yes | Reference to `routes` |
| departureTime | String | Yes | Origin departure time in `HH:mm` format |
| daysOfWeek | Number[] | Yes | Operating days, 0 (Sunday) through 6 (Saturday) |
| isActive | Boolean | Yes | Whether the schedule is available |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique compound `{ train, route, departureTime }`.

### Coaches

**Collection:** `coaches`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Coach ID |
| train | ObjectId | Yes | Reference to `trains` |
| number | String | Yes | Coach number, unique per train |
| class | String | Yes | AC_BERTH, AC_SEAT, SNIGDHA, F_BERTH, F_SEAT, SHOVAN, or SHULOV |
| seatCount | Number | Yes | Capacity between 1 and 200 |
| isActive | Boolean | Yes | Whether the coach is available |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique compound `{ train, number }`. Creating a coach generates its numbered seats automatically. Reducing `seatCount` removes the highest-numbered generated seats.

### Seats

**Collection:** `seats`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Seat ID |
| coach | ObjectId | Yes | Reference to `coaches` |
| number | String | Yes | Seat number, unique per coach |
| isActive | Boolean | Yes | Whether the seat is available |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique compound `{ coach, number }`.

### Fares

**Collection:** `fares`

| Field | Data Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Fare ID |
| route | ObjectId | Yes | Reference to `routes` |
| class | String | Yes | Travel class from the coach class list |
| amount | Number | Yes | Application-configured fare amount |
| currency | String | Yes | BDT |
| isActive | Boolean | Yes | Whether the fare is available |
| createdAt / updatedAt | Date | Yes | Timestamps |

Indexes: unique compound `{ route, class }`.

### Referential Rules

- A station used by a route cannot be deleted.
- A train used by a schedule or coach cannot be deleted.
- A route used by a schedule or fare cannot be deleted.
- Deleting a coach deletes its seats.
- Master-data mutations are written to `auditLogs` with the acting administrator, action, resource, and request identifier.

---

# 4. Collection Relationships

## 4.1 Relationship Diagram

```text
                  USERS
                    |
                    | 1
                    |
                    | Many
                 BOOKINGS
                    |
       +------------+-------------+
       |            |             |
       v            v             v
   PASSENGERS    PAYMENTS       TICKETS
                    |             |
                    |             |
                    |             v
                    |        CANCELLATIONS
                    |             |
                    |             v
                    |          REFUNDS
                    |
                    v
                REFUNDS

USERS -------- NOTIFICATIONS
USERS -------- AUDIT LOGS
```

## 4.2 Relationship Summary

| Parent Collection | Child Collection | Relationship |
|---|---|---|
| users | bookings | One-to-Many |
| bookings | passengers | One-to-Many |
| bookings | payments | One-to-Many |
| bookings | tickets | One-to-Many or one-to-one, depending on ticket model |
| bookings | cancellations | One-to-Many |
| payments | refunds | One-to-Many |
| users | notifications | One-to-Many |

The final ticket relationship depends on whether the official railway system issues one ticket per booking or separate ticket records per passenger.

---

# 5. Data Validation Strategy

## 5.1 Validation Layers

| Layer | Responsibility |
|---|---|
| Frontend | Basic user input validation |
| Backend | Business rule validation |
| Mongoose | Schema validation |
| MongoDB | Database constraints and indexes |
| External API | Official railway and provider validation |

## 5.2 Common Validation Rules

- Required fields must not be empty.
- ObjectId references must be valid.
- Amounts must be positive.
- Status values must belong to approved enums.
- Dates must be valid.
- Unique references must not be duplicated.
- User ownership must be verified.
- External API responses must be validated before saving.

Frontend validation must never replace backend validation.

---

# 6. Indexing Strategy

Indexes should be designed around actual query patterns.

| Collection | Index | Purpose |
|---|---|---|
| users | email | Login |
| users | phone | Login |
| bookings | bookingReference | Booking lookup |
| bookings | userId + createdAt | Booking history |
| payments | transactionReference | Transaction lookup |
| payments | providerTransactionId | Provider reconciliation |
| passengers | bookingId | Passenger lookup |
| tickets | railwayTicketReference | Ticket lookup |
| notifications | userId + createdAt | Notification history |
| auditLogs | createdAt | Audit queries |

Unique indexes must account for optional fields using appropriate partial-filter conditions.

---

# 7. Data Consistency and Transactions

## 7.1 Booking Consistency

Booking and payment records must be updated carefully.

The application should use MongoDB transactions when multiple database documents must be updated atomically and the deployment topology supports transactions.

## 7.2 Payment Consistency

- Store the initial payment attempt.
- Verify the provider response.
- Update the payment record.
- Update the related booking payment status.
- Record reconciliation events when necessary.

## 7.3 External Service Consistency

MongoDB transactions cannot make an external Railway API operation and a payment provider operation atomic.

Use a controlled workflow with explicit states, idempotency, and reconciliation.

---

# 8. Security and Privacy

## 8.1 Sensitive Data

The following information requires protection:

- Password hashes
- Phone numbers
- Email addresses
- Passenger identification information
- Payment references
- Authentication credentials

## 8.2 Security Rules

1. Never store plaintext passwords.
2. Never store payment gateway secrets in database documents.
3. Restrict access to passenger information.
4. Encrypt sensitive data where required.
5. Use secure database credentials.
6. Enforce role-based access.
7. Maintain audit records.
8. Apply appropriate data retention and deletion policies.
9. Avoid logging sensitive personal information.

---

# 9. Data Retention and Backup

| Data | Retention Policy |
|---|---|
| User records | According to applicable requirements |
| Booking records | According to official and legal requirements |
| Payment records | According to financial and provider requirements |
| Ticket records | According to applicable requirements |
| Audit logs | Defined security retention policy |
| Railway sync logs | Defined operational retention policy |
| Notifications | Configurable retention policy |

Backup and recovery procedures must be established before production deployment.

---

# 10. Performance Considerations

- Use indexes for frequently queried fields.
- Use pagination for booking history.
- Avoid unnecessary document duplication.
- Use projections to retrieve only required fields.
- Avoid unbounded arrays in documents.
- Use caching only for data permitted by the Railway API agreement.
- Monitor slow queries.
- Review indexes as query patterns evolve.

---

# 11. Database Constraints and Dependencies

| ID | Constraint / Dependency | Description |
|---|---|---|
| DBC-001 | MongoDB Deployment | Transactions require supported deployment configuration |
| DBC-002 | Railway API | Authoritative train and seat information depends on official API |
| DBC-003 | Payment APIs | Provider references depend on merchant integration |
| DBC-004 | Privacy Rules | Personal data handling must follow applicable requirements |
| DBC-005 | Booking Protocol | Final booking schema depends on official workflow |
| DBC-006 | Retention Policy | Final retention periods require policy confirmation |

---

# 12. Open Questions

| ID | Question | Status |
|---|---|---|
| DBQ-001 | What passenger fields are mandatory under official railway rules? | Open |
| DBQ-002 | Does the Railway API return individual seat references? | Open |
| DBQ-003 | Does one booking generate one ticket or multiple ticket records? | Open |
| DBQ-004 | Which official references must be retained? | Open |
| DBQ-005 | What are the official booking expiration rules? | Open |
| DBQ-006 | What are the applicable personal data retention requirements? | Open |
| DBQ-007 | Which MongoDB deployment topology will be used? | Open |
| DBQ-008 | Which railway data can legally be cached? | Open |

---

# 13. Future Improvements

Potential improvements:

- Redis caching for permitted data.
- Dedicated reporting collections.
- Advanced analytics.
- Automated cleanup of expired temporary records.
- Archival strategy for old records.
- Database read scaling.
- More advanced audit and reconciliation reporting.

These should be implemented only when justified by operational requirements.

---

# 14. Conclusion

This document defines the proposed MongoDB database design for the Railway Ticket Booking System.

The database will manage user accounts, bookings, passengers, payments, tickets, cancellations, refunds, notifications, and audit records.

The application database and booking engine are authoritative for application-managed train, schedule, fare, seat availability, booking, and ticket records. App tickets are not official Bangladesh Railway tickets.

The final database schema must be aligned with the authorized Railway API documentation and applicable operational policies.

---

# 15. Document Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | December 2026 | Initial database design |

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).

---

## Implemented Schema Update (December 5, 2026)

The earlier sections preserve the initial proposed design. The implemented passenger-booking schema is summarized below and supersedes conflicting references to official railway references.

### Bookings (`bookings`)

Key fields:

- `bookingReference` (unique application reference)
- `userId` (application user identifier)
- `idempotencyKey`
- `schedule`, `train`, `trainName`, `trainNumber`, `trainType`
- `route`, `routeName`, `routeCode`
- `fromStation`, `fromStationName`, `fromStationCode`
- `toStation`, `toStationName`, `toStationCode`
- `journeyDate` (`YYYY-MM-DD`)
- `travelClass`
- `fromSequence`, `toSequence`
- `departureTime`, `departureDayOffset`, `arrivalTime`, `arrivalDayOffset`, `durationMinutes`
- `distanceKm`
- `passengerCount` (1–6)
- embedded `passengers[]` snapshots with name, age, gender, seat, coach, and class
- `baseFare`, `farePerPassenger`, `totalAmount`, `currency`
- `status`, `paymentStatus`
- `expiresAt` (seat-hold deadline), `confirmedAt`, `cancelledAt`, `failureReason`

Indexes:

- `bookingReference` unique
- `{ userId, idempotencyKey }` unique
- `{ userId, createdAt: -1 }`
- `{ status, createdAt: -1 }`
- `schedule`, `journeyDate`, `status` lookup indexes

### Seat occupancy (`seatoccupancies`)

One document per schedule, journey date, and seat:

```text
{
  schedule,
  journeyDate,
  seat,
  occupiedSegments: [
    {
      segment,          // zero-based index between consecutive route stops
      bookingId,
      bookingReference,
      expiresAt         // null = confirmed, Date = temporary hold
    }
  ]
}
```

Unique index: `{ schedule, journeyDate, seat }`.

Concurrency:

- A hold uses an atomic `findOneAndUpdate` whose filter rejects any active overlapping segment.
- If the occupancy document does not exist, the operation upserts it.
- A duplicate-key race is treated as an unavailable seat.
- Confirmation sets the booking's occupancy entries to `expiresAt: null`.
- Cancellation and expiry pull the booking's segments out of the occupancy arrays.

No multi-document transaction is required for the seat-hold operation.

### Saved passengers (`savedpassengers`)

- `userId`
- `name`, `age`, `gender`
- timestamps

These are reusable account-level passenger details, separate from the embedded snapshots in each booking. The older proposed `passengers` collection (one record per booking) is no longer used.

### Payments (`payments`)

- `paymentReference` unique
- `transactionReference` unique
- `booking`, `bookingReference`, `userId`
- `provider` (`DEMO` implemented; other provider values reserved)
- `mode` (`DEMO` or `LIVE`)
- `amount`, `currency` (`BDT`)
- `status`, `verificationStatus`
- `providerTransactionId`, `failureReason`
- `initiatedAt`, `completedAt`
- timestamps

Indexes: booking, user, status, and creation-time lookups.

### Tickets (`tickets`)

- `ticketReference` unique
- `booking` unique (one ticket per booking)
- `bookingReference`, `userId`, `payment`, `paymentReference`
- `status` (`ISSUED`, `CANCELLED`)
- train, route, station, journey date/time, class, amount snapshots
- embedded passenger snapshots with coach and seat
- `issuedAt`, `cancelledAt`
- timestamps

### Cancellations (`cancellations`)

- `cancellationReference` unique
- `booking` unique (one cancellation per booking)
- `bookingReference`, `ticket`, `userId`
- `reason`
- `status` (`REQUESTED`, `PROCESSING`, `APPROVED`, `REJECTED`, `COMPLETED`, `FAILED`)
- `refundAmount`, `currency`
- `requestedAt`, `processedAt`
- timestamps

### Refunds (`refunds`)

- `refundReference` unique
- `booking`, `bookingReference`
- `payment` unique
- `paymentReference`, `cancellation`, `userId`
- `amount`, `currency`
- `method` (`DEMO`)
- `status` (`REQUESTED`, `PROCESSING`, `COMPLETED`, `FAILED`, `REJECTED`)
- `requestedAt`, `completedAt`
- timestamps

### Consistency notes

- Payment confirmation and cancellation use atomic conditional booking updates to prevent double transitions.
- Ticket and cancellation creation are protected by unique indexes.
- Expiry processing marks stale `PENDING` bookings as `EXPIRED`, releases their seat segments, and cancels unfinished payments.
- Demo refunds are recorded as completed immediately. Real provider refunds require a future integration and are not represented as completed by this demo.

For the complete operational policy, see [12-booking-payment-policy.md](12-booking-payment-policy.md).

