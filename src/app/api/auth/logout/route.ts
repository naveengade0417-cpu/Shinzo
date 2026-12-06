import { apiError, apiSuccess } from "@/lib/api-response";
import { logoutCurrent } from "@/services/auth.service";

export async function POST() {
  try {
    await logoutCurrent();
    return apiSuccess({ loggedOut: true });
  } catch (err) {
    return apiError(err, 500);
  }
}
