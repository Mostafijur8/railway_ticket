# System Architecture Document

# Railway Ticket Booking System â€“ Bangladesh Railway

| Document Information | Details                       |
| -------------------- | ----------------------------- |
| Document ID          | DOC-003                       |
| Project Name         | Railway Ticket Booking System |
| Target Organization  | Bangladesh Railway            |
| Document Type        | System Architecture Document  |
| Version              | 1.0                           |
| Status               | Draft                         |
| Prepared For         | Development Team              |
| Last Updated         | December 2026                 |

---

# 1. Introduction

## 1.1 Purpose

This document describes the overall technical architecture of the Railway Ticket Booking System.

It defines:

- System architecture
- Application layers
- Frontend architecture
- Backend architecture
- Database architecture
- Authentication architecture
- Railway API integration
- Payment gateway integration
- Booking workflow
- Security architecture
- Deployment architecture
- Error handling and monitoring

This document will guide developers in implementing a scalable, secure, and maintainable application.

## 1.2 Project Overview

The system is an independently operated application. Its database and backend booking engine manage railway data and bookings; no Bangladesh Railway API is used.

Passengers will be able to:

- Search for trains.
- View schedules.
- Check seat availability.
- View fare information.
- Book tickets.
- Make payments.
- View confirmed tickets.
- Manage their bookings.

The application will use the following payment providers:

1. bKash
2. Nagad
3. SSLCommerz

## 1.3 Architecture Goals

| ID      | Goal            | Description                                   |
| ------- | --------------- | --------------------------------------------- |
| ARC-001 | Scalability     | Support future application growth             |
| ARC-002 | Security        | Protect users and transactions                |
| ARC-003 | Maintainability | Keep modules independent                      |
| ARC-004 | Reliability     | Handle external service failures              |
| ARC-005 | Performance     | Optimize API and database operations          |
| ARC-006 | Integration     | Support authorized external services          |
| ARC-007 | Consistency     | Maintain reliable booking and payment records |

---

# 2. Technology Architecture

## 2.1 Technology Stack

| Layer               | Technology                      | Responsibility              |
| ------------------- | ------------------------------- | --------------------------- |
| Frontend Framework  | Next.js App Router              | Application UI and routing  |
| Frontend Language   | TypeScript                      | Type safety                 |
| Styling             | Tailwind CSS                    | Responsive styling          |
| UI Components       | shadcn/ui                       | Reusable components         |
| Backend Runtime     | Node.js                         | Server execution            |
| Backend Framework   | Express.js                      | REST API                    |
| Backend Language    | TypeScript                      | Backend type safety         |
| Database            | MongoDB                         | Data storage                |
| ODM                 | Mongoose                        | Database modeling           |
| Authentication      | JWT                             | User authentication         |
| API Architecture    | REST API                        | Communication               |
| Railway Data Management | Application MongoDB and admin APIs | Railway data and operations |
| Payments            | bKash, Nagad, SSLCommerz        | Payment processing          |

**Recommendation:** Use TypeScript in both frontend and backend to maintain consistent types and reduce integration errors.

## 2.2 High-Level Architecture

```text
                     USERS
                       |
          +------------+------------+
          |                         |
       PASSENGER                   ADMIN
          |                         |
          +------------+------------+
                       |
                       v
               NEXT.JS FRONTEND
             TypeScript + Tailwind
                       |
                       v
                 REST API
                       |
                       v
              NODE.JS + EXPRESS
                       |
       +---------------+----------------+
       |               |                |
       v               v                v
  AUTH MODULE     BOOKING MODULE    PAYMENT MODULE
       |               |                |
       v               v                v
  JWT SERVICE     RAILWAY SERVICE   PAYMENT SERVICES
       |               |           /      |       \
       |               |        bKash   Nagad  SSLCommerz
       |               |
       |               v
       |       OFFICIAL RAILWAY API
       |               |
       +---------------+
                       |
                       v
                   MONGODB
```

This is the proposed logical architecture. Actual railway operations depend on the authorized API capabilities.

---

# 3. Application Architecture

The system will follow a layered and modular architecture.

## 3.1 Frontend Layer

**Technology:** Next.js App Router + TypeScript

Responsibilities:

- Display application pages.
- Handle user interactions.
- Manage form validation.
- Display train search results.
- Display booking information.
- Initiate payment workflows through the backend.
- Display payment and booking statuses.
- Provide passenger and admin dashboards.

