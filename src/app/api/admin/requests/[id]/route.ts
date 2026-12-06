import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { adminRequestUpdateSchema } from "@/lib/validation";
import { updateServiceRequestAdmin } from "@/services/booking.service";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole(["admin"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminRequestUpdateSchema.parse(body);
    const updated = await updateServiceRequestAdmin(admin.id, id, parsed);
    return apiSuccess({ request: updated });
  } catch (err) {
    return apiError(err, 400);
  }
}
