import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,16}$/, "Please enter a valid 10+ digit mobile number"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(6, "Invalid reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,16}$/, "Enter a valid mobile number"),
});

export const vehicleSchema = z.object({
  vehicleType: z.enum(["car", "bike"]),
  brand: z.string().trim().min(1, "Brand is required").max(60),
  model: z.string().trim().min(1, "Model is required").max(80),
  registrationNumber: z
    .string()
    .trim()
    .min(4, "Registration number is required")
    .max(20)
    .transform((v) => v.toUpperCase()),
  color: z.string().trim().min(2, "Color is required").max(40),
  imageUrl: z.string().trim().optional().nullable(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  fullAddress: z.string().trim().min(6, "Full address is required").max(250),
  apartmentBuilding: z.string().trim().max(120).optional().nullable(),
  areaLocality: z.string().trim().min(2, "Area / locality is required").max(120),
  city: z.string().trim().min(2, "City is required").max(80),
  pinCode: z.string().trim().regex(/^[0-9]{6}$/, "PIN code must be 6 digits"),
  landmark: z.string().trim().max(120).optional().nullable(),
  instructions: z.string().trim().max(300).optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

export const TIME_SLOTS = [
  "06:30 AM – 08:00 AM",
  "08:00 AM – 09:30 AM",
  "09:30 AM – 11:00 AM",
  "04:00 PM – 05:30 PM",
  "05:30 PM – 07:00 PM",
] as const;

export const bookingCreateSchema = z.object({
  planId: z.string().min(1, "Please select a subscription plan"),
  serviceType: z.enum(["car_care", "bike_care", "combo"]),
  vehicleId: z.string().min(1, "Please select a vehicle"),
  secondaryVehicleId: z.string().optional().nullable(),
  addressId: z.string().min(1, "Please select a service address"),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid service date")
    .refine((dateStr) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(dateStr + "T00:00:00");
      return selected >= today;
    }, "Preferred date cannot be in the past"),
  timeSlot: z.string().min(3, "Please choose a time slot"),
  specialInstructions: z.string().trim().max(500).optional().nullable(),
  offerCode: z.string().trim().max(40).optional().nullable(),
  requestSubscription: z.boolean().optional().default(true),
});

export const customerActionSchema = z.object({
  action: z.enum(["reschedule", "skip", "cancel"]),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeSlot: z.string().optional(),
  reason: z.string().trim().min(3, "Please provide a brief reason").max(300),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,16}$/, "Please enter a valid mobile number"),
  vehicleType: z.string().trim().max(40).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  source: z
    .enum(["contact_form", "booking_enquiry", "whatsapp_intent"])
    .optional()
    .default("contact_form"),
  message: z.string().trim().min(5, "Please add a brief message").max(1000),
});

export const adminRequestUpdateSchema = z.object({
  status: z
    .enum([
      "Pending",
      "Confirmed",
      "Assigned",
      "In Progress",
      "Completed",
      "Cancelled",
      "Reschedule Requested",
    ])
    .optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeSlot: z.string().optional(),
  cancellationReason: z.string().trim().max(400).optional().nullable(),
  adminNotes: z.string().trim().max(1000).optional().nullable(),
  staffId: z.string().optional().nullable(),
  paymentStatus: z.enum(["unpaid", "pending", "paid", "refunded"]).optional(),
  recordPaymentAmount: z.number().min(0).optional(),
  paymentReference: z.string().trim().max(120).optional(),
});

export const planUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(80),
  vehicleCategory: z.enum(["car", "bike", "combo"]),
  monthlyPrice: z.number().min(0),
  frequencyLabel: z.string().trim().min(2).max(60),
  cleaningsPerMonth: z.number().int().min(1).max(60),
  perVisitPrice: z.number().min(0),
  savingsLabel: z.string().trim().max(60).optional().nullable(),
  description: z.string().trim().min(5).max(500),
  features: z.array(z.string().trim().min(1)).min(1),
  isActive: z.boolean(),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0),
});

export const offerUpsertSchema = z.object({
  id: z.string().optional(),
  code: z.string().trim().min(2).max(30).transform((s) => s.toUpperCase()),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(400),
  discountType: z.enum(["flat", "percentage"]),
  discountValue: z.number().min(0),
  applicablePlanSlug: z.string().trim().optional().nullable(),
  conditions: z.string().trim().max(400).optional().nullable(),
  isActive: z.boolean(),
});

export const staffCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,16}$/),
  serviceArea: z.string().trim().min(2).max(120),
  vehicleSpecialty: z.enum(["car", "bike", "both"]).default("both"),
  password: z.string().min(8).max(100).optional(),
});
