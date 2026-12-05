# Software Requirements Specification (SRS)
# Railway Ticket Booking System â€“ Bangladesh Railway

| Document Information | Details |
|---|---|
| Document ID | DOC-002 |
| Project Name | Railway Ticket Booking System |
| Target Organization | Bangladesh Railway |
| Document Type | Software Requirements Specification |
| Version | 1.0 |
| Status | Draft |
| Prepared For | Project Development Team |
| Last Updated | December 2026 |

---

# 1. Introduction

## 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional and non-functional requirements of a Railway Ticket Booking System intended to integrate with Bangladesh Railway's official services.

The document describes system features, user roles, business workflows, external integrations, validation rules, security requirements, and expected system behavior.

It will serve as a reference for:
- Frontend developers
- Backend developers
- Database designers
- UI/UX designers
- QA and testing engineers
- System administrators
- Project stakeholders

## 1.2 Project Overview

The Railway Ticket Booking System will provide a digital platform where passengers can search for trains, check schedules and seat availability, book tickets, make payments, and access their booking information.

The system uses its own database and booking engine; it does not integrate with Bangladesh Railway.

Supported payment providers:

- bKash
- Nagad
- SSLCommerz

**Important:** The availability of official API access, permitted integration methods, and payment provider credentials must be confirmed before production implementation.

## 1.3 Problem Statement

Passengers may face difficulties when searching for train information, checking seat availability, purchasing tickets, and managing their bookings.

The proposed system aims to provide a convenient digital experience through an integrated ticket booking platform.

## 1.4 Project Objectives

| ID | Objective |
|---|---|
| OBJ-001 | Allow passengers to search for available trains. |
| OBJ-002 | Display official train schedules when available through authorized APIs. |
| OBJ-003 | Display available seat information from the official source. |
| OBJ-004 | Allow passengers to select journeys and seats. |
| OBJ-005 | Provide secure ticket booking functionality. |
| OBJ-006 | Integrate bKash payment. |
| OBJ-007 | Integrate Nagad payment. |
| OBJ-008 | Integrate SSLCommerz payment. |
| OBJ-009 | Verify payment transactions securely. |
| OBJ-010 | Provide digital booking confirmation and ticket information. |
| OBJ-011 | Allow passengers to view their booking history. |
| OBJ-012 | Provide authorized administrative management features. |
| OBJ-013 | Protect passenger information and payment-related data. |
| OBJ-014 | Prevent duplicate or conflicting bookings. |

## 1.5 Intended Audience

- Project owners and stakeholders
- Software architects
- Frontend developers
- Backend developers
- Database engineers
- QA engineers
- System administrators

## 1.6 Definitions and Abbreviations

| Term | Description |
|---|---|
| SRS | Software Requirements Specification |
| API | Application Programming Interface |
| REST | Representational State Transfer |
| JWT | JSON Web Token |
| UI | User Interface |
| UX | User Experience |
| OTP | One-Time Password |
| SSLCommerz | Payment gateway service |
| Seat Lock | Temporary reservation of a seat during booking |
| PNR | Passenger Name Record, if supported by the official railway service |
| RBAC | Role-Based Access Control |
| Webhook | Server-to-server event notification |
| TBD | To Be Determined |

---

# 2. Project Scope

## 2.1 In-Scope Features

The following functionalities are included in the planned system.

| ID | Feature | Description |
|---|---|---|
| SCP-001 | User Registration | Passenger account creation |
| SCP-002 | User Login | Secure authentication |
| SCP-003 | Train Search | Search by origin, destination, and journey date |
| SCP-004 | Train Schedule | Display official schedule information |
| SCP-005 | Seat Availability | Retrieve available seat information |
| SCP-006 | Seat Selection | Select available seats, subject to official API support |
| SCP-007 | Fare Information | Display official fare information |
| SCP-008 | Passenger Information | Collect required passenger details |
| SCP-009 | Ticket Booking | Submit booking requests |
| SCP-010 | Payment | bKash, Nagad, and SSLCommerz |
| SCP-011 | Booking Confirmation | Display confirmed booking information |
| SCP-012 | Ticket History | View previous bookings |
| SCP-013 | Ticket Details | View individual ticket information |
| SCP-014 | Cancellation | Request cancellation where permitted |
| SCP-015 | Refund Information | Display refund status when supported |
| SCP-016 | Admin Dashboard | Authorized administrative functions |
| SCP-017 | Reports | Booking and transaction reports |
| SCP-018 | Notifications | Booking and payment notifications |

## 2.2 Out-of-Scope Features

Unless separately approved, the following are excluded from the initial release:

- Train operation and railway scheduling management
- Railway track and locomotive management
- Train driver management
- Railway employee payroll
- Railway station infrastructure management
- Offline ticket sales
- Direct modification of official railway records without authorization
- Automatic refund processing without an approved refund integration
- Train location tracking unless an authorized data source is available

## 2.3 External Dependencies

| ID | Dependency | Purpose | Status |
|---|---|---|---|
| DEP-001 | Application-managed railway data | Admin-managed trains, schedules, seats, fares, and bookings | In scope |
| DEP-002 | bKash Merchant API | Payment processing | Pending credentials |
| DEP-003 | Nagad Merchant API | Payment processing | Pending credentials |
| DEP-004 | SSLCommerz API | Payment processing | Pending credentials |
| DEP-005 | Email Service | Email notifications | To be selected |
| DEP-006 | SMS Service | SMS or OTP notifications | To be selected |
| DEP-007 | Hosting Provider | Application deployment | To be selected |

---

# 3. User Roles and Permissions

The system will use role-based access control (RBAC).

