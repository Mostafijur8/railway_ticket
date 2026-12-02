# 07. Security Requirements
## Railway Ticket Booking System – Bangladesh Railway

**Document Version:** 1.0  
**Status:** Draft  
**Backend:** Node.js + Express.js + TypeScript  
**Database:** MongoDB + Mongoose  
**Authentication:** JWT  
**API:** REST API

---

# 1. Introduction

This document defines the security requirements for the Railway Ticket Booking System.

The purpose is to protect user accounts, passenger information, booking records, payment transactions, and administrative operations from unauthorized access and security threats.

Security must be considered throughout development, testing, deployment, and maintenance.

## 1.1 Security Objectives

- Protect user accounts.
- Prevent unauthorized access.
- Secure passenger information.
- Protect booking and payment records.
- Prevent fraudulent transactions.
- Secure communication with external APIs.
- Maintain audit logs.
- Protect administrative operations.
- Maintain data confidentiality, integrity, and availability.

---

# 2. Authentication Security

Authentication verifies the identity of a user.

The system will use JSON Web Token (JWT) based authentication.

## 2.1 User Authentication

Users must authenticate before accessing protected features.

Protected features include:

- User profile management.
- Booking creation.
- Booking history.
- Passenger management.
- Payment operations.
- Ticket access.

Public features may include:

- Homepage.
- Train search.
- Public train information.

Actual access requirements may depend on official Railway integration rules.

## 2.2 JWT Security

JWT must be generated and verified securely.

Requirements:

- Use a strong, randomly generated JWT secret.
- Store secrets in environment variables.
- Set appropriate token expiration.
- Verify token signatures on protected requests.
- Validate token expiration and claims.
- Never expose JWT secrets to the frontend.
- Do not accept unsigned or improperly signed tokens.

Example environment variables:

```env
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=another-long-random-secret
JWT_REFRESH_EXPIRES_IN=7d
```

These are example settings, not production credentials.

## 2.3 Token Storage

Preferred approach:

- Store authentication tokens in Secure, HttpOnly cookies.
- Enable the Secure flag in production.
- Configure an appropriate SameSite policy.
- Protect cookie-based state-changing requests against CSRF.
- Never expose authentication secrets in URLs.

If Bearer token authentication is selected, use a carefully designed secure token-storage strategy.

## 2.4 Logout

Logout must:

- Clear authentication cookies or invalidate the relevant session.
- Prevent reuse of revoked refresh tokens.
- Handle expired sessions safely.

---

# 3. Authorization and Role-Based Access Control

Authorization determines what an authenticated user is allowed to do.

The system will use Role-Based Access Control (RBAC).

## 3.1 User Roles

| Role | Description |
|---|---|
| GUEST | Unauthenticated visitor |
| PASSENGER | Registered passenger |
| ADMIN | Application administrator |
| SUPER_ADMIN | Highest-level administrator |

## 3.2 Permission Requirements

### Guest

- Access public pages.
- Search available public train information.
- Register and log in.

### Passenger

- Manage own profile.
- Create bookings.
- View own bookings.
- Manage permitted passenger records.
- Initiate payments.
- Access own tickets.

### Admin

- View user records.
- Manage permitted account statuses.
- View booking records.
- View payment records.
- Access operational reports.

### Super Admin

- All permitted administrative operations.
- Manage administrative permissions.
- Access audit logs.
- Manage system settings.

## 3.3 Authorization Rules

- Verify roles on the backend.
- Do not rely only on frontend route protection.
- Passengers must not access other passengers' private records.
- Admin operations must be permission-controlled.
- Sensitive actions must be logged.
- Prevent privilege escalation.

---

# 4. Password Security

Passwords must be stored securely.

Requirements:

- Hash passwords using bcrypt or another approved password-hashing algorithm.
- Never store plain-text passwords.
- Never return password hashes in API responses.
- Enforce reasonable password strength.
- Validate password changes.
- Require current-password verification where appropriate.
- Protect password reset processes.
- Avoid revealing whether an email address exists during password recovery.

Suggested password requirements:

- Minimum length: 8 characters.
- Encourage uppercase and lowercase letters.
- Encourage numbers and special characters.
- Reject commonly used or compromised passwords where feasible.

Password reset tokens must be random, short-lived, single-use, and securely stored.

---

# 5. API Security

The REST API must be protected against common application attacks.

## 5.1 Input Validation

Validate all incoming data.

Examples:

- Email format.
- Phone number format.
- Password length.
- MongoDB ObjectId format.
- Journey date.
- Station identifiers.
- Passenger details.
- Payment provider.
- Booking identifiers.

Use a validation library such as Zod or express-validator.

## 5.2 NoSQL Injection Protection

