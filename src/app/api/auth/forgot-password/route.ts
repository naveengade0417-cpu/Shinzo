import { apiError, apiSuccess } from "@/lib/api-response";
import { forgotPasswordSchema } from "@/lib/validation";
import { requestPasswordReset } from "@/services/auth.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.parse(body);
    const result = await requestPasswordReset(parsed.email);
    return apiSuccess(result);
  } catch (err) {
    return apiError(err, 400);
  }
}
