# 06. UI/UX Requirements
## Railway Ticket Booking System – Bangladesh Railway

**Document Version:** 1.0  
**Status:** Draft  
**Frontend:** Next.js App Router + TypeScript  
**Styling:** Tailwind CSS  
**UI Components:** shadcn/ui

---

# 1. Introduction

This document defines the User Interface (UI) and User Experience (UX) requirements for the Railway Ticket Booking System.

The application should provide a modern, responsive, accessible, and user-friendly interface for passengers and administrators.

The design should make train searching, booking, payment, and ticket management simple and understandable.

## 1.1 Design Goals

- Modern and professional appearance.
- Simple navigation.
- Mobile-first responsive design.
- Easy train searching and booking.
- Clear booking and payment status.
- Accessible forms and components.
- Consistent design across all pages.
- Fast loading and smooth interactions.

---

# 2. Design System

## 2.1 Color Palette

The application will use a professional railway-inspired color system.

| Color | Purpose |
|---|---|
| Primary Green | Main brand color and primary actions |
| Dark Green | Navigation and important headings |
| White | Main backgrounds and cards |
| Light Gray | Section backgrounds |
| Dark Gray | Main text |
| Success Green | Successful operations |
| Warning Orange | Pending operations |
| Error Red | Failed operations |

Exact HEX color values should be finalized during UI implementation.

## 2.2 Typography

Recommended fonts:

- Inter
- Hind Siliguri for Bangla text

Typography should have:

- Clear heading hierarchy.
- Readable body text.
- Consistent font sizes.
- Appropriate line spacing.
- Good readability on mobile screens.

## 2.3 Spacing and Layout

Use a consistent spacing system based on Tailwind CSS.

Recommended layout:

- Centered content container.
- Consistent horizontal padding.
- Proper spacing between sections.
- Rounded cards and form controls.
- Subtle shadows.
- Clear visual separation between content areas.

## 2.4 UI Components

Use shadcn/ui components where appropriate:

- Button
- Input
- Select
- Calendar
- Dialog
- Dropdown Menu
- Card
- Tabs
- Table
- Badge
- Alert
- Skeleton
- Toast
- Sheet
- Form

Avoid unnecessary duplicate UI libraries.

---

# 3. Website Structure

The application will contain two major interfaces:

1. Passenger Website
2. Admin Dashboard

## 3.1 Passenger Website Pages

| Page | Route | Access |
|---|---|---|
| Home | `/` | Public |
| Train Search Results | `/trains` | Public |
| Train Details | `/trains/[trainId]` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| Forgot Password | `/forgot-password` | Public |
| Booking | `/booking` | Authenticated |
| Checkout | `/checkout/[bookingId]` | Authenticated |
| Payment Result | `/payment/result` | Authenticated |
| My Bookings | `/my-bookings` | Authenticated |
| Ticket Details | `/tickets/[ticketId]` | Owner |
| Profile | `/profile` | Authenticated |
| Saved Passengers | `/profile/passengers` | Authenticated |

## 3.2 Admin Dashboard Pages

| Page | Route | Access |
|---|---|---|
| Dashboard | `/admin` | Admin |
| Users | `/admin/users` | Admin |
| Bookings | `/admin/bookings` | Admin |
| Payments | `/admin/payments` | Admin |
| Cancellations | `/admin/cancellations` | Admin |
| Refunds | `/admin/refunds` | Admin |
| Reports | `/admin/reports` | Admin |
| Audit Logs | `/admin/audit-logs` | Super Admin |
| Settings | `/admin/settings` | Super Admin |

All access restrictions must be enforced by the backend as well as the frontend.

---

# 4. Homepage UI

The homepage is the main entry point of the application.

## 4.1 Header / Navigation

The header should include:

- Railway logo and application name.
- Home.
- Train Search.
- My Bookings (authenticated users).
- Help / Support.
- Login and Register buttons.
- User profile menu after login.

Mobile layout should use a responsive navigation menu.

## 4.2 Hero Section

The hero section should include:

- A high-quality railway-related background image or illustration.
- A clear headline.
- A short description.
- A prominent train search form.

Suggested headline:

**Your Journey Starts Here**

Suggested description:

Search trains, check availability, and manage your railway journey with ease.

## 4.3 Train Search Form

Required fields:

| Field | Input Type |
|---|---|
| From Station | Searchable Select |
| To Station | Searchable Select |
| Journey Date | Date Picker |
| Passenger Count | Number / Select |
| Search | Primary Button |

UX requirements:

- Source and destination must be different.
- Station search should support typing.
- Date must follow railway booking rules.
- Display helpful validation messages.
- Prevent submission when required fields are missing.
- Show a loading indicator during search.

## 4.4 Popular Routes

Display popular railway routes only when verified data is available.

Each route card may include:

- Source station.
- Destination station.
- Route image or illustration.
- Search button.

Do not display invented train schedules or fares.

## 4.5 Features Section

Suggested feature cards:

- Easy Train Search.
- Secure Online Payment.
- Booking Management.
- Digital Ticket Access.
- Booking Status Tracking.

## 4.6 How It Works

Show a simple three-step process:

1. Search Your Train.
2. Complete Booking and Payment.
3. Access Your Confirmed Ticket.

Make it clear that payment completion and official ticket confirmation are separate steps.

## 4.7 Footer

Include:

- About Us.
- Contact.
- Help Center.
- Terms and Conditions.
- Privacy Policy.
- Cancellation and Refund Policy.
- Copyright information.

Policies must reflect approved operational rules.

---

# 5. Train Search Results UI

Route:

```text
/trains
```

## 5.1 Search Summary

Display:

- From station.
- To station.
- Journey date.
- Passenger count.
- Edit Search button.

## 5.2 Train Result Card

Each train card may display:

- Train name.
- Train number, if available.
- Departure time.
- Arrival time.
- Journey duration, if available.
- Available classes.
- Seat availability, if confirmed by the official source.
- Fare, if provided by the official source.
- View Details button.

## 5.3 Filters and Sorting

Possible filters:

- Departure time.
- Arrival time.
- Seat class.
- Availability.

Sorting options:

- Departure time.
- Arrival time.
- Fare.

Only show filters supported by available railway data.

## 5.4 Loading and Empty States

Provide:

- Skeleton loading cards.
- No trains found message.
- Retry button.
- External service unavailable message.

Do not show stale availability as confirmed availability.

---

# 6. Train Details UI

Route:

```text
/trains/[trainId]
```

Display:

- Train name and identifier.
- Journey date.
- Departure and arrival information.
- Station information.
- Available classes.
- Availability information.
- Fare information.
- Continue Booking button.

All train details must come from an authorized data source.

---

# 7. Authentication UI

## 7.1 Login Page

Route:

```text
/login
```

Fields:

- Email or approved login identifier.
- Password.

Features:

- Show / Hide Password.
- Remember Me, if supported by the session design.
- Forgot Password.
- Login button.
- Register link.
- Validation messages.

## 7.2 Registration Page

Route:

```text
/register
```

Fields:

- Full Name.
- Email.
- Phone Number.
- Password.
- Confirm Password.

Requirements:

- Validate required fields.
- Require a non-empty password without minimum-length or character-composition rules.
- Display understandable errors.
- Avoid exposing sensitive information.

## 7.3 Forgot Password

Route:

```text
/forgot-password
```

Provide a secure password recovery flow based on the supported email or phone verification mechanism.

---

# 8. Booking UI

Route:

```text
/booking
```

The booking process should be presented as a clear sequence.

## 8.1 Booking Steps

1. Journey Information.
2. Passenger Information.
3. Booking Review.
4. Payment.
5. Confirmation.

## 8.2 Passenger Information Form

Fields may include:

- Passenger Name.
- Age or Date of Birth, as required.
- Gender, if required.
- Official identity information, if required by Railway rules.

Do not request unnecessary sensitive passenger information.

## 8.3 Booking Review

Display:

- Train information.
- Source and destination.
- Journey date.
- Class.
- Passenger details.
- Fare breakdown from the official source.
- Total payable amount.

Provide Edit and Continue buttons.

## 8.4 Booking Status

Possible statuses:

- INITIATED
- PENDING
- CONFIRMED
- FAILED
- CANCELLED
- EXPIRED
- RECONCILIATION_REQUIRED

Use clear labels and colors for each status.

---

# 9. Payment UI

Route:

```text
/checkout/[bookingId]
```

## 9.1 Payment Summary

Display:

- Booking reference.
- Journey summary.
- Total payable amount.
- Payment status.

## 9.2 Payment Methods

Display available methods:

- bKash.
- Nagad.
- SSLCommerz.

Only show payment providers that have been configured and enabled.

## 9.3 Payment Experience

Requirements:

- Clear payment method selection.
- Secure checkout redirection where applicable.
- Loading indicator.
- Payment pending screen.
- Success screen.
- Failed payment screen.
- Retry option where permitted.

Never ask users to enter payment gateway passwords or PINs directly into our application unless explicitly required by an approved provider-hosted integration flow.

## 9.4 Payment Result

Possible payment statuses:

- PENDING
- PROCESSING
- SUCCESS
- FAILED
- CANCELLED
- REFUNDED
- RECONCILIATION_REQUIRED

A successful payment must not automatically display a confirmed ticket.

The UI must wait for verified payment and official Railway booking confirmation.

---

# 10. My Bookings UI

Route:

```text
/my-bookings
```

Display a booking list with:

- Booking reference.
- Train name.
- Journey date.
- Source and destination.
- Booking status.
- Payment status.
- View Details button.

Filters:

- All.
- Pending.
- Confirmed.
- Cancelled.
- Failed.

Provide pagination when necessary.

## 10.1 Booking Details

Display:

- Booking information.
- Passenger details.
- Payment information.
- Ticket information.
- Cancellation information, if applicable.

Only the booking owner and authorized administrators can access protected booking details.

---

# 11. Digital Ticket UI

Route:

```text
/tickets/[ticketId]
```

The ticket interface should be clean and easy to read.

Display only information returned or confirmed by the official Railway system, such as:

- Ticket reference.
- Train information.
- Journey date.
- Source and destination.
- Passenger information.
- Class and seat details, if available.
- Official ticket status.
- Official verification information, if available.

Possible actions:

- Print Ticket.
- Download PDF, if supported.
- View Booking Details.

Do not generate a fake official ticket number, QR code, or verification mark.

---

# 12. User Profile UI

Route:

```text
/profile
```

Sections:

- Personal Information.
- Contact Information.
- Change Password.
- Saved Passengers.
- Account Security.

Users should be able to update only the fields permitted by the system.

---

# 13. Admin Dashboard UI

The Admin Dashboard should use a separate layout from the passenger website.

## 13.1 Dashboard Layout

Main elements:

- Sidebar navigation.
- Top navigation bar.
- Page title and breadcrumbs.
- Main content area.
- User profile menu.
- Notification area.

Mobile and tablet layouts should support a collapsible sidebar.

## 13.2 Dashboard Overview

Possible summary cards:

- Total Registered Users.
- Total Booking Records.
- Confirmed Bookings.
- Pending Bookings.
- Successful Payments.
- Failed Payments.

All statistics must be calculated from verified application data.

## 13.3 Charts and Reports

Possible visualizations:

- Booking trends.
- Payment status distribution.
- User registration trends.
- Booking status distribution.

Charts should include clear labels, date ranges, and empty states.

## 13.4 User Management

Display:

- User Name.
- Email.
- Phone.
- Role.
- Account Status.
- Registration Date.

Admin actions:

- View User.
- Update Account Status.
- View User Booking History.

## 13.5 Booking Management

Display:

- Booking Reference.
- Passenger.
- Train.
- Journey Date.
- Booking Status.
- Payment Status.

Admin must not manually mark a booking as confirmed without authoritative Railway confirmation.

## 13.6 Payment Management

Display:

- Payment Reference.
- Booking Reference.
- Provider.
- Amount.
- Transaction Reference.
- Payment Status.
- Date.

Sensitive payment credentials must never be displayed.

## 13.7 Audit Logs

The Super Admin should be able to review:

- Actor.
- Action.
- Resource.
- Timestamp.
- Relevant result.
- Request reference.

Sensitive information must be masked.

---

# 14. Responsive Design Requirements

The application must support:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.

Recommended responsive breakpoints:

| Device | Tailwind Breakpoint |
|---|---|
| Small Mobile | Default |
| Tablet | `md` |
| Laptop | `lg` |
| Desktop | `xl` |
| Large Desktop | `2xl` |

Requirements:

