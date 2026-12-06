-- SHINZO Seed Data: Roles, Default Subscription Plans, Configurable Offers, and Platform Settings
-- Note: Zero fake customer bookings or fake reviews are seeded.

INSERT INTO public.roles (name, description) VALUES
  ('customer', 'Registered vehicle owner booking SHINZO doorstep care'),
  ('admin', 'SHINZO platform administrator with full operational access'),
  ('staff', 'SHINZO field cleaning specialist with assigned job access')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.subscription_plans (
  slug, name, vehicle_category, monthly_price, currency, frequency_label,
  cleanings_per_month, per_visit_price, savings_label, description, features,
  is_active, is_featured, sort_order
) VALUES
(
  'car-care',
  'CAR CARE PLAN',
  'car',
  499.00,
  'INR',
  '3 times a week',
  12,
  41.60,
  NULL,
  'Consistent doorstep waterless exterior care tailored for daily-driven hatchbacks, sedans, and SUVs.',
  '[
    "Exterior dry cleaning",
    "Glass and mirror cleaning",
    "Wheel care",
    "Dust removal",
    "12 cleanings per month (3x/week)",
    "Paint-safe microfiber & eco polymers"
  ]'::jsonb,
  TRUE,
  FALSE,
  1
),
(
  'bike-care',
  'BIKE CARE PLAN',
  'bike',
  299.00,
  'INR',
  '3 times a week',
  12,
  24.90,
  NULL,
  'Precision two-wheeler detailing right in your parking bay, keeping paint, mirrors, and chain housing spotless.',
  '[
    "Exterior dry cleaning",
    "Chain area wipe and care",
    "Mirror cleaning",
    "Glossy finish",
    "12 cleanings per month (3x/week)",
    "Swirl-free glossy tank protection"
  ]'::jsonb,
  TRUE,
  FALSE,
  2
),
(
  'combo-care',
  'COMBO PLAN',
  'combo',
  749.00,
  'INR',
  '3 times a week',
  12,
  62.40,
  'Save ₹49/month',
  'Complete doorstep care for both your Car and Bike under one seamless monthly schedule with combo savings.',
  '[
    "Full Car Care + Full Bike Care included",
    "Save ₹49/month vs individual plans",
    "12 visits per month for both vehicles",
    "Unified flexible skip & reschedule",
    "Priority morning or evening slots",
    "Dedicated microfiber kit per vehicle"
  ]'::jsonb,
  TRUE,
  TRUE,
  3
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.offers (
  code, title, description, discount_type, discount_value, applicable_plan_slug, conditions, is_active
) VALUES
(
  'SHINZOFIRST',
  'Introductory First-Month Offer',
  'Enjoy ₹50 off your first monthly SHINZO subscription when booking your inaugural doorstep plan.',
  'flat',
  50.00,
  NULL,
  'Valid on first subscription request for new SHINZO accounts. Subject to service availability in your locality.',
  TRUE
),
(
  'COMBO49',
  'Car + Bike Combo Advantage',
  'Built-in ₹49 monthly savings when bundling Car Care and Bike Care together.',
  'flat',
  49.00,
  'combo-care',
  'Automatically reflected in Combo Plan pricing compared to separate Car (₹499) and Bike (₹299) plans.',
  TRUE
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.site_settings (key, value) VALUES
(
  'contact',
  '{"phone": "9182361042", "phone_display": "91823 61042", "whatsapp": "919182361042", "email": "care@shinzo.in", "instagram": "https://instagram.com", "x": "https://x.com", "linkedin": "https://linkedin.com"}'::jsonb
),
(
  'service_coverage',
  '{"cities": ["Bengaluru", "Hyderabad", "Pune"], "expansion_note": "Expanding rapidly across major Indian metro residential communities."}'::jsonb
),
(
  'payment_config',
  '{"gateway_enabled": false, "provider": "manual_confirmation", "note": "Online payment gateway is configurable; bookings remain Pending until verified or paid."}'::jsonb
),
(
  'combo_discount',
  '{"amount": 49, "currency": "INR"}'::jsonb
)
ON CONFLICT (key) DO NOTHING;
