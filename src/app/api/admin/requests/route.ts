import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { getAllServiceRequestsAdmin } from "@/services/booking.service";

export async function GET(req: Request) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(req.url);
    const requests = await getAllServiceRequestsAdmin({
      status: searchParams.get("status") || undefined,
      planId: searchParams.get("planId") || undefined,
      city: searchParams.get("city") || undefined,
      date: searchParams.get("date") || undefined,
    });
    return apiSuccess({ requests });
  } catch (err) {
    return apiError(err, 500);
  }
}