- Mobile-first design.
- No horizontal overflow.
- Responsive navigation.
- Responsive tables or mobile card layouts.
- Touch-friendly controls.
- Readable typography.
- Responsive forms.
- Optimized images.

---

# 15. Accessibility Requirements

The application should follow WCAG accessibility principles.

Requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Proper form labels.
- Accessible error messages.
- Sufficient color contrast.
- Alt text for meaningful images.
- Screen-reader-friendly status indicators.
- Do not use color alone to communicate status.

---

# 16. UX Feedback and States

Every major interaction should provide feedback.

| Situation | UI Feedback |
|---|---|
| Loading | Skeleton / Spinner |
| Success | Success Toast |
| Validation Error | Inline Error |
| Network Error | Error Message |
| No Results | Empty State |
| Payment Pending | Pending Status |
| Booking Pending | Booking Status |
| Session Expired | Login Prompt |
| External API Unavailable | Service Unavailable Message |

Use consistent feedback patterns across the application.

---

# 17. Performance Requirements

- Optimize images.
- Use Next.js Image where appropriate.
- Avoid unnecessary client-side JavaScript.
- Prefer Server Components by default.
- Use Client Components only when interactivity is needed.
- Lazy-load non-critical content.
- Avoid unnecessary animation.
- Use loading and error boundaries.
- Keep API requests efficient.

---

# 18. Animation and Interaction

Use subtle animations for:

- Button interactions.
- Dropdown menus.
- Modal transitions.
- Card hover states.
- Page transitions, where appropriate.
- Loading indicators.

Animations must not interfere with usability or accessibility.

Respect reduced-motion preferences.

---

# 19. Frontend Folder Structure

Suggested structure:

```text
client/
├── public/
│   ├── images/
│   ├── icons/
│   └── logo/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── trains/
│   │   │   └── login/
│   │   │
│   │   ├── (auth)/
│   │   │   └── register/
│   │   │
│   │   ├── (passenger)/
│   │   │   ├── booking/
│   │   │   ├── checkout/
│   │   │   ├── my-bookings/
│   │   │   ├── tickets/
│   │   │   └── profile/
│   │   │
│   │   └── admin/
│   │       ├── page.tsx
│   │       ├── users/
│   │       ├── bookings/
│   │       ├── payments/
│   │       └── reports/
│   │
│   ├── components/
│   │   ├── shared/
│   │   ├── layout/
│   │   ├── forms/
│   │   ├── booking/
│   │   ├── payment/
│   │   └── admin/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── types/
│   └── styles/
│
└── package.json
```

This is a proposed structure and may be adjusted during implementation.

---

# 20. UI/UX Acceptance Criteria

The interface will be considered ready for initial release when:

- All required pages are implemented.
- Navigation works correctly.
- Forms validate user input.
- Authentication states display correctly.
- Train search results are handled correctly.
- Booking steps are understandable.
- Payment states are clearly displayed.
- Ticket information reflects authoritative data.
- Admin pages enforce role permissions.
- Mobile layouts work without horizontal overflow.
- Loading, error, and empty states are implemented.
- Accessibility and performance checks are completed.

---

# 21. Open Questions

1. What official Bangladesh Railway logo and branding assets may be used?
2. Which exact station and train fields will the official API provide?
3. Which seat classes and passenger fields are supported?
4. Which payment providers will be enabled for production?
5. Which languages will be supported: Bangla, English, or both?
6. Which ticket download or printing capabilities are officially permitted?
7. What cancellation and refund actions can be performed through authorized integrations?

---

# 22. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | 2026-12-01 | Initial UI/UX requirements document |

---

**End of Document**

---

## Project Direction Update (December 2, 2026)

This project is an independently operated full-stack railway booking application and will not use Bangladesh Railway API access. The application's own database is authoritative for stations, trains, routes, schedules, coaches, seats, fares, availability, bookings, and app-issued ticket records. Admin users manage railway master data. The application manages seat holds, booking confirmation, cancellation, and refund according to its own documented policies and concurrency controls. A successful payment confirms an application booking only after the app verifies the transaction; a demo payment is never a real payment. App-issued tickets are not Bangladesh Railway tickets. Real payment gateway integration remains optional until a provider is selected and approved. For detailed precedence and implementation order, see [00-project-decisions.md.txt](00-project-decisions.md.txt).
