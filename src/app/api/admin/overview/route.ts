import { apiError, apiSuccess } from "@/lib/api-response";
import { requireRole } from "@/lib/auth/session";
import { getAdminAuditLogs, getAdminOverview } from "@/services/admin.service";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const [overview, auditLogs] = await Promise.all([
      getAdminOverview(),
      getAdminAuditLogs(),
    ]);
    return apiSuccess({ ...overview, auditLogs });
  } catch (err) {
    return apiError(err, 500);
  }
}
