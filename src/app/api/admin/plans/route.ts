import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { planUpsertSchema } from "@/lib/validation";
import {
  getSubscriptionPlans,
  upsertSubscriptionPlan,
} from "@/services/catalog.service";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const plans = await getSubscriptionPlans(true);
    return apiSuccess({ plans });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const parsed = planUpsertSchema.parse(body);
    const plan = await upsertSubscriptionPlan(parsed);
    return apiSuccess({ plan });
  } catch (err) {
    return apiError(err, 400);
  }
}
