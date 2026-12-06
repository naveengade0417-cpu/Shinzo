import { apiError, apiSuccess } from "@/lib/api-response";
import { registerSchema } from "@/lib/validation";
import { registerCustomer } from "@/services/auth.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);
    const result = await registerCustomer(parsed);
    return apiSuccess(result, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
