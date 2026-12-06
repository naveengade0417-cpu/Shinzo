import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { customerActionSchema } from "@/lib/validation";
import { applyCustomerBookingAction } from "@/services/booking.service";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSessionUser();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = customerActionSchema.parse(body);
    const booking = await applyCustomerBookingAction(user.id, id, parsed);
    return apiSuccess({ booking });
  } catch (err) {
    return apiError(err, 400);
  }
}