## 3.1 User Roles

| Role ID | Role | Description |
|---|---|---|
| ROLE-001 | Guest | Unauthenticated visitor |
| ROLE-002 | Passenger | Registered customer |
| ROLE-003 | Admin | Authorized system administrator |
| ROLE-004 | Super Admin | Highest-level application administrator |

These are proposed application roles. They do not imply authorization to administer Bangladesh Railway's official systems.

## 3.2 Permission Matrix

| Feature | Guest | Passenger | Admin | Super Admin |
|---|---|---|---|---|
| Search Trains | Yes | Yes | Yes | Yes |
| View Schedules | Yes | Yes | Yes | Yes |
| View Seat Availability | Yes | Yes | Yes | Yes |
| Register Account | Yes | No | No | No |
| Login | Yes | Yes | Yes | Yes |
| Book Tickets | No | Yes | No | No |
| Make Payment | No | Yes | No | No |
| View Own Bookings | No | Yes | No | No |
| View Own Ticket | No | Yes | No | No |
| Request Cancellation | No | Yes | No | No |
| Manage Application Users | No | No | Limited | Yes |
| View Authorized Reports | No | No | Yes | Yes |
| Manage Application Settings | No | No | Limited | Yes |
| Manage Admin Roles | No | No | No | Yes |
| View Audit Logs | No | No | Limited | Yes |

**Note:** Actual permissions must be reviewed against Bangladesh Railway's integration agreement and applicable operational rules.

---

# 4. Functional Requirements

Functional requirements describe what the system must do.

## 4.1 User Registration

| ID | Requirement | Priority |
|---|---|---|
| FR-AUTH-001 | The system shall allow visitors to create a passenger account. | High |
| FR-AUTH-002 | The system shall collect the required registration information. | High |
| FR-AUTH-003 | The system shall validate user input before account creation. | High |
| FR-AUTH-004 | The system shall prevent duplicate accounts according to the configured unique identifier. | High |
| FR-AUTH-005 | The system shall securely store password hashes. | High |
| FR-AUTH-006 | The system shall provide appropriate registration error messages. | High |

### Registration Fields

| Field | Requirement |
|---|---|
| Full Name | Required |
| Email | Required if email is selected as an account identifier |
| Mobile Number | Required if mobile is selected as an account identifier |
| Password | Required |
| Confirm Password | Must match password |

The exact required identity fields and verification procedures must be finalized before implementation.

### Validation Rules

- Full name cannot be empty.
- Email must have a valid format when provided.
- Mobile number must match the configured validation format.
- Password is required but has no minimum-length or character-composition rules.
- Confirm Password must match Password.
- Duplicate identifiers must be rejected.

### Error Scenarios

| Error | Expected Response |
|---|---|
| Missing required field | Show validation message |
| Invalid email | Reject input |
| Invalid mobile number | Reject input |
| Password mismatch | Show password mismatch message |
| Existing account | Show duplicate account message |
| Server error | Show generic error message |

## 4.2 User Login

| ID | Requirement | Priority |
|---|---|---|
| FR-AUTH-007 | The system shall allow registered passengers to log in. | High |
| FR-AUTH-008 | The system shall validate login credentials. | High |
| FR-AUTH-009 | The system shall issue an authenticated session after successful login. | High |
| FR-AUTH-010 | The system shall support JWT-based authentication. | High |
| FR-AUTH-011 | The system shall provide logout functionality. | High |
| FR-AUTH-012 | The system shall protect restricted routes from unauthorized access. | High |

### Login Fields

- Email or configured account identifier
- Password

### Login Error Scenarios

- Incorrect credentials
- Missing credentials
- Inactive or blocked account
- Expired or invalid token
- Authentication service failure

## 4.3 Train Search

| ID | Requirement | Priority |
|---|---|---|
| FR-TRAIN-001 | The system shall allow passengers to search for trains. | High |
| FR-TRAIN-002 | The system shall collect origin station information. | High |
| FR-TRAIN-003 | The system shall collect destination station information. | High |
| FR-TRAIN-004 | The system shall collect the journey date. | High |
| FR-TRAIN-005 | The system shall retrieve train information from the authorized official API. | High |
| FR-TRAIN-006 | The system shall display matching train results. | High |
| FR-TRAIN-007 | The system shall handle unavailable or incomplete API responses. | High |

### Search Inputs

| Field | Type | Required |
|---|---|---|
| From Station | Station selection | Yes |
| To Station | Station selection | Yes |
| Journey Date | Date | Yes |
| Passenger Count | Number | Subject to official API requirements |

### Validation Rules

1. Origin station must be selected.
2. Destination station must be selected.
3. Origin and destination must not be identical.
4. Journey date must satisfy the official railway booking rules.
5. Passenger count must satisfy the official API's permitted limits.

The actual advance-booking period and passenger limits are TBD.

### Search Result Information

Where available from the official API, display:

- Train name
- Train number
- Origin station
- Destination station
- Departure time
- Arrival time
- Journey duration
- Available classes
- Available seats
- Fare
- Booking availability

The application must not invent missing train information.

## 4.4 Train Schedule

| ID | Requirement | Priority |
|---|---|---|
| FR-SCHEDULE-001 | The system shall retrieve train schedules from the authorized source. | High |
| FR-SCHEDULE-002 | The system shall display departure information. | High |
| FR-SCHEDULE-003 | The system shall display arrival information when provided. | High |
| FR-SCHEDULE-004 | The system shall display intermediate stops when available. | Medium |
| FR-SCHEDULE-005 | The system shall indicate when schedule data cannot be retrieved. | High |

