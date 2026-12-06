import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { bookingCreateSchema } from "@/lib/validation";
import {
  createServiceBooking,
  getUserServiceHistory,
  getUserServiceRequests,
} from "@/services/booking.service";
import { getCustomerSubscriptions } from "@/services/customer.service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const [requests, subscriptions, history] = await Promise.all([
      getUserServiceRequests(user.id),
      getCustomerSubscriptions(user.id),
      getUserServiceHistory(user.id),
    ]);
    return apiSuccess({ requests, subscriptions, history });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = bookingCreateSchema.parse(body);
    const booking = await createServiceBooking(user.id, parsed);
    return apiSuccess({ booking }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
