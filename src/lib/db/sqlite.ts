import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { PUBLIC_CONFIG } from "@/lib/env";

let dbInstance: Database.Database | null = null;

function getDbPath(): string {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "shinzo.db");
}

export function getSqliteDb(): Database.Database {
  if (dbInstance) return dbInstance;

  const db = new Database(getDbPath());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE CHECK (name IN ('customer', 'admin', 'staff')),
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      role_id TEXT REFERENCES roles(id),
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'staff')),
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      avatar_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_hashes (
      user_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      registration_number TEXT NOT NULL,
      color TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customer_addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      label TEXT NOT NULL DEFAULT 'Home',
      full_address TEXT NOT NULL,
      apartment_building TEXT,
      area_locality TEXT NOT NULL,
      city TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      landmark TEXT,
      instructions TEXT,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      vehicle_category TEXT NOT NULL CHECK (vehicle_category IN ('car', 'bike', 'combo')),
      monthly_price REAL NOT NULL CHECK (monthly_price >= 0),
      currency TEXT NOT NULL DEFAULT 'INR',
      frequency_label TEXT NOT NULL,
      cleanings_per_month INTEGER NOT NULL CHECK (cleanings_per_month > 0),
      per_visit_price REAL NOT NULL CHECK (per_visit_price >= 0),
      savings_label TEXT,
      description TEXT NOT NULL,
      features TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('flat', 'percentage')),
      discount_value REAL NOT NULL CHECK (discount_value >= 0),
      applicable_plan_slug TEXT,
      conditions TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      valid_from TEXT,
      valid_until TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customer_subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES subscription_plans(id),
      vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
      secondary_vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
      address_id TEXT REFERENCES customer_addresses(id) ON DELETE SET NULL,
      offer_id TEXT REFERENCES offers(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'active', 'paused', 'cancelled', 'expired')),
      monthly_amount REAL NOT NULL CHECK (monthly_amount >= 0),
      start_date TEXT,
      end_date TEXT,
      next_billing_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE REFERENCES profiles(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      service_area TEXT NOT NULL,
      vehicle_specialty TEXT NOT NULL DEFAULT 'both' CHECK (vehicle_specialty IN ('car', 'bike', 'both')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY,
      booking_code TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      subscription_id TEXT REFERENCES customer_subscriptions(id) ON DELETE SET NULL,
      plan_id TEXT NOT NULL REFERENCES subscription_plans(id),
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id),
      address_id TEXT NOT NULL REFERENCES customer_addresses(id),
      service_type TEXT NOT NULL CHECK (service_type IN ('car_care', 'bike_care', 'combo')),
      preferred_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      special_instructions TEXT,
      quoted_amount REAL NOT NULL CHECK (quoted_amount >= 0),
      payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'refunded')),
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Assigned', 'In Progress', 'Completed', 'Cancelled', 'Reschedule Requested')),
      cancellation_reason TEXT,
      reschedule_requested_date TEXT,
      reschedule_requested_slot TEXT,
      reschedule_reason TEXT,
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_assignments (
      id TEXT PRIMARY KEY,
      service_request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
      staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
      assigned_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
      status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'en_route', 'in_progress', 'completed', 'reassigned')),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS service_history (
      id TEXT PRIMARY KEY,
      service_request_id TEXT NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
      staff_id TEXT REFERENCES staff(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      previous_status TEXT,
      new_status TEXT,
      notes TEXT,
      performed_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      subscription_id TEXT REFERENCES customer_subscriptions(id) ON DELETE SET NULL,
      service_request_id TEXT REFERENCES service_requests(id) ON DELETE SET NULL,
      amount REAL NOT NULL CHECK (amount >= 0),
      currency TEXT NOT NULL DEFAULT 'INR',
      provider TEXT NOT NULL DEFAULT 'manual',
      provider_reference TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'recorded', 'paid', 'failed', 'refunded')),
      recorded_by TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT NOT NULL,
      vehicle_type TEXT,
      city TEXT,
      source TEXT NOT NULL DEFAULT 'contact_form' CHECK (source IN ('contact_form', 'booking_enquiry', 'whatsapp_intent')),
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'booking')),
      is_read INTEGER NOT NULL DEFAULT 0,
      link TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      actor_role TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      metadata TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_vehicles_user ON vehicles(user_id);
    CREATE INDEX IF NOT EXISTS idx_addresses_user ON customer_addresses(user_id);
    CREATE INDEX IF NOT EXISTS idx_subs_user ON customer_subscriptions(user_id);
    CREATE INDEX IF NOT EXISTS idx_req_user ON service_requests(user_id);
    CREATE INDEX IF NOT EXISTS idx_req_status ON service_requests(status);
    CREATE INDEX IF NOT EXISTS idx_assign_staff ON service_assignments(staff_id);
    CREATE INDEX IF NOT EXISTS idx_assign_req ON service_assignments(service_request_id);
  `);

  seedInitialDefaults(db);
  dbInstance = db;
  return db;
}

function seedInitialDefaults(db: Database.Database) {
  const roleCount = (
    db.prepare("SELECT COUNT(*) as c FROM roles").get() as { c: number }
  ).c;
  if (roleCount === 0) {
    const insertRole = db.prepare(
      "INSERT INTO roles (id, name, description) VALUES (?, ?, ?)"
    );
    insertRole.run(
      crypto.randomUUID(),
      "customer",
      "Registered vehicle owner booking SHINZO doorstep care"
    );
    insertRole.run(
      crypto.randomUUID(),
      "admin",
      "SHINZO platform administrator with full operational access"
    );
    insertRole.run(
      crypto.randomUUID(),
      "staff",
      "SHINZO field cleaning specialist with assigned job access"
    );
  }

  const planCount = (
    db.prepare("SELECT COUNT(*) as c FROM subscription_plans").get() as {
      c: number;
    }
  ).c;
  if (planCount === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO subscription_plans (
        id, slug, name, vehicle_category, monthly_price, currency,
        frequency_label, cleanings_per_month, per_visit_price, savings_label,
        description, features, is_active, is_featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    insertPlan.run(
      crypto.randomUUID(),
      "car-care",
      "CAR CARE PLAN",
      "car",
      499,
      "3 times a week",
      12,
      41.6,
      null,
      "Consistent doorstep waterless exterior care tailored for daily-driven hatchbacks, sedans, and SUVs.",
      JSON.stringify([
        "Exterior dry cleaning",
        "Glass and mirror cleaning",
        "Wheel care",
        "Dust removal",
        "12 cleanings per month (3x/week)",
        "Paint-safe microfiber & eco polymers",
      ]),
      0,
      1
    );

    insertPlan.run(
      crypto.randomUUID(),
      "bike-care",
      "BIKE CARE PLAN",
      "bike",
      299,
      "3 times a week",
      12,
      24.9,
      null,
      "Precision two-wheeler detailing right in your parking bay, keeping paint, mirrors, and chain housing spotless.",
      JSON.stringify([
        "Exterior dry cleaning",
        "Chain area wipe and care",
        "Mirror cleaning",
        "Glossy finish",
        "12 cleanings per month (3x/week)",
        "Swirl-free glossy tank protection",
      ]),
      0,
      2
    );

    insertPlan.run(
      crypto.randomUUID(),
      "combo-care",
      "COMBO PLAN",
      "combo",
      749,
      "3 times a week",
      12,
      62.4,
      "Save ₹49/month",
      "Complete doorstep care for both your Car and Bike under one seamless monthly schedule with combo savings.",
      JSON.stringify([
        "Full Car Care + Full Bike Care included",
        "Save ₹49/month vs individual plans",
        "12 visits per month for both vehicles",
        "Unified flexible skip & reschedule",
        "Priority morning or evening slots",
        "Dedicated microfiber kit per vehicle",
      ]),
      1,
      3
    );
  }

  const offerCount = (
    db.prepare("SELECT COUNT(*) as c FROM offers").get() as { c: number }
  ).c;
  if (offerCount === 0) {
    const insertOffer = db.prepare(`
      INSERT INTO offers (
        id, code, title, description, discount_type, discount_value,
        applicable_plan_slug, conditions, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertOffer.run(
      crypto.randomUUID(),
      "SHINZOFIRST",
      "Introductory First-Month Offer",
      "Enjoy ₹50 off your first monthly SHINZO subscription when booking your inaugural doorstep plan.",
      "flat",
      50,
      null,
      "Valid on first subscription request for new SHINZO accounts. Subject to service availability in your locality."
    );

    insertOffer.run(
      crypto.randomUUID(),
      "COMBO49",
      "Car + Bike Combo Advantage",
      "Built-in ₹49 monthly savings when bundling Car Care and Bike Care together.",
      "flat",
      49,
      "combo-care",
      "Automatically reflected in Combo Plan pricing compared to separate Car (₹499) and Bike (₹299) plans."
    );
  }

  const settingCount = (
    db.prepare("SELECT COUNT(*) as c FROM site_settings").get() as {
      c: number;
    }
  ).c;
  if (settingCount === 0) {
    const insertSetting = db.prepare(
      "INSERT INTO site_settings (key, value) VALUES (?, ?)"
    );
    insertSetting.run(
      "contact",
      JSON.stringify({
        phone: PUBLIC_CONFIG.contactPhone,
        phone_display: PUBLIC_CONFIG.contactPhoneDisplay,
        whatsapp: PUBLIC_CONFIG.whatsappNumber,
        email: "care@shinzo.in",
        instagram: "https://instagram.com",
        x: "https://x.com",
        linkedin: "https://linkedin.com",
      })
    );
    insertSetting.run(
      "service_coverage",
      JSON.stringify({
        cities: PUBLIC_CONFIG.defaultCities,
        expansion_note:
          "Expanding rapidly across major Indian metro residential communities.",
      })
    );
    insertSetting.run(
      "payment_config",
      JSON.stringify({
        gateway_enabled: PUBLIC_CONFIG.paymentGatewayEnabled,
        provider: "manual_confirmation",
        note: "Online payment gateway is configurable; bookings remain Pending until verified or paid.",
      })
    );
    insertSetting.run(
      "combo_discount",
      JSON.stringify({
        amount: 49,
        currency: "INR",
      })
    );
  }
}
