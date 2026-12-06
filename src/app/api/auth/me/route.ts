import { apiError, apiSuccess } from "@/lib/api-response";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";
import { profileUpdateSchema } from "@/lib/validation";
import { updateCustomerProfile } from "@/services/customer.service";

export async function GET() {
  try {
    const user = await getSessionUser();
    return apiSuccess({ user });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = profileUpdateSchema.parse(body);
    const updated = await updateCustomerProfile(user.id, parsed);
    return apiSuccess({ user: updated });
  } catch (err) {
    return apiError(err, 400);
  }
}
