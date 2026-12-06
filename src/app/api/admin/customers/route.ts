import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import {
  getAdminCustomers,
  toggleCustomerActiveStatus,
} from "@/services/admin.service";

export async function GET(req: Request) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || undefined;
    const customers = await getAdminCustomers(q);
    return apiSuccess({ customers });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireRole(["admin"]);
    const body = (await req.json()) as {
      customerId?: string;
      isActive?: boolean;
    };
    if (!body.customerId || typeof body.isActive !== "boolean") {
      throw new Error("customerId and isActive are required");
    }
    await toggleCustomerActiveStatus(admin.id, body.customerId, body.isActive);
    return apiSuccess({ updated: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