Requirements:

- Validate request parameters.
- Avoid passing raw user input directly into MongoDB queries.
- Use Mongoose schema validation.
- Reject unexpected query operators.
- Avoid unsafe dynamic query construction.

## 5.3 Rate Limiting

Apply rate limits to sensitive endpoints.

Examples:

- Login.
- Registration.
- Password reset.
- Train search.
- Booking creation.
- Payment initiation.
- Payment verification.

Rate limits should be appropriate for each endpoint and account for legitimate user activity.

## 5.4 CORS Security

Configure CORS to allow only approved frontend origins.

Example:

```env
CLIENT_ORIGIN=http://localhost:3000
```

Production should use the actual approved frontend origin.

Avoid wildcard origins when credentials are enabled.

## 5.5 HTTP Security Headers

Use Helmet or equivalent security controls.

Configure suitable headers, including:

- Content-Security-Policy.
- X-Content-Type-Options.
- Referrer-Policy.
- Strict-Transport-Security in HTTPS production environments.

---

# 6. Database Security

The system uses MongoDB and Mongoose.

## 6.1 Database Access

- Use a dedicated database account.
- Apply least-privilege permissions.
- Restrict database network access.
- Require authentication.
- Use TLS for database connections.
- Keep database credentials in environment variables.

## 6.2 Sensitive Data Protection

Protect:

- User information.
- Passenger information.
- Booking records.
- Payment references.
- Authentication-related data.

Do not store unnecessary sensitive information.

Where sensitive data must be stored, use appropriate encryption and access restrictions.

## 6.3 Data Integrity

- Use schema validation.
- Add appropriate unique indexes.
- Validate ownership before updates.
- Prevent duplicate transaction references where appropriate.
- Use atomic database operations for critical state changes.
- Maintain consistency between booking and payment records.

MongoDB transactions may be used where supported by the deployment topology.

External Railway and payment-provider operations cannot be included in a MongoDB transaction.

## 6.4 Backup Security

- Maintain regular database backups.
- Restrict backup access.
- Encrypt backups where supported.
- Test restoration procedures.
- Define an appropriate retention policy.

---

# 7. Payment Security

Payment security is a critical requirement.

Supported providers:

- bKash.
- Nagad.
- SSLCommerz.

Each provider must be integrated using its official merchant documentation.

## 7.1 Payment Credentials

- Store merchant credentials in environment variables or an approved secret manager.
- Never expose secret keys in frontend code.
- Never commit credentials to GitHub.
- Restrict access to production credentials.
- Rotate credentials when required.

Example:

```env
BKASH_APP_KEY=your-app-key
BKASH_APP_SECRET=your-app-secret
BKASH_USERNAME=your-username
BKASH_PASSWORD=your-password

NAGAD_MERCHANT_ID=your-merchant-id
NAGAD_MERCHANT_NUMBER=your-merchant-number

SSLCOMMERZ_STORE_ID=your-store-id
SSLCOMMERZ_STORE_PASSWORD=your-store-password
```

These are illustrative environment variable names. Actual fields depend on provider documentation and merchant account configuration.

## 7.2 Payment Verification

The backend must:

1. Initiate payment through the authorized provider API.
2. Store the internal payment reference.
3. Receive the provider's callback or webhook.
4. Verify callback authenticity.
5. Verify transaction status with the provider when required.
6. Validate the amount and currency.
7. Prevent duplicate processing.
8. Update payment status.
9. Continue the booking workflow only after successful verification.

## 7.3 Payment Integrity

- Never trust payment success from frontend redirects alone.
- Verify payment using server-side provider communication.
- Prevent duplicate payment processing.
- Validate transaction references.
- Record payment status changes.
- Handle delayed and duplicate callbacks.
- Reconcile uncertain transactions.

## 7.4 Booking and Payment Separation

Payment success does not automatically guarantee Railway ticket confirmation.

The system must maintain separate booking and payment states.

A booking must be marked CONFIRMED only after authoritative Railway confirmation.

If payment succeeds but Railway confirmation is uncertain or unsuccessful, the system must use an appropriate reconciliation or refund workflow.

---

# 8. Bangladesh Railway API Security

The system will connect to Bangladesh Railway through an authorized integration.

Requirements:

- Obtain official API access.
- Follow the official authentication mechanism.
- Store Railway credentials securely.
- Never expose Railway credentials to the frontend.
- Validate all Railway API responses.
- Use HTTPS where supported.
- Apply appropriate timeout and retry policies.
- Log integration failures without exposing secrets.
- Respect official rate limits and data usage policies.

The exact security requirements depend on the official API documentation.

Do not assume that all booking, cancellation, refund, or seat availability operations are supported.

