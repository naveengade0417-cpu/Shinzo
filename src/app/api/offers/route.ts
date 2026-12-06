import { apiError, apiSuccess } from "@/lib/api-response";
import { getOffers } from "@/services/catalog.service";

export async function GET() {
  try {
    const offers = await getOffers(false);
    return apiSuccess({ offers });
  } catch (err) {
    return apiError(err, 500);
  }
}
