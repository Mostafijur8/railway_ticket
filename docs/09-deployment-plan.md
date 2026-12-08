# 09. Deployment Plan
## Railway Ticket Booking System – Bangladesh Railway

**Document Version:** 1.0  
**Status:** Draft  
**Frontend:** Next.js + TypeScript  
**Backend:** Node.js + Express.js + TypeScript  
**Database:** MongoDB Atlas

---

# 1. Introduction

This document defines the deployment strategy for the Railway Ticket Booking System.

The purpose is to establish a reliable process for deploying, configuring, monitoring, and maintaining the application in development, staging, and production environments.

The deployment process covers:

- Frontend hosting.
- Backend hosting.
- Database hosting.
- Environment configuration.
- External API integration.
- CI/CD pipeline.
- Domain and HTTPS configuration.
- Monitoring and backup.
- Production release and rollback.

---

# 2. Deployment Architecture

The application will use a separated deployment architecture.

## 2.1 Deployment Components

| Component | Technology | Proposed Platform |
|---|---|---|
| Frontend | Next.js | Vercel |
| Backend | Node.js + Express.js | Render / Railway / VPS |
| Database | MongoDB | MongoDB Atlas |
| Source Control | Git | GitHub |
| CI/CD | GitHub Actions | GitHub |
| Image Storage | Image Hosting Service | As required |

The final hosting providers must be selected based on cost, availability, security, and operational requirements.

## 2.2 High-Level Architecture

```text
                 Users
                   |
                   v
             Next.js Frontend
                 Vercel
                   |
                   v
             Express Backend
             Render / VPS
                   |
          +--------+--------+
          |        |        |
          v        v        v
      MongoDB   Railway   Payment
      Atlas     API       Gateways
                          |
                    +-----+-----+
                    |     |     |
                   bKash Nagad SSLCommerz
```

Bangladesh Railway and payment gateways are external systems. Their actual availability and integration permissions must be confirmed.

---

# 3. Environment Strategy

The project will use separate environments.

## 3.1 Development Environment

Used during local development.

Components:

- Local Next.js frontend.
- Local Express backend.
- Development MongoDB database.
- Mock Railway API responses if authorized access is unavailable.
- Payment sandbox credentials, where available.

Example:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:5000
```

## 3.2 Staging Environment

Used for integration testing before production.

Components:

- Staging frontend.
- Staging backend.
- Separate staging database.
- External API test credentials, where provided.
- Payment sandbox environment.

## 3.3 Production Environment

Used by real users.

Components:

- Production frontend.
- Production backend.
- Production MongoDB database.
- Authorized Railway API credentials.
- Approved payment merchant credentials.
- HTTPS and monitoring.

Never use development credentials in production.

---

# 4. Frontend Deployment

## 4.1 Platform

Proposed platform: Vercel.

The Next.js frontend can be deployed by connecting the GitHub repository to Vercel.

## 4.2 Deployment Steps

1. Create a GitHub repository.
2. Push the frontend code.
3. Sign in to Vercel.
4. Import the GitHub repository.
5. Select the correct project root directory.
6. Configure environment variables.
7. Deploy the application.
8. Verify the production URL.

## 4.3 Frontend Environment Variables

Client `.env` for local development:

```env
BETTER_AUTH_URL=http://localhost:5000
RAILWAY_API_URL=http://localhost:5000/api/v1
```

In production, set these values in the hosting provider's environment settings.

```env
BETTER_AUTH_URL=https://api.your-domain.com
RAILWAY_API_URL=https://api.your-domain.com/api/v1
```

Only expose values through `NEXT_PUBLIC_` when they are intentionally public.

Never place JWT secrets, payment credentials, or Railway API secrets in frontend environment variables.

---

# 5. Backend Deployment

## 5.1 Platform

Possible hosting options:

- Render.
- Railway.
- VPS.

The final provider should support the required Node.js runtime, persistent environment configuration, HTTPS, logging, and background processing where needed.

## 5.2 Backend Deployment Steps

1. Create a GitHub repository or configure the server folder as a repository.
2. Push backend source code.
3. Create a backend service on the selected hosting platform.
4. Connect the GitHub repository.
5. Configure the root directory.
6. Set the build command.
7. Set the start command.
8. Configure environment variables.
9. Deploy the service.
10. Test the health endpoint.

Example commands:

```bash
npm install
npm run build
npm start
```

These commands assume the backend `package.json` defines the corresponding scripts.

## 5.3 Health Check Endpoint

Recommended endpoint:

```http
GET /api/v1/health
```

Example response:

```json
{
  "success": true,
  "message": "Server is running",
  "data": {
    "status": "healthy"
  }
}
```

Do not expose database credentials, internal paths, or sensitive service information in health responses.

---

# 6. Database Deployment

## 6.1 Platform

Proposed database hosting: MongoDB Atlas.

## 6.2 Database Setup

1. Create a MongoDB Atlas account.
2. Create a project.
3. Create a database cluster.
4. Create a dedicated database user.
5. Configure network access.
6. Obtain the MongoDB connection string.
7. Add it to the backend environment variables.
8. Test the database connection.

Example database name:

```text
railway_ticket_booking
```

Example environment variable:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER_HOST/railway_ticket_booking
```