Schedule information must be presented with its source and freshness information where available.

## 4.5 Seat Availability

| ID | Requirement | Priority |
|---|---|---|
| FR-SEAT-001 | The system shall retrieve seat availability from the official source. | High |
| FR-SEAT-002 | The system shall display available seat classes. | High |
| FR-SEAT-003 | The system shall display available seat counts when supplied. | High |
| FR-SEAT-004 | The system shall verify seat availability before submitting a booking. | Critical |
| FR-SEAT-005 | The system shall handle changes in availability during booking. | Critical |
| FR-SEAT-006 | The system shall prevent treating stale availability data as a confirmed reservation. | Critical |

**Important business rule:** Displaying a seat as available does not guarantee that the seat is reserved. Final availability must be confirmed by the authorized booking service.

## 4.6 Fare Information

| ID | Requirement | Priority |
|---|---|---|
| FR-FARE-001 | The system shall retrieve fare information from the official source. | High |
| FR-FARE-002 | The system shall display the applicable fare before payment. | High |
| FR-FARE-003 | The system shall use the official source's calculated amount for booking and payment. | Critical |
| FR-FARE-004 | The system shall handle fare changes before payment. | High |

The system must not calculate or invent official fares without an approved pricing specification.

## 4.7 Passenger Information

| ID | Requirement | Priority |
|---|---|---|
| FR-PASS-001 | The system shall collect passenger information required by the official booking service. | High |
| FR-PASS-002 | The system shall validate required passenger information. | High |
| FR-PASS-003 | The system shall associate passenger information with the relevant booking. | High |
| FR-PASS-004 | The system shall protect passenger personal information. | Critical |

The required passenger identity fields, age categories, and document rules must be confirmed from official documentation.

## 4.8 Ticket Booking

| ID | Requirement | Priority |
|---|---|---|
| FR-BOOK-001 | The system shall allow authenticated passengers to initiate a booking. | Critical |
| FR-BOOK-002 | The system shall validate journey information before booking. | Critical |
| FR-BOOK-003 | The system shall verify current seat availability. | Critical |
| FR-BOOK-004 | The system shall submit booking requests through the authorized official integration. | Critical |
| FR-BOOK-005 | The system shall track booking status. | Critical |
| FR-BOOK-006 | The system shall prevent duplicate booking requests where technically possible. | Critical |
| FR-BOOK-007 | The system shall display the final booking result. | Critical |
| FR-BOOK-008 | The system shall store the official booking reference when supplied. | High |

### Proposed Booking Statuses

| Status | Meaning |
|---|---|
| INITIATED | Booking process started |
| PENDING | Waiting for external service response |
| PAYMENT_PENDING | Waiting for payment |
| CONFIRMED | Official booking confirmation received |
| FAILED | Booking unsuccessful |
| CANCELLED | Booking cancelled |
| EXPIRED | Booking or payment session expired |

These are internal application statuses. They must be mapped to the official railway service's actual statuses.

### Booking Rules

- A booking must belong to an authenticated passenger.
- Booking details must be validated on the server.
- The server must not trust fare or availability values supplied by the browser.
- The booking result must be checked against the official service response.
- Payment success alone must not be treated as proof of railway ticket confirmation.
- The system must handle uncertain outcomes without creating duplicate bookings.

## 4.9 Payment Integration

The system shall support three payment providers.

| ID | Payment Provider | Purpose |
|---|---|---|
| FR-PAY-001 | bKash | Accept supported digital payments |
| FR-PAY-002 | Nagad | Accept supported digital payments |
| FR-PAY-003 | SSLCommerz | Accept supported payment methods through the gateway |

### Payment Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-PAY-004 | The system shall initiate payment using an approved payment provider. | Critical |
| FR-PAY-005 | The system shall generate a unique transaction reference. | Critical |
| FR-PAY-006 | The system shall validate payment amounts on the server. | Critical |
| FR-PAY-007 | The system shall verify payment status through the provider's approved verification mechanism. | Critical |
| FR-PAY-008 | The system shall store transaction references and payment status. | High |
| FR-PAY-009 | The system shall handle failed and cancelled payments. | High |
| FR-PAY-010 | The system shall prevent duplicate payment processing where possible. | Critical |
| FR-PAY-011 | The system shall handle payment callbacks and webhooks securely. | Critical |
| FR-PAY-012 | The system shall associate payment transactions with the correct booking. | Critical |

### Payment Statuses

| Status | Description |
|---|---|
| INITIATED | Payment request created |
| PENDING | Payment awaiting confirmation |
| SUCCESS | Payment verified successfully |
| FAILED | Payment failed |
| CANCELLED | Payment cancelled |
| EXPIRED | Payment session expired |
| REFUND_PENDING | Refund requested or processing |
| REFUNDED | Refund confirmed |
| PARTIALLY_REFUNDED | Partial refund confirmed |

### Payment Validation

1. Payment amount must be determined by the backend.
2. The booking reference must be valid.
3. Transaction references must be unique.
4. Provider responses must be verified.
5. Client-side success messages must not determine payment success.
6. Repeated callbacks must not create duplicate successful transactions.
7. A payment must not be marked successful without verification.

### Payment Error Scenarios

| Scenario | Expected Behavior |
|---|---|
| Payment initiation fails | Show payment error |
| User cancels payment | Update payment status |
| Payment is pending | Display pending status |
| Invalid callback | Reject callback |
| Duplicate callback | Handle idempotently |
| Amount mismatch | Reject and flag for investigation |
| Provider unavailable | Display temporary service error |
| Payment succeeds but booking confirmation is missing | Reconcile with official booking service before issuing a ticket |

