import { apiError, apiSuccess } from "@/lib/api-response";
import { loginSchema } from "@/lib/validation";
import { loginWithEmailPassword } from "@/services/auth.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const user = await loginWithEmailPassword(parsed);
    return apiSuccess({ user });
  } catch (err) {
    return apiError(err, 401);
  }
}
