import { NextResponse } from "next/server";
import { generateSocialMediaContent } from "@/lib/gemini";
import {
  socialMediaFormSchema,
  validateSocialMediaForm,
} from "@/lib/sociai-types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const form = validateSocialMediaForm(body);
    const data = await generateSocialMediaContent(form);

    return NextResponse.json({ data });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "İçerik üretilirken beklenmeyen bir hata oluştu.";

    const status =
      message === socialMediaFormSchema.requiredMessage ||
      message.startsWith("Geçersiz")
        ? 400
        : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
