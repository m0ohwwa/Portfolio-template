import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@backend/security/rate-limit";
import { createClient } from "@backend/supabase/server";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email is too long."),
  subject: z
    .string()
    .trim()
    .max(200, "Subject must be 200 characters or fewer.")
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .max(5000, "Message must be 5000 characters or fewer."),
  // Honeypot field: must remain empty for real human visitors
  website: z.string().optional().default(""),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Invalid contact form input." },
      { status: 400 }
    );
  }

  // Honeypot spam trap: bots often fill hidden fields
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: "Your message has been received." },
      { status: 200 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many messages sent. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Database is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("contact_messages").insert({
    sender_name: parsed.data.name,
    sender_email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return NextResponse.json(
      { error: "Failed to save contact message. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, message: "Your message has been sent successfully." },
    { status: 201 }
  );
}
