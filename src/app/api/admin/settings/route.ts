import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { getSiteConfig, updateSiteConfigKey } from "@/services/catalog.service";
import type { SiteConfig } from "@/types";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const config = await getSiteConfig();
    return apiSuccess({ config });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = (await req.json()) as {
      key: keyof SiteConfig;
      value: SiteConfig[keyof SiteConfig];
    };
    if (!body.key || !body.value) {
      throw new Error("Setting key and value are required");
    }
    const config = await updateSiteConfigKey(body.key, body.value);
    return apiSuccess({ config });
  } catch (err) {
    return apiError(err, 400);
  }
}