The connection string is an example. Replace all placeholders with actual values.

## 6.3 Database Security

- Use a dedicated database user.
- Apply least-privilege access.
- Restrict network access.
- Use secure connection settings.
- Keep credentials private.
- Configure backups.
- Test database restoration.

---

# 7. Environment Variables

Environment variables must be configured separately for each environment.

## 7.1 Backend Environment Variables

Example `.env`:

```env
NODE_ENV=development
PORT=5000

CLIENT_ORIGIN=http://localhost:3000

MONGODB_URI=your-mongodb-connection-string

JWT_SECRET=your-access-token-secret
JWT_EXPIRES_IN=15m

JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d

RAILWAY_API_BASE_URL=official-api-url-if-authorized
RAILWAY_API_KEY=your-railway-api-key

BKASH_APP_KEY=your-bkash-app-key
BKASH_APP_SECRET=your-bkash-app-secret

NAGAD_MERCHANT_ID=your-nagad-merchant-id

SSLCOMMERZ_STORE_ID=your-store-id
SSLCOMMERZ_STORE_PASSWORD=your-store-password
```

All names and values must be adjusted according to actual integration documentation.

## 7.2 Environment Variable Rules

- Keep exactly one ignored `.env` file in each app directory: `client/.env` and `server/.env`.
- Never commit `.env` files or expose server secrets to the browser.
- Configure production values in the hosting provider rather than adding more env files.
- Use separate secrets for development and production.
- Restrict access to production environment variables.
- Rotate credentials when necessary.
- Never expose private backend secrets to the browser.

## 7.3 Server `.env` Variable Reference

```env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:3000
MONGODB_URI=<your-mongodb-connection-string>
BETTER_AUTH_URL=http://localhost:5000
JWT_EXPIRES_IN=900
JWT_SECRET=<random-secret-at-least-32-characters>
BETTER_AUTH_SECRET=<different-random-secret-at-least-32-characters>
RESEND_API_KEY=<optional-resend-api-key>
EMAIL_FROM="Railway <no-reply@example.com>"
CLIENT_PUBLIC_URL=https://<public-client-host>
```

Password reset emails are sent through Resend when `RESEND_API_KEY` and `EMAIL_FROM` are configured. The sender domain in `EMAIL_FROM` must be verified in Resend. `CLIENT_PUBLIC_URL` controls the public reset-password page origin and is also used by SSLCommerz callbacks.

For SSLCommerz, configure the following only in the backend environment:

```env
PAYMENT_PROVIDER=SSLCOMMERZ
SSLCOMMERZ_MODE=sandbox
SSLCOMMERZ_STORE_ID=<sandbox-store-id>
SSLCOMMERZ_STORE_PASSWORD=<sandbox-store-password>
SSLCOMMERZ_CALLBACK_BASE_URL=https://<public-api-host>
CLIENT_PUBLIC_URL=https://<public-client-host>
```

Use `SSLCOMMERZ_MODE=live` only with approved live merchant credentials and HTTPS callback/client URLs. Never put store credentials in frontend settings, commits, chat, or logs. Leave `PAYMENT_PROVIDER=DEMO` when merchant configuration is unavailable.

---

# 8. Domain and HTTPS Configuration

The production application should use a custom domain where available.

Example:

```text
Frontend: https://your-domain.com
Backend:  https://api.your-domain.com
```

Requirements:

- Configure DNS records.
- Configure HTTPS certificates.
- Redirect HTTP traffic to HTTPS.
- Configure production CORS origins.
- Use Secure cookies.
- Verify frontend-to-backend communication.

The actual domain names depend on domain ownership and hosting configuration.

---

# 9. CI/CD Pipeline

CI/CD stands for Continuous Integration and Continuous Deployment.

GitHub Actions can automate code validation and deployment workflows.

## 9.1 Continuous Integration

On every pull request or relevant push:

1. Install dependencies.
2. Run linting.
3. Run TypeScript checks.
4. Run unit tests.
5. Run integration tests where configured.
6. Build the application.

## 9.2 Continuous Deployment

After successful validation:

1. Deploy to staging.
2. Run staging smoke tests.
3. Obtain production approval where required.
4. Deploy to production.
5. Verify health checks.
6. Monitor errors.

## 9.3 Example GitHub Actions Workflow

Suggested file:

```text
.github/workflows/ci.yml
```

Example:

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 24

      - name: Install Dependencies
        run: npm ci

      - name: Run Lint
        run: npm run lint

      - name: Run Tests
        run: npm test --if-present

      - name: Build Application
        run: npm run build
