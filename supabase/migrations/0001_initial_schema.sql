-- SHINZO Doorstep Auto Care Platform - Initial PostgreSQL / Supabase Schema
-- Includes all 15+ core domain tables, indexes, triggers, and Row Level Security policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Roles
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (name IN ('customer', 'admin', 'staff')),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Profiles (extends auth.users in Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES public.roles(id),
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'staff')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Vehicles
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  registration_number TEXT NOT NULL,
  color TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Customer Addresses
CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  full_address TEXT NOT NULL,
  apartment_building TEXT,
  area_locality TEXT NOT NULL,
  city TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  landmark TEXT,
  instructions TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Subscription Plans (admin-configurable pricing & frequency)
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  vehicle_category TEXT NOT NULL CHECK (vehicle_category IN ('car', 'bike', 'combo')),
  monthly_price NUMERIC(10, 2) NOT NULL CHECK (monthly_price >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  frequency_label TEXT NOT NULL,
  cleanings_per_month INTEGER NOT NULL CHECK (cleanings_per_month > 0),
  per_visit_price NUMERIC(10, 2) NOT NULL CHECK (per_visit_price >= 0),
  savings_label TEXT,
  description TEXT NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Offers & Discounts (admin-configurable)
CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('flat', 'percentage')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value >= 0),
  applicable_plan_slug TEXT,
  conditions TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Customer Subscriptions
CREATE TABLE IF NOT EXISTS public.customer_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  secondary_vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  address_id UUID REFERENCES public.customer_addresses(id) ON DELETE SET NULL,
  offer_id UUID REFERENCES public.offers(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'active', 'paused', 'cancelled', 'expired')),
  monthly_amount NUMERIC(10, 2) NOT NULL CHECK (monthly_amount >= 0),
  start_date DATE,
  end_date DATE,
  next_billing_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Staff
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  service_area TEXT NOT NULL,
  vehicle_specialty TEXT NOT NULL DEFAULT 'both' CHECK (vehicle_specialty IN ('car', 'bike', 'both')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Service Requests
CREATE TABLE IF NOT EXISTS public.service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.customer_subscriptions(id) ON DELETE SET NULL,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id),
  address_id UUID NOT NULL REFERENCES public.customer_addresses(id),
  service_type TEXT NOT NULL CHECK (service_type IN ('car_care', 'bike_care', 'combo')),
  preferred_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  special_instructions TEXT,
  quoted_amount NUMERIC(10, 2) NOT NULL CHECK (quoted_amount >= 0),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'refunded')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Assigned', 'In Progress', 'Completed', 'Cancelled', 'Reschedule Requested')),
  cancellation_reason TEXT,
  reschedule_requested_date DATE,
  reschedule_requested_slot TEXT,
  reschedule_reason TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Service Assignments
CREATE TABLE IF NOT EXISTS public.service_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'en_route', 'in_progress', 'completed', 'reassigned')),
  notes TEXT
);