### Payment Integration Dependencies

Production integration requires:
- Approved merchant accounts
- Provider API documentation
- API credentials
- Callback or webhook configuration
- Transaction verification access
- Sandbox testing
- Production approval

No production payment credentials should be stored in frontend code or committed to source control.

## 4.10 Ticket Confirmation

| ID | Requirement | Priority |
|---|---|---|
| FR-TICKET-001 | The system shall display ticket information after official confirmation. | Critical |
| FR-TICKET-002 | The system shall store the official ticket reference when available. | High |
| FR-TICKET-003 | The system shall allow passengers to view their confirmed tickets. | High |
| FR-TICKET-004 | The system shall display journey information supplied by the official service. | High |
| FR-TICKET-005 | The system shall prevent displaying an unconfirmed booking as a confirmed ticket. | Critical |

### Proposed Ticket Information

- Ticket or booking reference
- Passenger name
- Train name and number
- Origin station
- Destination station
- Journey date
- Class
- Seat information
- Fare
- Payment status
- Booking status

Only information supported by the official booking response should be displayed as authoritative.

## 4.11 Booking History

| ID | Requirement | Priority |
|---|---|---|
| FR-HISTORY-001 | Passengers shall be able to view their own booking history. | High |
| FR-HISTORY-002 | The system shall display booking status. | High |
| FR-HISTORY-003 | The system shall display relevant journey information. | High |
| FR-HISTORY-004 | Passengers shall not access other passengers' private bookings. | Critical |
| FR-HISTORY-005 | The system shall support pagination for large booking histories. | Medium |

## 4.12 Ticket Cancellation and Refund

| ID | Requirement | Priority |
|---|---|---|
| FR-CANCEL-001 | The system shall allow eligible passengers to request cancellation. | High |
| FR-CANCEL-002 | The system shall verify cancellation eligibility with the authorized source. | Critical |
| FR-CANCEL-003 | The system shall display cancellation results. | High |
| FR-CANCEL-004 | The system shall track refund status when supported. | High |
| FR-CANCEL-005 | The system shall maintain cancellation and refund records. | High |

### Important Conditions

The following must be confirmed before implementation:

- Cancellation eligibility
- Cancellation time limits
- Applicable deductions
- Refund calculation
- Refund processing time
- Refund payment method
- Whether cancellation is performed through the official API

The application must not invent refund rules or promise a refund time that has not been officially confirmed.

## 4.13 Admin Dashboard

| ID | Requirement | Priority |
|---|---|---|
| FR-ADMIN-001 | Authorized administrators shall access the admin dashboard. | High |
| FR-ADMIN-002 | Admins shall view permitted system statistics. | High |
| FR-ADMIN-003 | Admins shall view authorized booking records. | High |
| FR-ADMIN-004 | Admins shall view payment transaction records. | High |
| FR-ADMIN-005 | Admins shall view system error information according to their permissions. | Medium |
| FR-ADMIN-006 | Super Admins shall manage application administrator accounts. | High |
| FR-ADMIN-007 | The system shall record important administrative actions. | High |

**Restriction:** Admins must not manually modify official train schedules, fares, seats, or railway bookings unless the official integration agreement explicitly grants that permission.

## 4.14 Reports and Notifications

### Reports

| ID | Requirement |
|---|---|
| FR-REPORT-001 | Generate booking summaries. |
| FR-REPORT-002 | Generate payment summaries. |
| FR-REPORT-003 | Display failed transaction summaries. |
| FR-REPORT-004 | Provide date-based filtering where authorized. |

### Notifications

| ID | Requirement |
|---|---|
| FR-NOTIFY-001 | Notify passengers of booking results. |
| FR-NOTIFY-002 | Notify passengers of payment status changes. |
| FR-NOTIFY-003 | Notify passengers of cancellation status changes. |
| FR-NOTIFY-004 | Avoid sending duplicate notifications for repeated events. |

Notification channels (SMS, email, or other channels) are subject to provider availability and project approval.

---

# 5. External API Integration Requirements

## 5.1 Bangladesh Railway Official API

The system is designed to use an authorized official railway integration.

### Expected Data Categories

| ID | Data Category | Expected Purpose |
|---|---|---|
| API-RAIL-001 | Station Information | Origin and destination selection |
| API-RAIL-002 | Train Information | Train search results |
| API-RAIL-003 | Schedule Information | Departure and arrival details |
| API-RAIL-004 | Seat Availability | Current availability |
| API-RAIL-005 | Fare Information | Official fare display |
| API-RAIL-006 | Booking | Booking request submission |
| API-RAIL-007 | Ticket Information | Booking confirmation |
| API-RAIL-008 | Cancellation | Cancellation request, if supported |
| API-RAIL-009 | Booking Verification | Confirm booking outcome |

These are integration requirements, not claims that all endpoints exist or are publicly accessible.

### Integration Rules

- Use only authorized endpoints.
- Follow the official API documentation.
- Respect authentication and rate limits.
- Validate every response.
- Handle timeout and network failures.
- Avoid treating cached data as live confirmation.
- Record external request references where permitted.
- Never expose API secrets in frontend responses.

### Open API Questions

1. Is developer API access available?
2. What is the official API base URL?
3. What authentication method is required?
4. Which endpoints are available?
5. Is seat locking supported?
6. Is booking creation supported?
7. Is ticket verification supported?
8. Is cancellation supported?
9. Are sandbox credentials available?
10. What are the API rate limits and usage restrictions?

## 5.2 Payment API Integration

Each payment provider must be implemented through a secure backend integration.