```

This is a starting template. Configure separate frontend and backend jobs if they are stored in separate directories or repositories.

Production deployment secrets must be stored in GitHub Actions secrets or an approved deployment secret manager.

---

# 10. External API Deployment Configuration

## 10.1 Bangladesh Railway data and ticket status

This application does not connect to Bangladesh Railway and has no authorization to reserve official railway inventory. Train names and timetable details may be based on public information; seats, availability, fares, bookings, and tickets are managed by this application. Do not describe an application-issued ticket as an official Bangladesh Railway ticket or promise that it reserves a Railway seat.

Only integrate Railway APIs if formal access and permission are obtained.

## 10.2 Payment Gateway Integration

Production payment integration requires approved merchant accounts and credentials.

Providers:

- bKash.
- Nagad.
- SSLCommerz.

SSLCommerz is implemented as hosted checkout. Production payment use requires:

- An approved merchant account and live credentials.
- Public HTTPS callback and client URLs.
- Server-side validation of provider transactions before booking confirmation.
- Operational review of transactions marked for reconciliation.
- A separately implemented and tested refund flow before enabling in-app refunds.
- Separate sandbox and live environment configuration.

Sandbox mode does not transfer real money. Payment confirmation must follow SSLCommerz's current official integration documentation.

---

# 11. Deployment Checklist

## 11.1 Pre-Deployment

- [ ] Code reviewed.
- [ ] TypeScript checks passed.
- [ ] Linting passed.
- [ ] Unit tests passed.
- [ ] Integration tests passed.
- [ ] Environment variables prepared.
- [ ] Database configured.
- [ ] External integrations validated.
- [ ] Security checks completed.
- [ ] Backup plan prepared.

## 11.2 Frontend Deployment

- [ ] GitHub repository connected.
- [ ] Correct root directory selected.
- [ ] API URL configured.
- [ ] Production build successful.
- [ ] Domain configured.
- [ ] HTTPS working.
- [ ] Responsive UI checked.

## 11.3 Backend Deployment

- [ ] Hosting service configured.
- [ ] Build command configured.
- [ ] Start command configured.
- [ ] Environment variables added.
- [ ] Database connection successful.
- [ ] Health endpoint working.
- [ ] CORS configured.
- [ ] Logs accessible.

## 11.4 Production Verification

- [ ] Homepage loads.
- [ ] Registration works.
- [ ] Login works.
- [ ] Train search works.
- [ ] Booking workflow works.
- [ ] Payment verification works.
- [ ] Ticket confirmation is accurate.
- [ ] Admin permissions work.
- [ ] Monitoring is active.
- [ ] Backup procedure is verified.

---

# 12. Monitoring and Logging

Production monitoring should cover:

- Backend availability.
- API response times.
- Application errors.
- Database connectivity.
- External Railway API failures.
- Payment integration failures.
- Booking reconciliation failures.
- Background job failures.

Sensitive information must not be included in application logs.

Set alerts for critical booking and payment failures.

---

# 13. Backup and Recovery

## 13.1 Backup Strategy

- Configure automated database backups.
- Define backup frequency.
- Define retention periods.
- Restrict backup access.
- Encrypt backups where supported.
- Test restoration periodically.

## 13.2 Recovery Strategy

If a deployment fails:

1. Identify the failure.
2. Stop further risky operations if necessary.
3. Roll back to the last stable application version.
4. Check database and transaction consistency.
5. Reconcile pending bookings and payments.
6. Verify application health.
7. Document the incident.

Do not assume rolling back application code reverses external Railway bookings or payment transactions.

---

# 14. Production Release Strategy

The production release should follow controlled stages.

### Stage 1: Internal Testing

- Test core application features.
- Use mock Railway data where required.
- Use payment sandbox environments.

### Stage 2: Staging Validation

- Verify the complete integration flow.
- Validate database behavior.
- Perform security and performance testing.

### Stage 3: Limited Production Validation

- Confirm authorized Railway API access.
- Confirm production payment merchant setup.
- Validate approved production operations.
- Monitor carefully.

### Stage 4: General Production Release

- Enable approved user access.
- Monitor booking and payment operations.
- Maintain support and incident response procedures.

A real production release must not proceed without required official Railway authorization and payment-provider approval.

---

# 15. Rollback Plan

A rollback plan must be available for every production deployment.

Rollback conditions may include:

- Critical application failure.
- Authentication failure.
- Database connectivity failure.
- Booking workflow failure.
- Payment verification failure.
- Security vulnerability.

Rollback process:

1. Identify the last stable version.
2. Restore the stable application deployment.
3. Verify health checks.
4. Confirm database consistency.
5. Reconcile external transactions.
6. Notify relevant stakeholders.

Database schema changes must be designed with rollback compatibility in mind.

---

# 16. Deployment Acceptance Criteria

The deployment will be considered ready for production when:

- Frontend is deployed successfully.
- Backend is deployed successfully.
- Database connection is secure.
- Environment variables are configured correctly.
- HTTPS is enabled.
- Authentication works.
- API communication works.
- External integrations are authorized and validated.
- Payment callbacks are verified.
- Booking reconciliation works.
- Monitoring is configured.
- Backup and recovery procedures are tested.
- Critical deployment issues are resolved.

---

# 17. Open Questions

1. Which backend hosting provider will be selected?
2. Which production domain will be used?
3. Is official Bangladesh Railway API access available?
4. Which Railway operations are authorized?
5. Are production bKash, Nagad, and SSLCommerz merchant credentials available?
6. What backup retention period is required?
7. What availability and recovery targets are required?
8. Who will approve production deployment?

---

# 18. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | 2026-12-01 | Initial deployment plan |

---

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).