-- 11. Service History
CREATE TABLE IF NOT EXISTS public.service_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  staff_id UUID REFERENCES public.staff(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT,
  notes TEXT,
  performed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.customer_subscriptions(id) ON DELETE SET NULL,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  provider TEXT NOT NULL DEFAULT 'manual',
  provider_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'recorded', 'paid', 'failed', 'refunded')),
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Enquiries (contact form, booking enquiry, whatsapp intent)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  vehicle_type TEXT,
  city TEXT,
  source TEXT NOT NULL DEFAULT 'contact_form' CHECK (source IN ('contact_form', 'booking_enquiry', 'whatsapp_intent')),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'booking')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Configurable Platform Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_vehicles_user_id ON public.vehicles(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON public.customer_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.customer_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_user_id ON public.service_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_status ON public.service_requests(status);
CREATE INDEX IF NOT EXISTS idx_service_requests_date ON public.service_requests(preferred_date);
CREATE INDEX IF NOT EXISTS idx_service_assignments_staff ON public.service_assignments(staff_id);
CREATE INDEX IF NOT EXISTS idx_service_assignments_req ON public.service_assignments(service_request_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_vehicles_updated BEFORE UPDATE ON public.vehicles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_addresses_updated BEFORE UPDATE ON public.customer_addresses FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_plans_updated BEFORE UPDATE ON public.subscription_plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_offers_updated BEFORE UPDATE ON public.offers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_subscriptions_updated BEFORE UPDATE ON public.customer_subscriptions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_staff_updated BEFORE UPDATE ON public.staff FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_requests_updated BEFORE UPDATE ON public.service_requests FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_enquiries_updated BEFORE UPDATE ON public.enquiries FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on Supabase Auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_role_id UUID;
BEGIN
  SELECT id INTO default_role_id FROM public.roles WHERE name = 'customer' LIMIT 1;
  INSERT INTO public.profiles (id, role_id, role, full_name, email, phone)
  VALUES (
    NEW.id,
    default_role_id,
    'customer',
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Role helper functions for RLS
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable Row Level Security
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies for catalog & settings
CREATE POLICY "Public can read active plans" ON public.subscription_plans FOR SELECT USING (is_active = TRUE OR public.current_user_role() = 'admin');
CREATE POLICY "Public can read active offers" ON public.offers FOR SELECT USING (is_active = TRUE OR public.current_user_role() = 'admin');
CREATE POLICY "Public can read site settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Anyone can submit enquiries" ON public.enquiries FOR INSERT WITH CHECK (TRUE);

-- Profiles policies
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.current_user_role() = 'admin');
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.current_user_role() = 'admin') WITH CHECK (auth.uid() = id OR public.current_user_role() = 'admin');

-- Vehicles policies
CREATE POLICY "Customers manage own vehicles" ON public.vehicles FOR ALL USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Staff read assigned vehicles" ON public.vehicles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.service_requests sr
    JOIN public.service_assignments sa ON sa.service_request_id = sr.id
    JOIN public.staff st ON st.id = sa.staff_id
    WHERE sr.vehicle_id = vehicles.id AND st.user_id = auth.uid()
  )
);

-- Addresses policies
CREATE POLICY "Customers manage own addresses" ON public.customer_addresses FOR ALL USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Staff read assigned addresses" ON public.customer_addresses FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.service_requests sr
    JOIN public.service_assignments sa ON sa.service_request_id = sr.id
    JOIN public.staff st ON st.id = sa.staff_id
    WHERE sr.address_id = customer_addresses.id AND st.user_id = auth.uid()
  )
);

-- Subscriptions policies
CREATE POLICY "Customers read own subscriptions" ON public.customer_subscriptions FOR SELECT USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Customers create own subscriptions" ON public.customer_subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin manages all subscriptions" ON public.customer_subscriptions FOR ALL USING (public.current_user_role() = 'admin');

-- Service requests policies
CREATE POLICY "Customers read own requests" ON public.service_requests FOR SELECT USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Customers create own requests" ON public.service_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Customers update own pending/reschedule" ON public.service_requests FOR UPDATE USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Staff read assigned requests" ON public.service_requests FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.service_assignments sa
    JOIN public.staff st ON st.id = sa.staff_id
    WHERE sa.service_request_id = service_requests.id AND st.user_id = auth.uid()
  )
);
CREATE POLICY "Staff update assigned requests" ON public.service_requests FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.service_assignments sa
    JOIN public.staff st ON st.id = sa.staff_id
    WHERE sa.service_request_id = service_requests.id AND st.user_id = auth.uid()
  )
);

-- Service assignments & staff
CREATE POLICY "Admin manages staff" ON public.staff FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Staff read own record" ON public.staff FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admin manages assignments" ON public.service_assignments FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Staff read own assignments" ON public.service_assignments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.staff st WHERE st.id = service_assignments.staff_id AND st.user_id = auth.uid())
);

-- History, payments, notifications, enquiries, audit logs
CREATE POLICY "Read own service history" ON public.service_history FOR SELECT USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Read own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Read own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id OR public.current_user_role() = 'admin');
CREATE POLICY "Admin manages plans" ON public.subscription_plans FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manages offers" ON public.offers FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manages enquiries" ON public.enquiries FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manages site settings" ON public.site_settings FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin reads audit logs" ON public.audit_logs FOR SELECT USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin reads roles" ON public.roles FOR SELECT USING (public.current_user_role() = 'admin');

-- Storage bucket for vehicle images (run in Supabase if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicle-images', 'vehicle-images', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view vehicle images" ON storage.objects FOR SELECT USING (bucket_id = 'vehicle-images');
CREATE POLICY "Authenticated upload vehicle images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'vehicle-images' AND auth.role() = 'authenticated');
