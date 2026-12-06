import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import {
  getAdminEnquiries,
  updateAdminEnquiry,
} from "@/services/admin.service";
import type { Enquiry } from "@/types";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const enquiries = await getAdminEnquiries();
    return apiSuccess({ enquiries });
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireRole(["admin"]);
    const body = (await req.json()) as {
      id?: string;
      status?: Enquiry["status"];
      adminNotes?: string;
    };
    if (!body.id || !body.status) {
      throw new Error("id and status are required");
    }
    await updateAdminEnquiry(body.id, body.status, body.adminNotes);
    return apiSuccess({ updated: true });
  } catch (err) {
    return apiError(err, 400);
  }
}
