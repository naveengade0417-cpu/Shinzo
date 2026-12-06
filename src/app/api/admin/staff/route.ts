import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { staffCreateSchema } from "@/lib/validation";
import {
  createStaffMember,
  getStaffList,
  toggleStaffActive,
} from "@/services/admin.service";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const staff = await getStaffList();
    return apiSuccess({ staff });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = await req.json();
    const parsed = staffCreateSchema.parse(body);
    const member = await createStaffMember(parsed);
    return apiSuccess({ member }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = (await req.json()) as { staffId?: string; isActive?: boolean };
    if (!body.staffId || typeof body.isActive !== "boolean") {
      throw new Error("staffId and isActive are required");
    }
    await toggleStaffActive(body.staffId, body.isActive);
    return apiSuccess({ updated: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