### Frontend Modules

| ID     | Module              | Responsibility                    |
| ------ | ------------------- | --------------------------------- |
| FE-001 | Authentication      | Login and registration            |
| FE-002 | Train Search        | Search form                       |
| FE-003 | Train Results       | Search results                    |
| FE-004 | Train Details       | Train information                 |
| FE-005 | Seat Selection      | Seat selection interface          |
| FE-006 | Passenger Details   | Passenger information form        |
| FE-007 | Booking             | Booking workflow                  |
| FE-008 | Payment             | Payment selection and redirection |
| FE-009 | Ticket              | Confirmed ticket display          |
| FE-010 | Booking History     | Previous bookings                 |
| FE-011 | Passenger Dashboard | Passenger account                 |
| FE-012 | Admin Dashboard     | Administrative interface          |

### Frontend Directory Structure

```text
client/                         # Frontend project-এর সব code
│
├── public/                     # Logo, ছবি ও favicon-এর মতো static file
│
├── src/                        # Application-এর source code
│   ├── app/                    # Page ও URL route এখানে তৈরি হয়
│   │   ├── (public)/            # Login ছাড়া দেখা যায় এমন public page
│   │   │   ├── page.tsx         # Home page: /
│   │   │   ├── trains/         # Train search page: /trains
│   │   │   └── login/          # Login page: /login
│   │   │
│   │   ├── (passenger)/        # Login করা passenger-এর page group
│   │   │   ├── dashboard/      # Passenger dashboard
│   │   │   ├── bookings/       # নিজের booking list ও details
│   │   │   ├── tickets/        # নিজের ticket দেখার page
│   │   │   └── profile/        # Profile দেখা ও edit করার page
│   │   │
│   │   ├── admin/              # Admin panel-এর page
│   │   │   ├── dashboard/      # Admin dashboard
│   │   │   ├── users/          # User management page
│   │   │   ├── bookings/       # Booking management page
│   │   │   └── payments/       # Payment record দেখার page
│   │   │
│   │   ├── payment/            # Payment result page-গুলো
│   │   │   ├── success/        # Payment সফল হলে দেখায়
│   │   │   ├── failed/         # Payment ব্যর্থ হলে দেখায়
│   │   │   └── cancelled/      # Payment বাতিল হলে দেখায়
│   │   │
│   │   └── layout.tsx          # App-এর page-গুলোর shared layout
│   │
│   ├── components/             # একাধিক page-এ ব্যবহারযোগ্য UI
│   │   ├── ui/                 # Button, input, dialog-এর মতো ছোট component
│   │   ├── shared/             # Shared search form বা card
│   │   ├── forms/              # Reusable form component
│   │   └── layout/             # Header, footer, navigation
│   │
│   ├── features/               # Feature অনুযায়ী UI ও logic
│   │   ├── auth/               # Login ও registration-এর code
│   │   ├── trains/             # Train search-এর code
│   │   ├── bookings/           # Booking ও seat selection-এর code
│   │   ├── payments/           # Payment flow-এর code
│   │   └── tickets/            # Ticket display/download-এর code
│   │
│   ├── hooks/                  # Reusable React hooks
│   ├── lib/                    # Helper function ও shared library setup
│   ├── services/               # Backend API-তে request পাঠানোর function
│   ├── types/                  # TypeScript type ও interface
│   └── config/                 # Frontend configuration
│
└── package.json                # Frontend dependency ও run command
```

**মনে রাখুন:** `(public)` ও `(passenger)` হলো Next.js route group—URL-এ এই নামগুলো আসে না। যেমন `app/(public)/trains/` page-এর URL হবে `/trains`।
### Frontend Architecture Rules

1. Use Server Components by default.
2. Use Client Components only when interactivity is required.
3. Keep API communication inside service modules.
4. Reuse common UI components.
5. Keep feature-specific components inside their feature folders.
6. Validate forms before submitting.
7. Never store payment secrets in frontend environment variables.
8. Never trust client-provided prices or booking statuses.

---

# 4. Backend Architecture

**Technology:** Node.js + Express.js + TypeScript

The backend will be responsible for business logic, authentication, authorization, database operations, railway integration, and payment processing.

## 4.1 Backend Modules

