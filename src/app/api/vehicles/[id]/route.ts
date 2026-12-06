import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { deleteVehicle } from "@/services/customer.service";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSessionUser();
    const { id } = await context.params;
    await deleteVehicle(user.id, id);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