| Provider | Integration Requirement |
|---|---|
| bKash | Merchant authentication, payment initiation, verification and callback handling |
| Nagad | Merchant authentication, payment initiation, verification and callback handling |
| SSLCommerz | Session creation, payment response handling and transaction validation |

Exact request formats, authentication methods, callbacks, and verification endpoints must follow the respective approved provider documentation.

---

# 6. Business Rules

| ID | Business Rule |
|---|---|
| BR-001 | Only authenticated passengers can initiate a booking. |
| BR-002 | Train and schedule data must come from an authorized source. |
| BR-003 | Seat availability must be checked before booking confirmation. |
| BR-004 | Fare information must be based on the official source. |
| BR-005 | Payment must be verified by the backend. |
| BR-006 | A successful payment does not independently prove ticket confirmation. |
| BR-007 | The system must prevent duplicate payment processing. |
| BR-008 | Booking confirmation must be based on the official booking result. |
| BR-009 | Cancellation must follow confirmed official rules. |
| BR-010 | Passengers may only access their own private booking information. |
| BR-011 | Administrative access must follow assigned permissions. |
| BR-012 | External service failures must not produce false booking confirmations. |
| BR-013 | Repeated external callbacks must be processed safely. |

---

# 7. Data Requirements

## 7.1 Proposed Main Data Entities

The following are logical data entities. Final database structure will be defined in the Database Design document.

| Entity | Purpose |
|---|---|
| User | Passenger and application user information |
| Role | Application user roles |
| Station | Station information |
| Train | Train information |
| Schedule | Train journey schedule |
| Booking | Passenger booking records |
| Passenger | Passenger details associated with bookings |
| Payment | Payment transaction records |
| Ticket | Confirmed ticket information |
| Cancellation | Cancellation records |
| Refund | Refund tracking records |
| Notification | Notification history |
| AuditLog | Important application activity |

### Data Source Rule

Train, station, schedule, seat, and fare information must be synchronized or retrieved according to the official API's permitted integration model.

The system must distinguish between:
- Official railway data
- Locally stored application data
- Temporary cached information
- Unverified or pending information

## 7.2 Data Integrity

- Booking references must be unique where required.
- Transaction references must be unique.
- Passenger records must be associated with the correct booking.
- Payment records must reference the correct booking.
- Sensitive records must have appropriate access restrictions.
- External API responses must be validated before persistence.
- Duplicate callbacks must not duplicate financial records.

---

# 8. Non-Functional Requirements

Non-functional requirements describe how the system should perform.

## 8.1 Performance

| ID | Requirement | Target |
|---|---|---|
| NFR-PERF-001 | Common application pages should load efficiently. | Target under 3 seconds under agreed test conditions |
| NFR-PERF-002 | API responses should be optimized. | Target under 2 seconds for internal operations under agreed conditions |
| NFR-PERF-003 | Train search must handle external API delays gracefully. | Configurable timeout |
| NFR-PERF-004 | Large lists must use pagination. | Required |
| NFR-PERF-005 | Repeated requests should be controlled. | Rate limiting |

Targets are preliminary engineering goals, not guarantees of third-party API performance.

## 8.2 Security

| ID | Requirement |
|---|---|
| NFR-SEC-001 | All production communication must use HTTPS. |
| NFR-SEC-002 | Passwords must be stored using a secure password-hashing algorithm. |
| NFR-SEC-003 | JWT authentication must be implemented securely. |
| NFR-SEC-004 | Role-based authorization must be enforced on the backend. |
| NFR-SEC-005 | Payment credentials must be stored securely. |
| NFR-SEC-006 | Railway API credentials must not be exposed to clients. |
| NFR-SEC-007 | Input validation must be performed on the server. |
| NFR-SEC-008 | Sensitive data must not be exposed in application logs. |
| NFR-SEC-009 | The system must protect against common web application vulnerabilities. |
| NFR-SEC-010 | Important administrative actions must be auditable. |

## 8.3 Reliability

| ID | Requirement |
|---|---|
| NFR-REL-001 | The application must handle external API failures. |
| NFR-REL-002 | Payment callbacks must be processed safely. |
| NFR-REL-003 | Booking operations must handle uncertain external responses. |
| NFR-REL-004 | Duplicate operations must be controlled. |
| NFR-REL-005 | Important data must be backed up according to an approved backup policy. |

## 8.4 Availability

| ID | Requirement |
|---|---|
| NFR-AVL-001 | The application should be available continuously, subject to hosting and maintenance conditions. |
| NFR-AVL-002 | External API downtime must be communicated clearly. |
| NFR-AVL-003 | Maintenance and service interruptions should be handled gracefully. |

No specific uptime percentage is guaranteed until hosting and service-level agreements are defined.

## 8.5 Usability

| ID | Requirement |
|---|---|
| NFR-USE-001 | The interface must be responsive. |
| NFR-USE-002 | The interface must support desktop, tablet, and mobile screens. |
| NFR-USE-003 | Booking steps must be easy to understand. |
| NFR-USE-004 | Validation messages must be clear. |
| NFR-USE-005 | Important booking and payment statuses must be visible. |
| NFR-USE-006 | The interface should support Bangla and English if approved. |

## 8.6 Maintainability

| ID | Requirement |
|---|---|
| NFR-MNT-001 | The application must use a modular architecture. |
| NFR-MNT-002 | Frontend and backend responsibilities must remain separated. |
| NFR-MNT-003 | External integrations must be isolated from business logic. |
| NFR-MNT-004 | API documentation must be maintained. |
| NFR-MNT-005 | Environment-specific settings must be configurable. |

---

# 9. System Architecture Requirements