| ID     | Module              | Responsibility                     |
| ------ | ------------------- | ---------------------------------- |
| BE-001 | Auth Module         | Authentication and registration    |
| BE-002 | User Module         | User profiles                      |
| BE-003 | Train Module        | Train search                       |
| BE-004 | Station Module      | Station information                |
| BE-005 | Schedule Module     | Train schedules                    |
| BE-006 | Seat Module         | Seat availability                  |
| BE-007 | Fare Module         | Fare information                   |
| BE-008 | Passenger Module    | Passenger information              |
| BE-009 | Booking Module      | Booking operations                 |
| BE-010 | Payment Module      | Payment management                 |
| BE-011 | Ticket Module       | Ticket information                 |
| BE-012 | Cancellation Module | Cancellation requests              |
| BE-013 | Refund Module       | Refund tracking                    |
| BE-014 | Notification Module | Notifications                      |
| BE-015 | Admin Module        | Administrative operations          |
| BE-016 | Report Module       | Reports and analytics              |
| BE-017 | Railway Integration | Official Railway API communication |
| BE-018 | Audit Module        | Activity records                   |

## 4.2 Backend Directory Structure

Backend হলো server-side অংশ। এটি API request নেয়, data যাচাই করে, business rules চালায় এবং MongoDB-তে data পড়ে/লেখে। `server/`-এর ভেতরের structure:

```text
server/                              # Backend project
├── src/
│   ├── config/                      # Database ও environment setup
│   │   ├── database.ts              # MongoDB connection
│   │   └── environment.ts           # Environment variable পড়া/যাচাই
│   ├── modules/                     # Feature অনুযায়ী backend code
│   │   ├── auth/                    # Register, login, authentication
│   │   ├── users/                   # Passenger ও admin account
│   │   ├── stations/                # Station CRUD ও search
│   │   ├── trains/                  # Train CRUD ও search
│   │   ├── routes/                  # Train কোন station দিয়ে যায়
│   │   ├── schedules/               # Train-এর দিন ও সময়সূচি
│   │   ├── coaches/                 # Train-এর coach configuration
│   │   ├── seats/                   # Coach-এর seat ও availability
│   │   ├── fares/                   # Admin-configured fare
│   │   ├── bookings/                # Seat hold ও booking lifecycle
│   │   ├── payments/                # Demo payment বা gateway payment
│   │   ├── tickets/                 # App-issued booking ticket
│   │   ├── cancellations/           # App cancellation workflow
│   │   ├── refunds/                 # Refund status ও record
│   │   └── admin/                   # Admin-only operation/report
│   ├── middlewares/                 # Request-এর আগে/পরে shared checks
│   │   ├── auth.middleware.ts       # User login/session যাচাই
│   │   ├── role.middleware.ts       # Admin permission যাচাই
│   │   ├── validation.middleware.ts # Request data যাচাই
│   │   └── error.middleware.ts      # Error response তৈরি
│   ├── utils/                       # Reusable helper function
│   ├── types/                       # Shared TypeScript type
│   ├── app.ts                       # Express app, routes ও middleware জোড়া
│   └── server.ts                    # Port-এ server চালু করা
├── .env                             # Local secret/config; Git-এ commit করবেন না
├── .env.example                     # Secret ছাড়া sample variable list
├── package.json                     # Backend dependency ও command
└── tsconfig.json                    # TypeScript configuration
```

### একটি feature folder-এর ভেতরে কী থাকবে?

যেমন `src/modules/trains/`-এ train API-এর কাজগুলো একসাথে থাকবে:

```text
trains/
├── train.model.ts        # MongoDB schema
├── train.routes.ts       # URL ও HTTP method
├── train.controller.ts   # Request/response সামলায়
├── train.service.ts      # Train-এর business logic
└── train.validation.ts   # Input validation rules
```

উদাহরণ: `POST /api/v1/trains` request route-এ আসে, controller body গ্রহণ করে, validation input পরীক্ষা করে, service permission ও business rules চালায়, তারপর model MongoDB-তে train save করে।

**এই project-এ `integrations/railway/` লাগবে না**, কারণ train data Bangladesh Railway API থেকে আসবে না। Admin panel থেকে নিজের database-এ train ও schedule যোগ করা হবে। Payment gateway এখনো ঠিক না হওয়ায় payment provider-specific folder পরে যোগ করা যাবে।
## 4.3 Backend Layer Responsibilities

