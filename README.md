# Golden Glam Wig Installs — Booking Platform

A full booking platform for Golden Glam Wig Installs (Bergsjön, Gothenburg),
built from the original [Stitch](https://stitch.withgoogle.com) design export
in `design-reference/`. Real database-backed services, live availability,
client bookings, deposit tracking, email/SMS notifications, and an admin
dashboard for the stylist.

- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + Prisma
  (PostgreSQL via Tiger Cloud) + selectable Ethereal/Gmail/Resend email + Twilio (SMS).
- **Design system:** "Haute Doree Glamour" — see
  `design-reference/haute_doree_glamour/DESIGN.md` for the full spec, ported
  into `src/app/globals.css`.

## Getting started

```bash
npm install
npm run db:migrate   # applies pending PostgreSQL migrations from DATABASE_URL
npm run db:seed       # seeds services, add-ons, an admin user, and 3 weeks of slots
npm run dev
```

Visit `http://localhost:3000`. Sign in to `/admin` with the admin credentials
from `.env` (defaults: `admin@goldenglam.se` / `ChangeMe123!` — **change
these** before deploying).

## Features

### Client booking experience

- Browse active services and their prices, durations, descriptions, and featured badges.
- Choose an available studio date and time, select optional add-ons, and provide contact details and appointment notes.
- Availability is stored in the database. Booking claims a slot atomically so two clients cannot reserve the same slot.
- New requests begin as **Awaiting Deposit** and hold the chosen time. The expected deposit is 50% by default; clients see the amount before submitting and on the booking detail page.
- The client receives a responsive **Appointment Request Received** email with the reference, service, date, time, expected deposit, percentage, pending status, and clear instructions to arrange payment directly with the studio.
- Deposits are handled entirely outside the website. The app has no online payment buttons, payment URLs, or payment processor integration.
- In the admin dashboard, the owner records the amount actually received. When that amount covers the expected deposit, the booking becomes **Pending Approval**. Approval is blocked until the deposit is recorded.
- The client receives an email whenever the admin changes the appointment status, including Pending, Approved, Completed, and Cancelled. The booking submission and approval also send SMS notifications.
- A confirmation page shows the reference, service, appointment time, requested or received deposit, remaining balance, studio contact details, location, and preparation guide.
- “My Appointments” lets clients find a booking using their reference and phone number.
- The lookbook page presents the studio portfolio layout.

### Admin dashboard

- Admin sign-in at `/admin`; dashboard shows upcoming appointments and pending booking work.
- Booking list supports search, simple status filters, and one deposit amount field per appointment. Use **Pending**, **Approve**, or **Completed**; approval records the entered amount and notifies the client. Requests without the expected deposit recorded cannot be approved.
- Canceling a booking releases its slot for future clients.
- Create and manage services and add-ons, including service images, prices, durations, active state, featured state, and ordering. Service images can be uploaded as JPG, PNG, or WebP files up to 5 MB and are stored in Cloudinary under `golden-glam/services/`.
- Add available dates and time slots, and review which slots are already booked.
- Manage business identity, contact details, Cash App and Zelle deposit details (displayed as plain text after a reservation), studio address, and deposit percentage (50% default).

### Notifications and integrations

- Select the email service with `EMAIL_PROVIDER`: `ethereal`, `gmail`, `resend`, or `auto`. The local `.env` uses Ethereal for test mail; Ethereal captures messages and provides preview links in the server log rather than delivering them to real inboxes. `auto` chooses configured Ethereal first, then Gmail, then Resend.
- Gmail uses `GMAIL_USER` and `GMAIL_APP_PASSWORD`, with optional `GMAIL_SMTP_PORT` (587 by default) and `GMAIL_FROM`. Use a Google App Password where the account supports it; Google requires 2-Step Verification for App Passwords and some account types or security settings may not offer them ([Google Account Help](https://support.google.com/accounts/answer/185833)). Gmail's SMTP server is `smtp.gmail.com` ([Gmail Help](https://support.google.com/mail/answer/7104828?hl=en-en)).
- Ethereal uses `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASSWORD`. Resend uses `RESEND_API_KEY` and `EMAIL_FROM`.
- The selected provider sends booking-request and appointment-status emails. Run `npm run test:email` to send a sample appointment request through the selected provider; set `TEST_EMAIL_TO` to choose its recipient.
- Service image uploads require `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the server environment. Uploads use the authenticated Cloudinary API; keep the API secret server-side. See [Cloudinary's upload API guide](https://cloudinary.com/documentation/upload_images).
- Twilio sends booking-submission, deposit-received, and approval SMS when its credentials are configured.
- If an email or SMS integration is not configured, its notification is logged/skipped without preventing booking or admin updates.
- The owner handles deposits directly with clients and records the amount received in the admin dashboard; the app does not initiate or verify payments.
- English and Swedish dictionaries are provided for the client-facing interface.

## Going live

Before going live, you'll want to:

1. **Set a real `AUTH_SECRET`** in `.env` (`openssl rand -base64 32`) and a
   real admin email/password, then re-run `npm run db:seed`.
2. **Set studio contact details** in `/admin/settings` so clients know how to reach you to arrange their deposit. Record the amount received in `/admin/bookings`, then approve the booking.
3. **Configure notifications:** select `gmail` or `resend` for real email using the corresponding variables in `.env.example`; Ethereal is for captured test messages. Add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` for SMS.
4. **Replace the placeholder testimonials and lookbook photos** — the
   original Stitch mockup included fabricated client reviews and stock-style
   photo prompts for concept purposes only. The home page's studio-policy
   copy is real and kept; testimonials were removed rather than shipped as
   fake social proof. The Lookbook page uses icon tiles instead of images —
   swap in real client photos via `src/app/lookbook/page.tsx`.
5. **Configure PostgreSQL:** set `DATABASE_URL` to the Tiger Cloud connection
   string. If your provider gives separate pooled and direct URLs, use the
   pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL` so Prisma
   migrations connect directly. Service images are stored in Cloudinary.

## Project structure

```
src/app/                   Public pages (/, /book/[serviceId], /confirmation/[id], /lookbook, /appointments)
src/app/admin/             Admin login + dashboard (protected by src/proxy.ts)
src/app/api/                Public + admin API routes
src/lib/                    Prisma client, auth/session, email, sms, validation, dates
prisma/schema.prisma        Data model
prisma/seed.ts              Seed data (services, add-ons, admin user, slots)
design-reference/           Original Stitch export (design system + screen mockups) — reference only
```

## API routes

| Route | Purpose |
| --- | --- |
| `GET /api/services` | List active public services and add-ons. |
| `GET /api/availability` | Return available slots for the requested date range. |
| `POST /api/bookings` | Validate and create a booking, claim its slot, and notify the client. |
| `GET /api/bookings/lookup?reference=...&phone=...` | Find a client booking by reference and phone. |
| `POST /api/admin/login` / `POST /api/admin/logout` | Admin session login and logout. |
| `GET /api/admin/bookings` | List bookings, optionally filtered by status. |
| `PATCH /api/admin/bookings/:id` | Record the offline deposit amount received, approve, cancel, or update booking status. |
| `GET/POST /api/admin/services` and `GET/POST /api/admin/addons` | List and create services and add-ons. Their `/:id` routes update or delete an entry. |
| `GET/POST /api/admin/slots` | List and create availability slots; `DELETE /api/admin/slots/:id` removes a slot. |
| `GET/PUT /api/admin/settings` | Read and update business and payment settings. |

## Useful scripts

```bash
npm run dev         # start the dev server
npm run build        # production build
npm run db:migrate:dev  # create a migration during development
npm run db:migrate      # deploy committed migrations
npm run db:seed       # re-run seed data (idempotent)
npm run db:studio    # Prisma Studio — browse/edit the database visually
npm run db:reset      # ⚠️ wipes the database and re-seeds
```
