import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { vehicleSchema } from "@/lib/validation";
import { createVehicle, getCustomerVehicles } from "@/services/customer.service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const vehicles = await getCustomerVehicles(user.id);
    return apiSuccess({ vehicles });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = vehicleSchema.parse(body);
    const vehicle = await createVehicle(user.id, parsed);
    return apiSuccess({ vehicle }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
