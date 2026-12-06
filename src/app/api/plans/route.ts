import { apiError, apiSuccess } from "@/lib/api-response";
import { getSiteConfig, getSubscriptionPlans } from "@/services/catalog.service";

export async function GET() {
  try {
    const [plans, config] = await Promise.all([
      getSubscriptionPlans(false),
      getSiteConfig(),
    ]);
    return apiSuccess({ plans, config });
  } catch (err) {
    return apiError(err, 500);
  }
}
