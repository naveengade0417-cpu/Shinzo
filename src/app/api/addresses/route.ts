import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { addressSchema } from "@/lib/validation";
import { createAddress, getCustomerAddresses } from "@/services/customer.service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const addresses = await getCustomerAddresses(user.id);
    return apiSuccess({ addresses });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const body = await req.json();
    const parsed = addressSchema.parse(body);
    const address = await createAddress(user.id, parsed);
    return apiSuccess({ address }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
