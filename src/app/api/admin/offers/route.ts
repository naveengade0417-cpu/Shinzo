import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { offerUpsertSchema } from "@/lib/validation";
import { getOffers, upsertOffer } from "@/services/catalog.service";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const offers = await getOffers(true);
    return apiSuccess({ offers });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const parsed = offerUpsertSchema.parse(body);
    const offer = await upsertOffer(parsed);
    return apiSuccess({ offer });
  } catch (err) {
    return apiError(err, 400);
  }
}