---

# 9. Frontend Security

The Next.js frontend must follow secure development practices.

Requirements:

- Do not expose secret environment variables.
- Use `NEXT_PUBLIC_` only for values intended to be public.
- Validate form input.
- Avoid rendering untrusted HTML.
- Protect authenticated routes.
- Handle expired sessions safely.
- Avoid exposing private API responses.
- Use HTTPS in production.
- Do not store sensitive payment credentials in browser storage.

Frontend protection does not replace backend authentication and authorization.

---

# 10. Data Privacy

The system must collect only information necessary for its operations.

## 10.1 Personal Information

Protect:

- Full name.
- Email address.
- Phone number.
- Passenger information.
- Booking history.

## 10.2 Data Access

- Users can access their own records.
- Administrators can access records only according to their permissions.
- Sensitive information must be masked when full access is unnecessary.
- Access to sensitive records should be auditable.

## 10.3 Data Retention

Define retention rules for:

- User accounts.
- Booking records.
- Payment records.
- Ticket information.
- Audit logs.
- Integration logs.

Retention must comply with applicable legal, contractual, Railway, and payment-provider requirements.

---

# 11. Logging and Monitoring

The backend must maintain security-related logs.

Important events:

- Successful login.
- Failed login.
- Logout.
- Password changes.
- Account status changes.
- Role or permission changes.
- Booking creation.
- Payment status changes.
- Cancellation requests.
- Refund updates.
- Administrative actions.
- Railway API failures.

Logs must not contain:

- Passwords.
- JWT secrets.
- Refresh tokens.
- Payment PINs.
- Merchant passwords.
- Full sensitive payment credentials.

Monitoring should detect unusual activity and repeated failures.

---

# 12. Common Security Threats and Prevention

| Threat | Prevention |
|---|---|
| Brute Force Attack | Rate limiting and login protection |
| SQL / NoSQL Injection | Input validation and safe queries |
| Cross-Site Scripting (XSS) | Output encoding and safe rendering |
| Cross-Site Request Forgery (CSRF) | CSRF protection for cookie-based authentication |
| Unauthorized Access | JWT verification and RBAC |
| Privilege Escalation | Backend permission checks |
| Payment Fraud | Server-side transaction verification |
| Duplicate Transactions | Idempotency and transaction references |
| Credential Leakage | Environment variables and secret management |
| Data Exposure | Access control and data minimization |
| Session Hijacking | Secure cookies and HTTPS |
| API Abuse | Rate limiting and monitoring |

---

# 13. Error Handling Security

Error messages must not expose:

- Database connection strings.
- Internal server paths.
- Secret values.
- Stack traces in production.
- Raw provider credentials.
- Private user information.

Use safe, standardized API error responses.

Detailed diagnostic information should be stored in restricted server logs.

---

# 14. Deployment Security

Production deployment must include:

- HTTPS.
- Secure environment variables.
- Restricted database access.
- Production CORS configuration.
- Secure cookies.
- Proper JWT secrets.
- Payment gateway production credentials.
- Railway integration credentials, if authorized.
- Error monitoring.
- Backup strategy.
- Dependency updates.
- Access-controlled deployment accounts.

Development and production credentials must be separate.

---

# 15. Security Testing Requirements

Security testing must include:

- Authentication testing.
- Authorization testing.
- Password security testing.
- Input validation testing.
- NoSQL injection testing.
- XSS testing.
- CSRF testing where applicable.
- Rate-limit testing.
- Payment callback verification testing.
- Duplicate transaction testing.
- Sensitive data exposure testing.
- Admin permission testing.

Security issues must be addressed before production release.

---

# 16. Security Acceptance Criteria

The system will meet its initial security requirements when:

- Passwords are securely hashed.
- JWT validation works correctly.
- Protected routes require authentication.
- Backend role permissions are enforced.
- Users cannot access other users' private records.
- Secrets are not exposed in frontend code or source control.
- API inputs are validated.
- Sensitive endpoints have rate limits.
- Payment callbacks are verified.
- Duplicate payment processing is prevented.
- Database access is restricted.
- Sensitive information is excluded from logs.
- Production communication uses HTTPS.
- Backup and recovery procedures are tested.

---

# 17. Open Security Questions

1. Which official authentication mechanism does Bangladesh Railway provide?
2. Which Railway credentials and access scopes will be issued?
3. Which payment-provider security and callback requirements apply?
4. Which personal data must be collected for railway bookings?
5. What data retention requirements apply?
6. Which hosting and database security features will be available?
7. What incident response and recovery procedures will be adopted?

These questions must be resolved before production deployment.

---

# 18. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | 2026-12-01 | Initial security requirements document |

---

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).