| Layer        | Responsibility                               |
| ------------ | -------------------------------------------- |
| Routes       | Define API endpoints                         |
| Controllers  | Handle HTTP requests and responses           |
| Services     | Execute business logic                       |
| Models       | Define database schemas                      |
| Middlewares  | Authentication, authorization and validation |
| Integrations | Communicate with external services           |
| Utils        | Reusable helper functions                    |
| Config       | Environment and service configuration        |

### Request Flow

```text
Client Request
      |
      v
Express Route
      |
      v
Middleware
      |
      v
Controller
      |
      v
Service
      |
      +-----------> Database
      |
      +-----------> External API
      |
      v
Controller Response
      |
      v
Client
```

---

# 5. Database Architecture

**Database:** MongoDB

**ODM:** Mongoose

MongoDB will store application-specific records such as users, bookings, payments, and ticket references.

## 5.1 Main Collections

| Collection    | Purpose                                  |
| ------------- | ---------------------------------------- |
| users         | User accounts                            |
| roles         | Application roles, if managed separately |
| bookings      | Booking records                          |
| passengers    | Passenger details                        |
| payments      | Payment transactions                     |
| tickets       | Confirmed ticket references and details  |
| cancellations | Cancellation records                     |
| refunds       | Refund tracking                          |
| notifications | Notification history                     |
| auditLogs     | Important activity records               |

Additional train, station, or schedule collections may be used for permitted caching or synchronization, depending on the official API agreement.

## 5.2 Relationship Overview

```text
USER
 |
 | 1
 |
 | Many
BOOKINGS
 |
 +---------- PASSENGERS
 |
 +---------- PAYMENTS
 |
 +---------- TICKETS
 |
 +---------- CANCELLATIONS
                 |
                 |
               REFUNDS
```

The final schema, indexes, validation, and relationship rules will be defined in:

`docs/04-database-design.md`

## 5.3 Data Ownership

The application must distinguish between:

- Railway-owned authoritative information.
- Application-owned user information.
- Application booking references.
- Payment provider transaction records.
- Cached railway information.

The application must not treat a locally stored cached seat count as an authoritative live reservation.

---

# 6. Authentication Architecture

## 6.1 Authentication Technology

- JWT
- Secure password hashing
- Express authentication middleware
- Role-based authorization

## 6.2 Authentication Flow

```text
       USER
         |
         v
   LOGIN REQUEST
         |
         v
  EXPRESS AUTH API
         |
         v
  VERIFY CREDENTIALS
         |
      +--+--+
      |     |
   Invalid Valid
      |     |
      v     v
    Error  Generate JWT
              |
              v
        Return Session
              |
              v
        Authenticated
           Access
```

## 6.3 Authorization Flow

Every protected backend route must verify:

1. Is the user authenticated?
2. Is the token valid?
3. Is the token expired?
4. Does the user have the required role?
5. Does the user own the requested resource, when applicable?

## 6.4 Security Rules

- Store passwords as secure hashes.
- Keep JWT secrets on the backend.
- Use short-lived access tokens and a secure refresh strategy if required.
- Prefer secure, HttpOnly cookies for browser session tokens where appropriate.
- Protect against CSRF when using cookie-based authentication.
- Enforce authorization on the server.
- Never trust frontend role information.

---

# 7. Bangladesh Railway API Integration Architecture

## 7.1 Integration Objective

The application is intended to communicate with Bangladesh Railway's authorized Official API.

The integration module will act as a dedicated communication layer between the backend and railway services.

## 7.2 Integration Architecture

```text
       NEXT.JS FRONTEND
              |
              v
        EXPRESS BACKEND
              |
              v
      RAILWAY SERVICE LAYER
              |
              v
      RAILWAY API CLIENT
              |
              v
   AUTHORIZED RAILWAY API
              |
       +------+------+
       |      |      |
       v      v      v
     Train  Seat   Booking
     Data   Data   Operations
```

## 7.3 Expected Integration Capabilities

| ID      | Capability           | Purpose                               |
| ------- | -------------------- | ------------------------------------- |
| RAI-001 | Station Retrieval    | Get station information               |
| RAI-002 | Train Search         | Find matching trains                  |
| RAI-003 | Schedule Retrieval   | Retrieve train schedules              |
| RAI-004 | Seat Availability    | Retrieve current availability         |
| RAI-005 | Fare Retrieval       | Retrieve official fares               |
| RAI-006 | Booking Submission   | Submit booking requests               |
| RAI-007 | Booking Verification | Verify booking results                |
| RAI-008 | Ticket Retrieval     | Retrieve confirmed ticket information |
| RAI-009 | Cancellation         | Request cancellation, if supported    |

