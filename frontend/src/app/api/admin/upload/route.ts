import { NextResponse } from "next/server";
import { requireAdminAndClient } from "@backend/admin/admin-crud";

const ALLOWED_FOLDERS = new Set([
  "avatars",
  "resumes",
  "projects",
  "appearance",
  "welcome",
  "hero",
  "icons",
]);
const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
]);
const ALLOWED_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  ...VIDEO_MIME_TYPES,
  "application/pdf",
]);
const MAX_IMAGE_OR_PDF_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const folderRaw = formData.get("folder");
  const folder =
    typeof folderRaw === "string" && ALLOWED_FOLDERS.has(folderRaw)
      ? folderRaw
      : "projects";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Allowed: JPG, PNG, WebP, MP4, WebM, PDF." },
      { status: 400 }
    );
  }

  const isVideo = VIDEO_MIME_TYPES.has(file.type);
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_OR_PDF_BYTES;
  if (file.size > maxBytes) {
    return NextResponse.json(
      {
        error: isVideo
          ? "Video exceeds the 50MB maximum size limit."
          : "File exceeds the 5MB maximum size limit.",
      },
      { status: 400 }
    );
  }

  const safeExt = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const storagePath = `${folder}/${Date.now()}-${crypto.randomUUID()}.${safeExt}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("portfolio-assets")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabase.storage
    .from("portfolio-assets")
    .getPublicUrl(storagePath);

  return NextResponse.json(
    { url: urlData.publicUrl, path: storagePath },
    { status: 201 }
  );
}
