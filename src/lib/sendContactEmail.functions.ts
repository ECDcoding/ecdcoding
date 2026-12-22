import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

// Max 3 contact emails per IP per 5 minutes (same limit the earlier service applied).
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 300_000;
const RATE_LIMIT_MAX = 3;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT_MAX;
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone is required").max(20, "Phone must be less than 20 characters"),
  message: z.string().trim().min(1, "Message is required").max(1000, "Message must be less than 1000 characters"),
});

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m] ?? m);
}

export const sendContactEmail = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const result = contactSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0]?.message ?? "Invalid input");
    }
    return result.data;
  })
  .handler(async ({ data }): Promise<{ id: string | null }> => {
    const clientIp =
      getRequestHeader("x-forwarded-for") || getRequestHeader("cf-connecting-ip") || "unknown";
    if (isRateLimited(`contact:${clientIp}`)) {
      throw new Error("Too many requests. Please try again later.");
    }

    const apiKey = process.env["RESEND_API_KEY"];
    if (!apiKey) throw new Error("Email service is not configured");

    const safeName = escapeHtml(data.name);
    const safeEmail = escapeHtml(data.email);
    const safePhone = escapeHtml(data.phone);
    const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br>");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ECDcoding Contact <onboarding@resend.dev>",
        to: ["info@ecdcoding.co.za"],
        subject: `New Contact Form Submission from ${safeName}`,
        html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">This message was sent from the ECDcoding Contact Us form.</p>
      `,
      }),
    });

    if (!response.ok) {
      console.error("Error in sendContactEmail:", await response.text());
      throw new Error("Could not send the message");
    }

    const result = (await response.json()) as { id?: string };
    return { id: result.id ?? null };
  });
