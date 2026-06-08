export type SocialMediaFormPayload = {
  brandName: string;
  productDescription: string;
  targetAudience: string;
  contentType: string;
  tone: string;
};

export type ContentIdea = {
  title: string;
  description: string;
};

export type GeneratedContentPayload = {
  contentIdeas: ContentIdea[];
  reelScript: string;
  instagramCaption: string;
  hashtags: string[];
  callToAction: string;
};

export const socialMediaFormSchema = {
  requiredMessage: "Geçersiz istek gövdesi.",
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateSocialMediaForm(
  value: unknown,
): SocialMediaFormPayload {
  if (!value || typeof value !== "object") {
    throw new Error(socialMediaFormSchema.requiredMessage);
  }

  const payload = value as Record<string, unknown>;

  if (
    !isNonEmptyString(payload.brandName) ||
    !isNonEmptyString(payload.productDescription) ||
    !isNonEmptyString(payload.targetAudience) ||
    !isNonEmptyString(payload.contentType) ||
    !isNonEmptyString(payload.tone)
  ) {
    throw new Error(
      "Geçersiz istek gövdesi. Tüm form alanları doldurulmalıdır.",
    );
  }

  return {
    brandName: payload.brandName.trim(),
    productDescription: payload.productDescription.trim(),
    targetAudience: payload.targetAudience.trim(),
    contentType: payload.contentType.trim(),
    tone: payload.tone.trim(),
  };
}

export function validateGeneratedContent(
  value: unknown,
): GeneratedContentPayload {
  if (!value || typeof value !== "object") {
    throw new Error("Gemini beklenen formatta veri döndürmedi.");
  }

  const payload = value as Record<string, unknown>;
  const contentIdeas = payload.contentIdeas;
  const hashtags = payload.hashtags;

  if (
    !Array.isArray(contentIdeas) ||
    contentIdeas.length !== 5 ||
    !isNonEmptyString(payload.reelScript) ||
    !isNonEmptyString(payload.instagramCaption) ||
    !Array.isArray(hashtags) ||
    hashtags.length === 0 ||
    !isNonEmptyString(payload.callToAction)
  ) {
    throw new Error("Gemini yanıtı eksik veya beklenmeyen bir yapıda geldi.");
  }

  const normalizedIdeas = contentIdeas.map((idea) => {
    if (!idea || typeof idea !== "object") {
      throw new Error("İçerik fikirleri doğrulanamadı.");
    }

    const typedIdea = idea as Record<string, unknown>;

    if (
      !isNonEmptyString(typedIdea.title) ||
      !isNonEmptyString(typedIdea.description)
    ) {
      throw new Error("İçerik fikirleri doğrulanamadı.");
    }

    return {
      title: typedIdea.title.trim(),
      description: typedIdea.description.trim(),
    };
  });

  const normalizedHashtags = hashtags.map((tag) => {
    if (!isNonEmptyString(tag)) {
      throw new Error("Hashtag önerileri doğrulanamadı.");
    }

    const normalizedTag = tag.trim();
    return normalizedTag.startsWith("#") ? normalizedTag : `#${normalizedTag}`;
  });

  return {
    contentIdeas: normalizedIdeas,
    reelScript: payload.reelScript.trim(),
    instagramCaption: payload.instagramCaption.trim(),
    hashtags: normalizedHashtags,
    callToAction: payload.callToAction.trim(),
  };
}
