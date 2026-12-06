import { apiError, apiSuccess } from "@/lib/api-response";
import { enquirySchema } from "@/lib/validation";
import { createEnquiry } from "@/services/enquiry.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.parse(body);
    const enquiry = await createEnquiry(parsed);
    return apiSuccess({ enquiry }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
