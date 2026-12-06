import { apiError, apiSuccess } from "@/lib/api-response";
import { resetPasswordSchema } from "@/lib/validation";
import { resetPasswordWithToken } from "@/services/auth.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.parse(body);
    await resetPasswordWithToken(parsed);
    return apiSuccess({ reset: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
