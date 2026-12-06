# SHINZO – Premium Doorstep Auto Care & Service Booking Platform

**Shine Wherever You Go.**

SHINZO is a production-quality doorstep vehicle cleaning web platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **GSAP ScrollTrigger**, **Zod**, and **Supabase (PostgreSQL + Auth + Storage)** with an automatic local **SQLite** database engine for zero-config local execution.

---

## Architecture & Key Modules

- **Public Brand Experience (`/`)**
  - Cinematic full-screen Hero with parallax backdrop, subtle animated light streaks, and SHINZO branding
  - Scroll-driven GSAP ScrollTrigger vehicle cleaning transformation (`src/components/animations/VehicleCleaningStory.tsx`)
  - What is SHINZO?, Car Care & Bike Care Services, Admin-configurable Subscription Plans (`₹499`, `₹299`, `₹749` Combo), Why SHINZO? (5 pillars), 4-step How It Works timeline, Flexible Subscriptions & Active Offers, Demo Experience Preview, FAQ Accordion, Final CTA, and DB-persisted Contact/Booking Enquiry form + configurable WhatsApp & Phone (`91823 61042`)
- **Customer Portal (`/register`, `/login`, `/forgot-password`, `/reset-password`, `/book`, `/dashboard`)**
  - Registration with name, email, mobile number, and password
  - Multi-vehicle garage (Car/Bike, Brand, Model, Registration Number, Colour, optional vehicle image upload)
  - Multi-address book (Full address, Apartment/building, Area/locality, City, PIN code, Landmark, Gate instructions)
  - 5-step Booking Wizard generating unique Booking IDs (`SHZ-YYYYMMDD-XXXXXX`) with server-side validation (`Pending` status; payment never auto-marked paid)
  - Live Customer Dashboard with booking tracking, skip/reschedule/cancel requests, service history, notifications, and profile updates
- **Admin Portal (`/admin/login`, `/admin`)**
  - Dedicated Admin Login & RBAC protection
  - Live overview KPIs, 7-day booking volume & plan breakdown charts, and audit logs
  - Full Service Request management (filter by status/plan/city/date, confirm, assign cleaning staff, reschedule, cancel with reason, internal notes, record payment)
  - Customer directory with search, vehicles/addresses inspection, and account activation toggle
  - Dynamic Plan & Pricing editor, Offer manager, Platform Settings (service cities, phone, combo discount), Staff provisioning, and Enquiry lead tracker
- **Staff Portal (`/staff`)**
  - Role-restricted portal showing only jobs assigned to the logged-in technician with vehicle/address notes and `In Progress` / `Completed` status controls

---

## Project Structure

- `src/app/` – App Router pages and REST API routes
- `src/components/` – Reusable UI, layout, brand logo, and home section components
- `src/components/animations/` – Framer Motion primitives & GSAP ScrollTrigger vehicle cleaning story
- `src/features/` – Customer auth, booking wizard, vehicles, admin console, and staff portal UI
- `src/lib/` – Environment config, Zod schemas, SQLite engine, auth/session crypto, Supabase SSR/Admin clients
- `src/services/` – Modular business logic & dual-backend data access (`auth`, `catalog`, `customer`, `booking`, `admin`, `enquiry`)
- `src/types/` – Shared TypeScript domain definitions
- `public/images/` – Optimized automotive studio photography
- `supabase/migrations/` – PostgreSQL schema (`0001_initial_schema.sql`) and seed data (`0002_seed_data.sql`)
- `scripts/create-admin.mjs` – CLI tool to create or promote admin/staff accounts

---

## 1. Running Locally (Quick Start)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

When `NEXT_PUBLIC_SUPABASE_URL` is left blank in `.env.local`, SHINZO automatically initializes a real relational SQLite database at `data/shinzo.db` with all 16 tables, default plans (`₹499`, `₹299`, `₹749`), offers, and HTTP-only signed session cookies (`scrypt` password hashing).

---

## 2. Creating the First Admin Account

### Option A: Using the CLI script (Local SQLite or Supabase with Service Role Key)

Make sure the database is initialized (hit `/api/health` or start `npm run dev` once), then run:

```bash
npm run create-admin -- admin@shinzo.in "YourStrongPassword!" "SHINZO Admin" admin
```

You can also create a Staff account the same way:

```bash
npm run create-admin -- tech@shinzo.in "YourStrongPassword!" "Field Specialist" staff
```

Then sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

### Option B: Directly in Supabase SQL Editor

1. Register a user normally via Supabase Auth or `/register`.
2. Promote that user in the Supabase SQL Editor:
   ```sql
   UPDATE public.profiles
   SET role = 'admin',
       role_id = (SELECT id FROM public.roles WHERE name = 'admin')
   WHERE email = 'admin@shinzo.in';
   ```

---

## 3. Configuring Supabase (Production PostgreSQL + Auth + Storage)

1. Create a new project on [Supabase](https://supabase.com).
2. In **SQL Editor**, run in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_seed_data.sql`
3. Verify that the `vehicle-images` Storage bucket was created (or create a public bucket named `vehicle-images`).
4. In **Project Settings → API**, copy your URL, `anon` key, and `service_role` key into `.env.local`:
   ```env
   SHINZO_DB_MODE=auto
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   AUTH_SECRET=replace-with-random-32-byte-hex
   ```
5. Restart `npm run dev` (or build with `npm run build && npm start`). SHINZO will automatically use Supabase Auth, PostgreSQL with Row Level Security, and Supabase Storage.