These are required capabilities, not confirmed public endpoints.

## 7.4 Integration Rules

- Use authorized API credentials.
- Follow official authentication requirements.
- Validate API responses.
- Handle rate limits.
- Handle network timeouts.
- Handle unavailable services.
- Log integration errors without exposing secrets.
- Respect official API usage restrictions.

## 7.5 API Access Dependency

Production integration cannot be completed until the project obtains:

- Official API documentation.
- Authorized API access.
- Required credentials.
- Sandbox or test access, if available.
- Approved usage permissions.
- Confirmed booking and cancellation capabilities.

**Important:** If official API access is not granted, the application must not pretend to provide real Bangladesh Railway booking or live availability.

---

# 8. Payment Architecture

## 8.1 Payment Providers

The application will support:

- bKash
- Nagad
- SSLCommerz

Each provider will have an independent integration module.

## 8.2 Payment Architecture Diagram

```text
             PASSENGER
                 |
                 v
           SELECT PAYMENT
                 |
                 v
           EXPRESS BACKEND
                 |
                 v
           PAYMENT SERVICE
                 |
        +--------+--------+
        |        |        |
        v        v        v
      bKash    Nagad   SSLCommerz
        |        |        |
        +--------+--------+
                 |
                 v
         PAYMENT CALLBACK
                 |
                 v
        BACKEND VERIFICATION
                 |
                 v
          UPDATE PAYMENT
                 |
                 v
       RECONCILE BOOKING STATUS
                 |
                 v
        OFFICIAL CONFIRMATION
                 |
                 v
          SHOW CONFIRMED TICKET
```

## 8.3 Payment Processing Flow

1. Passenger selects a booking option.
2. Backend validates the booking details.
3. Backend determines the payable amount from the authoritative source.
4. Backend creates a payment transaction record.
5. Passenger selects bKash, Nagad, or SSLCommerz.
6. Backend initiates payment with the selected provider.
7. Passenger completes the provider's payment process.
8. Provider sends a response or callback.
9. Backend verifies the transaction.
10. Backend updates the payment status.
11. Backend reconciles the payment with the official railway booking result.
12. Ticket information is displayed only after official confirmation.

## 8.4 Payment Integration Design

Each payment integration must implement the appropriate provider-specific operations:

| Operation        | Responsibility                           |
| ---------------- | ---------------------------------------- |
| Initiate Payment | Create a payment session                 |
| Verify Payment   | Verify the transaction                   |
| Handle Callback  | Process provider responses               |
| Update Payment   | Update internal transaction status       |
| Reconcile        | Resolve uncertain transaction outcomes   |
| Refund           | Process or track refunds where supported |

## 8.5 Payment Safety Rules

- Payment amounts must be calculated on the backend.
- Never expose merchant secrets to the browser.
- Verify every payment using provider-approved methods.
- Use unique transaction references.
- Handle duplicate callbacks idempotently.
- Keep payment and booking statuses separate.
- Never issue a confirmed ticket solely because the payment succeeded.
- Reconcile uncertain outcomes before retrying an operation that could create duplicate bookings.

---

# 9. Booking Architecture

## 9.1 Booking Workflow

```text
        SEARCH TRAIN
             |
             v
       SELECT TRAIN
             |
             v
      CHECK AVAILABILITY
             |
             v
      SELECT CLASS/SEAT
             |
             v
      ENTER PASSENGER DATA
             |
             v
      VALIDATE BOOKING
             |
             v
       OFFICIAL BOOKING
        / RESERVATION
             |
       +-----+-----+
       |           |
    Failed      Accepted
       |           |
       v           v
     Error     PAYMENT FLOW
                   |
                   v
            VERIFY PAYMENT
                   |
                   v
          VERIFY BOOKING RESULT
                   |
             +-----+-----+
             |           |
          Failed      Confirmed
             |           |
             v           v
       Reconciliation   TICKET
          Required      DISPLAY
```

The exact order of official reservation and payment operations must follow the authorized Railway API's booking protocol.

## 9.2 Booking State Management

| State           | Description                    |
| --------------- | ------------------------------ |
| INITIATED       | Booking process started        |
| PENDING         | Waiting for external service   |
| PAYMENT_PENDING | Waiting for payment            |
| CONFIRMED       | Official confirmation received |
| FAILED          | Booking failed                 |
| CANCELLED       | Booking cancelled              |
| EXPIRED         | Booking process expired        |

