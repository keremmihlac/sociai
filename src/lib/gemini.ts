import { GoogleGenAI } from "@google/genai";
import type {
  GeneratedContentPayload,
  SocialMediaFormPayload,
} from "@/lib/sociai-types";
import { validateGeneratedContent } from "@/lib/sociai-types";

const MODEL_NAME = "gemini-2.5-flash";

const responseJsonSchema = {
  type: "object",
  properties: {
    contentIdeas: {
      type: "array",
      description: "Exactly five social media content ideas.",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Short title for the idea.",
          },
          description: {
            type: "string",
            description: "Brief explanation of the idea in Turkish.",
          },
        },
        required: ["title", "description"],
      },
    },
    reelScript: {
      type: "string",
      description: "A concise Instagram Reels or short video script in Turkish.",
    },
    instagramCaption: {
      type: "string",
      description: "An Instagram caption in Turkish.",
    },
    hashtags: {
      type: "array",
      description: "Hashtag suggestions including the # symbol.",
      minItems: 6,
      maxItems: 10,
      items: {
        type: "string",
      },
    },
    callToAction: {
      type: "string",
      description: "A clear CTA sentence in Turkish.",
    },
  },
  required: [
    "contentIdeas",
    "reelScript",
    "instagramCaption",
    "hashtags",
    "callToAction",
  ],
} as const;

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY tanımlı değil. Lütfen .env.local dosyanıza Gemini anahtarınızı ekleyin.",
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }

  return cachedClient;
}

function buildPrompt(form: SocialMediaFormPayload) {
  return `
Sen Türkçe içerik üreten kıdemli bir sosyal medya stratejistisin.
Verilen marka bilgilerine göre yalnızca geçerli JSON üret.

Marka adı: ${form.brandName}
Ürün açıklaması: ${form.productDescription}
Hedef kitle: ${form.targetAudience}
İçerik türü: ${form.contentType}
İletişim tonu: ${form.tone}

Kurallar:
- Tüm çıktı Türkçe olsun.
- contentIdeas alanında tam olarak 5 fikir üret.
- Her fikir uygulanabilir, farklı ve markaya özel olsun.
- Reel senaryosu kısa, sahne bazlı ve aksiyona dönük olsun.
- Instagram açıklaması akıcı, doğal ve paylaşılabilir olsun.
- Hashtagler # ile başlasın.
- Call to action tek ve net bir cümle olsun.
`.trim();
}

export async function generateSocialMediaContent(
  form: SocialMediaFormPayload,
): Promise<GeneratedContentPayload> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: buildPrompt(form),
    config: {
      responseMimeType: "application/json",
      responseJsonSchema,
      temperature: 0.9,
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini boş yanıt döndürdü. Lütfen tekrar deneyin.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini yanıtı JSON olarak ayrıştırılamadı.");
  }

  return validateGeneratedContent(parsed);
}
