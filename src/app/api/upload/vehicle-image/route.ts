import crypto from "crypto";
import fs from "fs";
import path from "path";
import { apiError, apiSuccess } from "@/lib/api-response";
import { requireSessionUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 3 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const user = await requireSessionUser();
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new Error("Please select an image file.");
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new Error("Only JPG, PNG, and WEBP images are supported.");
    }
    if (file.size > MAX_BYTES) {
      throw new Error("Image size must be 3 MB or smaller.");
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `${user.id}-${crypto.randomUUID()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const filePath = `${user.id}/${filename}`;
      const { error } = await supabase.storage
        .from("vehicle-images")
        .upload(filePath, bytes, { contentType: file.type, upsert: true });
      if (error) throw new Error(error.message);
      const { data } = supabase.storage
        .from("vehicle-images")
        .getPublicUrl(filePath);
      return apiSuccess({ url: data.publicUrl }, 201);
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, filename), bytes);
    return apiSuccess({ url: `/uploads/${filename}` }, 201);
  } catch (err) {
    return apiError(err, 400);
  }
}
