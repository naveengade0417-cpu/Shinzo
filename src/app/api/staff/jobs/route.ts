import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import {
  getStaffAssignedJobs,
  updateAssignedJobStatusByStaff,
} from "@/services/booking.service";

export async function GET() {
  try {
    const user = await requireRole(["staff", "admin"]);
    const data = await getStaffAssignedJobs(user.id);
    return apiSuccess(data);
  } catch (err) {
    return apiError(err, 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRole(["staff", "admin"]);
    const body = (await req.json()) as {
      requestId?: string;
      status?: "In Progress" | "Completed";
      notes?: string;
    };
    if (
      !body.requestId ||
      !body.status ||
      !["In Progress", "Completed"].includes(body.status)
    ) {
      throw new Error("requestId and valid status are required");
    }
    const updated = await updateAssignedJobStatusByStaff(
      user.id,
      body.requestId,
      body.status,
      body.notes
    );
    return apiSuccess({ job: updated });
  } catch (err) {
    return apiError(err, 400);
  }
}