## 9.3 Seat Reservation Considerations

- Seat availability must be checked using the official source.
- Availability may change between search and booking.
- Temporary seat locking must only be implemented if the official API supports it.
- The backend must handle concurrent booking requests.
- A booking must not be marked confirmed without official confirmation.

---

# 10. Notification Architecture

## 10.1 Notification Types

| Event                  | Notification          |
| ---------------------- | --------------------- |
| Registration           | Account confirmation  |
| Booking initiated      | Booking status update |
| Payment verified       | Payment status update |
| Ticket confirmed       | Ticket confirmation   |
| Booking failed         | Failure notification  |
| Cancellation requested | Cancellation status   |
| Refund updated         | Refund status         |

## 10.2 Notification Channels

Potential channels:

- Email
- SMS
- In-app notifications

The final providers and delivery methods will be selected separately.

---

# 11. Security Architecture

## 11.1 Security Layers

| Layer               | Security Control                                        |
| ------------------- | ------------------------------------------------------- |
| Frontend            | Input validation and secure session handling            |
| Backend             | Authentication and authorization                        |
| API                 | Rate limiting and request validation                    |
| Database            | Access control and secure credentials                   |
| Railway Integration | Protected API credentials                               |
| Payment Integration | Merchant secret protection and transaction verification |
| Deployment          | HTTPS and environment protection                        |

## 11.2 Security Requirements

- HTTPS in production.
- Secure password hashing.
- JWT validation.
- Role-based access control.
- Resource ownership checks.
- Request validation.
- Rate limiting.
- Secure CORS configuration.
- Protection against injection attacks.
- Protection against common web vulnerabilities.
- Sensitive information masking in logs.
- Secure backup procedures.
- Audit logging for important actions.

## 11.3 Payment Security

The backend must be the trusted source for payment status.

The frontend must never be allowed to independently mark a payment as successful.

## 11.4 Secret Management

Secrets must be stored in environment variables or an approved secrets manager.

Examples:

```env
MONGODB_URI=
JWT_SECRET=
RAILWAY_API_BASE_URL=
RAILWAY_API_KEY=

BKASH_APP_KEY=
BKASH_APP_SECRET=

NAGAD_MERCHANT_ID=
NAGAD_MERCHANT_PRIVATE_KEY=

SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
```

These are illustrative variable names. Exact credentials depend on the official integration documentation.

---

# 12. Error Handling Architecture

## 12.1 Error Flow

```text
      REQUEST
         |
         v
    EXPRESS API
         |
         v
    BUSINESS LOGIC
         |
    +----+-----+
    |          |
  Success    Error
    |          |
    v          v
 Response   Error Handler
               |
               v
         Log Error Safely
               |
               v
        Standard Response
```

## 12.2 External Service Errors

| Error                        | Expected Handling            |
| ---------------------------- | ---------------------------- |
| Railway API timeout          | Return service timeout       |
| Railway API unavailable      | Return service unavailable   |
| Invalid Railway response     | Reject invalid response      |
| Payment initiation failure   | Mark initiation as failed    |
| Payment callback invalid     | Reject and log securely      |
| Payment verification pending | Keep status pending          |
| Database unavailable         | Return service error         |
| Duplicate transaction        | Prevent duplicate processing |

## 12.3 Retry Strategy

Retries should be used carefully.

- Read-only requests may be retried with bounded backoff.
- Payment verification may be retried according to provider guidance.
- Booking creation must not be blindly retried.
- Use idempotency keys or provider-supported request references where available.
- Uncertain booking outcomes must be reconciled before another booking attempt.

---

# 13. Logging and Monitoring Architecture

## 13.1 Logging Requirements

The system should record:

- API errors
- Authentication failures
- Payment events
- Booking events
- Railway integration errors
- Database errors
- Administrative actions
- Important status transitions

## 13.2 Monitoring Requirements

Monitor:

- API response times
- Railway API availability
- Payment provider availability
- Booking failure rates
- Payment verification failures
- Database connectivity
- Server resource usage

Sensitive information such as passwords, tokens, merchant secrets, and complete payment credentials must never be written to logs.

---

# 14. Deployment Architecture

## 14.1 Proposed Deployment