## 9.1 Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js App Router | User interface and routing |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | Styling and responsive layout |
| UI Components | shadcn/ui | Reusable interface components |
| Backend | Node.js | Server runtime |
| Backend Framework | Express.js | REST API |
| Database | MongoDB | Application data storage |
| ODM | Mongoose | MongoDB data modeling |
| Authentication | JWT | Authentication |
| API Architecture | REST API | Frontend-backend communication |
| Payments | bKash, Nagad, SSLCommerz | Payment integration |
| Railway Integration | Authorized Official Railway API | Railway data and booking operations |

## 9.2 High-Level Architecture

```text
                   PASSENGER / ADMIN
                          |
                          v
                 NEXT.JS FRONTEND
                 TypeScript + UI
                          |
                          v
                    REST API
                 NODE.JS + EXPRESS
                          |
              +-----------+-----------+
              |           |           |
              v           v           v
          AUTH SERVICE  BOOKING     PAYMENT
              |         SERVICE     SERVICE
              |           |           |
              v           v           v
             JWT       MONGODB     PAYMENT PROVIDERS
                          |        /      |       \
                          |      bKash  Nagad  SSLCommerz
                          |
                          v
                OFFICIAL RAILWAY API
                          |
                          v
             TRAIN / SCHEDULE / SEAT /
                 FARE / BOOKING DATA
```

This is a conceptual architecture. Actual integration boundaries depend on the official API documentation.

## 9.3 Architecture Requirements

- Frontend and backend must be separated.
- Backend must handle sensitive operations.
- External payment integrations must be isolated.
- Railway API integration must be isolated.
- Database access must be restricted to backend services.
- All protected endpoints must verify authorization.
- External API errors must be handled consistently.

---

# 10. API Requirements

## 10.1 API Standards

- API style: REST
- Base path: `/api/v1`
- Data format: JSON
- Authentication: JWT where required
- HTTP methods: GET, POST, PATCH, DELETE as appropriate
- Consistent error response structure
- Server-side validation
- Proper HTTP status codes

## 10.2 Proposed Application API Groups

These are proposed application endpoints, not official Bangladesh Railway endpoints.

| Module | Proposed Endpoint | Method | Purpose |
|---|---|---|---|
| Authentication | `/api/v1/auth/register` | POST | Register passenger |
| Authentication | `/api/v1/auth/login` | POST | Login |
| Authentication | `/api/v1/auth/logout` | POST | Logout |
| User | `/api/v1/users/me` | GET | Current user profile |
| Train | `/api/v1/trains/search` | GET | Search trains |
| Train | `/api/v1/trains/:id` | GET | Train details |
| Schedule | `/api/v1/schedules` | GET | Retrieve schedules |
| Seat | `/api/v1/seats/availability` | GET | Retrieve seat availability |
| Fare | `/api/v1/fares` | GET | Retrieve fare information |
| Booking | `/api/v1/bookings` | POST | Initiate booking |
| Booking | `/api/v1/bookings/:id` | GET | Booking details |
| Booking | `/api/v1/bookings/my-bookings` | GET | Passenger booking history |
| Payment | `/api/v1/payments/initiate` | POST | Initiate payment |
| Payment | `/api/v1/payments/verify` | POST | Verify payment |
| Ticket | `/api/v1/tickets/:id` | GET | Retrieve ticket details |
| Cancellation | `/api/v1/cancellations` | POST | Request cancellation |
| Admin | `/api/v1/admin/dashboard` | GET | Admin dashboard data |

Actual routes may change during API design.

## 10.3 Standard Error Response

The application should use a consistent error response format.

Example:

```json
{
  "success": false,
  "message": "Unable to retrieve train information",
  "errorCode": "TRAIN_SERVICE_UNAVAILABLE"
}
```

The system must not expose internal stack traces, credentials, or sensitive information in public error responses.

## 10.4 HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 422 | Validation error |
| 429 | Too many requests |
| 500 | Internal server error |
| 502 | External service error |
| 503 | Service unavailable |
| 504 | External service timeout |

---

# 11. User Interface Requirements

## 11.1 Public Pages

| Page | Description |
|---|---|
| Home | Main search interface |
| Train Search | Search results |
| Train Details | Train and schedule information |
| Login | Passenger login |
| Registration | Passenger registration |
| About | Project information |
| Contact | Contact information |

## 11.2 Passenger Dashboard

| Page | Description |
|---|---|
| Dashboard | Passenger overview |
| My Profile | Personal information |
| My Bookings | Booking history |
| Booking Details | Individual booking information |
| Payment History | Payment records |
| My Tickets | Confirmed ticket information |
| Cancellation | Eligible cancellation requests |

## 11.3 Admin Dashboard

| Page | Description |
|---|---|
| Admin Overview | System statistics |
| User Management | Application user management |
| Booking Management | Authorized booking records |
| Payment Management | Payment transaction records |
| Reports | Operational reports |
| Audit Logs | Administrative activity |

## 11.4 UI/UX Guidelines

- Use a professional railway-themed design.
- Provide responsive layouts.
- Use consistent typography and spacing.
- Display clear loading states.
- Display clear empty states.
- Show errors near the relevant fields.
- Clearly distinguish pending, successful, and failed statuses.
- Never display a payment or booking as successful before server-side verification.

---

# 12. Validation and Error Handling

## 12.1 General Validation

