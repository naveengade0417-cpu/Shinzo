export type UserRole = "customer" | "admin" | "staff";

export type VehicleType = "car" | "bike";

export type PlanCategory = "car" | "bike" | "combo";

export type ServiceType = "car_care" | "bike_care" | "combo";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Assigned"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "Reschedule Requested";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "refunded";

export type SubscriptionStatus =
  | "pending_payment"
  | "active"
  | "paused"
  | "cancelled"
  | "expired";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Vehicle {
  id: string;
  user_id: string;
  vehicle_type: VehicleType;
  brand: string;
  model: string;
  registration_number: string;
  color: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerAddress {
  id: string;
  user_id: string;
  label: string;
  full_address: string;
  apartment_building: string | null;
  area_locality: string;
  city: string;
  pin_code: string;
  landmark: string | null;
  instructions: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  vehicle_category: PlanCategory;
  monthly_price: number;
  currency: string;
  frequency_label: string;
  cleanings_per_month: number;
  per_visit_price: number;
  savings_label: string | null;
  description: string;
  features: string[];
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  discount_type: "flat" | "percentage";
  discount_value: number;
  applicable_plan_slug: string | null;
  conditions: string | null;
  is_active: boolean;
  valid_from: string | null;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  vehicle_id: string | null;
  secondary_vehicle_id: string | null;
  address_id: string | null;
  offer_id: string | null;
  status: SubscriptionStatus;
  monthly_amount: number;
  start_date: string | null;
  end_date: string | null;
  next_billing_date: string | null;
  created_at: string;
  updated_at: string;
  plan?: SubscriptionPlan;
  vehicle?: Vehicle | null;
  address?: CustomerAddress | null;
}

export interface StaffMember {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  service_area: string;
  vehicle_specialty: "car" | "bike" | "both";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceAssignment {
  id: string;
  service_request_id: string;
  staff_id: string;
  assigned_by: string | null;
  assigned_at: string;
  status: "assigned" | "en_route" | "in_progress" | "completed" | "reassigned";
  notes: string | null;
  staff?: StaffMember | null;
}

export interface ServiceRequest {
  id: string;
  booking_code: string;
  user_id: string;
  subscription_id: string | null;
  plan_id: string;
  vehicle_id: string;
  address_id: string;
  service_type: ServiceType;
  preferred_date: string;
  time_slot: string;
  special_instructions: string | null;
  quoted_amount: number;
  payment_status: PaymentStatus;
  status: BookingStatus;
  cancellation_reason: string | null;
  reschedule_requested_date: string | null;
  reschedule_requested_slot: string | null;
  reschedule_reason: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  customer?: Pick<Profile, "id" | "full_name" | "email" | "phone"> | null;
  plan?: SubscriptionPlan | null;
  vehicle?: Vehicle | null;
  address?: CustomerAddress | null;
  assignment?: ServiceAssignment | null;
}

export interface ServiceHistoryEntry {
  id: string;
  service_request_id: string;
  user_id: string;
  vehicle_id: string | null;
  staff_id: string | null;
  action: string;
  previous_status: string | null;
  new_status: string | null;
  notes: string | null;
  performed_by: string | null;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  subscription_id: string | null;
  service_request_id: string | null;
  amount: number;
  currency: string;
  provider: string;
  provider_reference: string | null;
  status: "pending" | "recorded" | "paid" | "failed" | "refunded";
  recorded_by: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  vehicle_type: string | null;
  city: string | null;
  source: "contact_form" | "booking_enquiry" | "whatsapp_intent";
  message: string;
  status: "new" | "contacted" | "converted" | "closed";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "booking";
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SiteConfig {
  contact: {
    phone: string;
    phone_display: string;
    whatsapp: string;
    email: string;
    instagram: string;
    x: string;
    linkedin: string;
  };
  service_coverage: {
    cities: string[];
    expansion_note: string;
  };
  payment_config: {
    gateway_enabled: boolean;
    provider: string;
    note: string;
  };
  combo_discount: {
    amount: number;
    currency: string;
  };
}
