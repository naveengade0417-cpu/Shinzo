import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import {
  getCustomerNotifications,
  markNotificationRead,
} from "@/services/customer.service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const notifications = await getCustomerNotifications(user.id);
    return apiSuccess({ notifications });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = (await req.json()) as { id?: string };
    if (!body.id) throw new Error("Notification id is required");
    await markNotificationRead(user.id, body.id);
    return apiSuccess({ read: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