| ID | Validation Rule |
|---|---|
| VAL-001 | Required fields must not be empty. |
| VAL-002 | Email must match the configured format. |
| VAL-003 | Password must not be empty; no minimum-length or character-composition rules apply. |
| VAL-004 | Journey origin and destination must be different. |
| VAL-005 | Journey date must follow official booking rules. |
| VAL-006 | Passenger count must satisfy official limits. |
| VAL-007 | Payment amount must be validated on the backend. |
| VAL-008 | Booking references must be validated. |
| VAL-009 | User permissions must be checked before restricted operations. |
| VAL-010 | External API responses must be validated. |

## 12.2 Error Handling Strategy

The system must handle:

- Invalid input
- Authentication failure
- Authorization failure
- Database connection failure
- Railway API timeout
- Railway API unavailable
- Payment initiation failure
- Payment verification failure
- Duplicate payment callbacks
- Booking conflicts
- Network interruptions
- Unexpected server errors

Users should receive understandable messages, while technical details should be logged securely for authorized developers.

---

# 13. Testing Requirements

## 13.1 Testing Types

| Test ID | Testing Type | Purpose |
|---|---|---|
| TEST-001 | Unit Testing | Test individual functions |
| TEST-002 | Integration Testing | Test module interactions |
| TEST-003 | API Testing | Verify REST API behavior |
| TEST-004 | Authentication Testing | Verify login and authorization |
| TEST-005 | Payment Testing | Verify payment workflows |
| TEST-006 | Booking Testing | Verify booking operations |
| TEST-007 | Security Testing | Identify security weaknesses |
| TEST-008 | Performance Testing | Evaluate response times |
| TEST-009 | Responsive Testing | Verify mobile and desktop layouts |
| TEST-010 | User Acceptance Testing | Validate stakeholder expectations |

## 13.2 Critical Test Scenarios

| Test ID | Scenario | Expected Result |
|---|---|---|
| TC-001 | Passenger registers with valid information | Account created |
| TC-002 | Passenger registers with an existing identifier | Duplicate registration rejected |
| TC-003 | Passenger logs in with valid credentials | Authentication succeeds |
| TC-004 | Passenger logs in with incorrect credentials | Login rejected |
| TC-005 | Passenger searches valid stations and date | Train search performed |
| TC-006 | Passenger selects identical origin and destination | Validation error |
| TC-007 | Railway API is unavailable | Clear service error displayed |
| TC-008 | Seat availability changes during booking | Booking revalidated |
| TC-009 | Payment is successful and verified | Payment status updated |
| TC-010 | Payment callback is repeated | No duplicate payment record |
| TC-011 | Payment succeeds but booking remains uncertain | Reconciliation performed |
| TC-012 | Passenger accesses another user's booking | Access denied |
| TC-013 | Unauthorized user accesses admin route | Access denied |
| TC-014 | Passenger requests cancellation | Eligibility checked |
| TC-015 | Payment amount does not match booking amount | Payment rejected or flagged |

---

# 14. Deployment Requirements

## 14.1 Deployment Environment

| Environment | Purpose |
|---|---|
| Development | Local development |
| Testing | QA and integration testing |
| Staging | Pre-production verification |
| Production | Live system |

## 14.2 Deployment Requirements

- Frontend and backend must be deployed with secure configurations.
- Database credentials must be stored securely.
- HTTPS must be enabled in production.
- CORS must allow only approved origins.
- Environment variables must be configured separately for each environment.
- Production secrets must not be committed to Git.
- Logging and monitoring must be configured.
- Database backup and recovery procedures must be defined.
- Payment integrations must pass provider testing and approval.

## 14.3 Environment Variables

Proposed environment variable names:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | JWT expiration |
| `CLIENT_ORIGIN` | Approved frontend origin |
| `RAILWAY_API_BASE_URL` | Official Railway API base URL |
| `RAILWAY_API_KEY` | Railway API credential, if required |
| `BKASH_APP_KEY` | bKash application key |
| `BKASH_APP_SECRET` | bKash application secret |
| `NAGAD_MERCHANT_ID` | Nagad merchant identifier |
| `NAGAD_MERCHANT_PRIVATE_KEY` | Nagad private key, if required |
| `SSLCOMMERZ_STORE_ID` | SSLCommerz store ID |
| `SSLCOMMERZ_STORE_PASSWORD` | SSLCommerz store password |

Exact credential names and requirements must follow each provider's documentation. Secrets must remain on the backend.

---

# 15. Constraints and Limitations

| ID | Constraint |
|---|---|
| CON-001 | Bangladesh Railway API access is out of scope by project decision. |
| CON-002 | Production integration requires authorization and credentials. |
| CON-003 | Payment production access requires merchant approval. |
| CON-004 | External API availability affects train and booking features. |
| CON-005 | Official railway rules must determine booking, cancellation, and refund behavior. |
| CON-006 | The application cannot independently guarantee official seat availability. |
| CON-007 | Third-party payment and railway service downtime is outside the application's direct control. |

---

# 16. Risks and Mitigation

| Risk ID | Risk | Impact | Mitigation |
|---|---|---|---|
| RISK-001 | Official Railway API access unavailable | Critical | Confirm authorization before committing to production integration |
| RISK-002 | Railway API downtime | High | Graceful failure handling and monitoring |
| RISK-003 | Seat availability changes | Critical | Revalidate before booking |
| RISK-004 | Duplicate booking requests | Critical | Idempotency and booking reconciliation |
| RISK-005 | Payment verification failure | Critical | Server-side verification and transaction reconciliation |
| RISK-006 | Payment provider downtime | High | Clear failure handling and retry rules |
| RISK-007 | Unauthorized access | Critical | RBAC, secure authentication, and audit logs |
| RISK-008 | Incorrect refund expectations | High | Use only officially confirmed cancellation and refund rules |

---

# 17. Acceptance Criteria

The system will be considered ready for the agreed release when the following conditions are met:

| ID | Acceptance Criteria |
|---|---|
| AC-001 | Passengers can register and log in successfully. |
| AC-002 | Train search works using an authorized data source. |
| AC-003 | Train schedules are displayed accurately based on source responses. |
| AC-004 | Seat availability is retrieved and revalidated before booking. |
| AC-005 | Official fare information is displayed correctly. |
| AC-006 | Booking requests are processed through the authorized integration. |
| AC-007 | bKash integration passes the agreed payment tests. |
| AC-008 | Nagad integration passes the agreed payment tests. |
| AC-009 | SSLCommerz integration passes the agreed payment tests. |
| AC-010 | Payment verification is performed securely on the backend. |
| AC-011 | Confirmed tickets are displayed only after official confirmation. |
| AC-012 | Passengers can access their own booking history. |
| AC-013 | Role-based access control works correctly. |
| AC-014 | Critical security and integration tests pass. |
| AC-015 | The application works on supported mobile and desktop devices. |

Production acceptance additionally requires the necessary official permissions, API access, merchant approvals, and stakeholder sign-off.

---

# 18. Assumptions

| ID | Assumption |
|---|---|
| ASM-001 | The project intends to integrate with Bangladesh Railway's official services. |
| ASM-002 | Authorized API access may be obtained. |
| ASM-003 | Official API documentation will be available before final integration. |
| ASM-004 | bKash merchant integration will be made available. |
| ASM-005 | Nagad merchant integration will be made available. |
| ASM-006 | SSLCommerz merchant integration will be made available. |
| ASM-007 | Official booking and cancellation rules will be provided or confirmed. |
| ASM-008 | MongoDB will store application-specific data. |
| ASM-009 | The application will use the approved official railway source as the authority for railway booking status. |
| ASM-010 | The project will use separate development and production configurations. |

---

# 19. Open Questions

These questions must be resolved before final production implementation.

| ID | Question | Status |
|---|---|---|
| OQ-001 | How can the project obtain authorized Bangladesh Railway API access? | Open |
| OQ-002 | Is there an official API sandbox? | Open |
| OQ-003 | What authentication mechanism does the official API use? | Open |
| OQ-004 | Which train and station endpoints are available? | Open |
| OQ-005 | Does the API provide live seat availability? | Open |
| OQ-006 | Does the API support seat locking? | Open |
| OQ-007 | Does the API support ticket booking? | Open |
| OQ-008 | Does the API support ticket verification? | Open |
| OQ-009 | Does the API support cancellation and refunds? | Open |
| OQ-010 | What are the official passenger and identity requirements? | Open |
| OQ-011 | What are the official advance-booking rules? | Open |
| OQ-012 | What are the official cancellation and refund rules? | Open |
| OQ-013 | What are the official payment restrictions? | Open |
| OQ-014 | Which bKash merchant integration method will be approved? | Open |
| OQ-015 | Which Nagad merchant integration method will be approved? | Open |
| OQ-016 | Which SSLCommerz integration mode will be used? | Open |
| OQ-017 | Which SMS and email providers will be selected? | Open |
| OQ-018 | Which hosting and monitoring providers will be used? | Open |
| OQ-019 | Will the application be officially authorized for public ticket sales or operate only as an approved integration client? | Open |

---

# 20. Future Enhancements

The following features may be considered for later releases:

- Mobile application
- QR code-based ticket presentation, if supported
- Multi-language interface
- Advanced booking analytics
- Enhanced notification system
- Passenger support and complaint management
- Additional approved payment methods
- Accessibility improvements
- Advanced operational monitoring

All railway-specific enhancements remain dependent on official authorization and available data.

---

# 21. Requirement Traceability

The following table connects major objectives to system requirements and acceptance tests.

| Objective | Related Requirements | Acceptance Criteria |
|---|---|---|
| OBJ-001 | FR-TRAIN-001 to FR-TRAIN-007 | AC-002 |
| OBJ-002 | FR-SCHEDULE-001 to FR-SCHEDULE-005 | AC-003 |
| OBJ-003 | FR-SEAT-001 to FR-SEAT-006 | AC-004 |
| OBJ-004 | FR-BOOK-001 to FR-BOOK-008 | AC-006 |
| OBJ-005 | FR-PAY-004 to FR-PAY-012 | AC-010 |
| OBJ-006 | FR-PAY-001 | AC-007 |
| OBJ-007 | FR-PAY-002 | AC-008 |
| OBJ-008 | FR-PAY-003 | AC-009 |
| OBJ-009 | FR-PAY-007 | AC-010 |
| OBJ-010 | FR-TICKET-001 to FR-TICKET-005 | AC-011 |
| OBJ-011 | FR-HISTORY-001 to FR-HISTORY-005 | AC-012 |
| OBJ-012 | FR-ADMIN-001 to FR-ADMIN-007 | AC-013 |

---

# 22. Conclusion

This SRS defines the planned requirements for a Railway Ticket Booking System for an independently operated railway booking application with admin-managed railway data.

The application will use Next.js, TypeScript, Node.js, Express.js, MongoDB, Mongoose, and JWT authentication.

The proposed payment integrations are bKash, Nagad, and SSLCommerz.

The most important production dependency is obtaining authorized access to Bangladesh Railway's official API and confirming its available booking capabilities.

No train schedule, seat availability, fare, ticket confirmation, cancellation policy, or refund rule should be represented as official unless it has been verified through an authorized source.

This document will serve as the foundation for system architecture, database design, API design, UI/UX implementation, testing, and deployment.

---

# 23. Document Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | December 2026 | Initial SRS draft |

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).