```text
                INTERNET
                    |
                    v
             NEXT.JS HOSTING
                    |
                    v
             EXPRESS HOSTING
                    |
          +---------+---------+
          |                   |
          v                   v
      MONGODB            EXTERNAL SERVICES
       ATLAS              /          \
                         /            \
                 RAILWAY API      PAYMENT APIs
                                  /    |     \
                               bKash Nagad SSLCommerz
```

Hosting providers will be selected separately.

## 14.2 Environments

| Environment | Purpose                      |
| ----------- | ---------------------------- |
| Development | Local development            |
| Testing     | Automated and manual testing |
| Staging     | Integration testing          |
| Production  | Live deployment              |

## 14.3 Deployment Requirements

- Frontend and backend deployment must be configured separately.
- Database access must be restricted.
- HTTPS must be enabled.
- Production secrets must be protected.
- CORS must use approved frontend origins.
- Logging and monitoring must be enabled.
- Backups and recovery procedures must be established.
- Production integrations must use approved credentials.

---

# 15. Architecture Decisions

| Decision ID | Decision                         | Reason                                |
| ----------- | -------------------------------- | ------------------------------------- |
| ADR-001     | Next.js App Router               | Modern React application architecture |
| ADR-002     | TypeScript                       | Better type safety                    |
| ADR-003     | Express.js                       | Backend REST API                      |
| ADR-004     | MongoDB                          | Flexible application data storage     |
| ADR-005     | Mongoose                         | Structured MongoDB modeling           |
| ADR-006     | JWT                              | API authentication                    |
| ADR-007     | Modular Backend                  | Easier maintenance                    |
| ADR-008     | Separate Integration Layer       | Isolate external services             |
| ADR-009     | Separate Payment Modules         | Provider-specific implementation      |
| ADR-010     | Server-side Payment Verification | Transaction security                  |
| ADR-011     | Official Railway API             | Authoritative railway integration     |
| ADR-012     | REST API                         | Frontend-backend communication        |

---

# 16. Architecture Constraints

| ID        | Constraint                                                                      |
| --------- | ------------------------------------------------------------------------------- |
| ARC-C-001 | Bangladesh Railway API integration is out of scope by project decision.                               |
| ARC-C-002 | Railway API capabilities determine the final booking architecture.              |
| ARC-C-003 | Payment integrations require approved merchant credentials.                     |
| ARC-C-004 | Official cancellation rules determine cancellation architecture.                |
| ARC-C-005 | External services may experience downtime.                                      |
| ARC-C-006 | Production booking cannot be guaranteed without authorized railway integration. |

---

# 17. Open Architecture Questions

| ID      | Question                                                        | Status |
| ------- | --------------------------------------------------------------- | ------ |
| AOQ-001 | What official Railway API authentication method is required?    | Open   |
| AOQ-002 | Does the Railway API provide a booking sandbox?                 | Open   |
| AOQ-003 | Does the Railway API support seat locking?                      | Open   |
| AOQ-004 | Does the Railway API support booking confirmation verification? | Open   |
| AOQ-005 | Which API version will be used?                                 | Open   |
| AOQ-006 | What are the API rate limits?                                   | Open   |
| AOQ-007 | Which bKash merchant API version is approved?                   | Open   |
| AOQ-008 | Which Nagad merchant API version is approved?                   | Open   |
| AOQ-009 | Which SSLCommerz integration method is approved?                | Open   |
| AOQ-010 | Which hosting provider will be selected?                        | Open   |
| AOQ-011 | Which email and SMS providers will be used?                     | Open   |

---

# 18. Future Architecture Improvements

Potential future improvements:

- Redis caching, if appropriate.
- Background job processing.
- Message queue for asynchronous notifications.
- Advanced monitoring.
- Automated reconciliation jobs.
- Dedicated mobile application.
- Horizontal scaling.
- Read replicas for database-heavy workloads.

These improvements should be introduced only when actual requirements justify them.

---

# 19. Conclusion

This architecture defines the proposed technical structure of the Railway Ticket Booking System.

The system will use a modular Next.js and Express.js architecture, MongoDB for application data, JWT-based authentication, and separate integrations for Bangladesh Railway's authorized API and the three selected payment providers.

The most important architectural principle is that railway booking confirmation and payment verification must be treated as separate processes.

The final production architecture will depend on the capabilities and permissions provided by Bangladesh Railway and the payment providers.

---

# 20. Document Change History

| Version | Date          | Description                   |
| ------- | ------------- | ----------------------------- |
| 1.0     | December 2026 | Initial architecture document |

**End of Document**


---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).

