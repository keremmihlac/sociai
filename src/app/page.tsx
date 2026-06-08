"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Clapperboard,
  Hash,
  Smartphone,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { FeatureCard } from "@/components/feature-card";
import { Logo } from "@/components/logo";
import { ResultCard } from "@/components/result-card";
import { ResultSkeleton } from "@/components/result-skeleton";
import { Toast } from "@/components/toast";
import type {
  GeneratedContentPayload,
  SocialMediaFormPayload,
} from "@/lib/sociai-types";

const contentTypes = [
  "Instagram gönderisi",
  "Reels senaryosu",
  "X gönderisi",
  "LinkedIn paylaşımı",
  "Reklam metni",
];

const tones = ["Samimi", "Profesyonel", "Enerjik", "Lüks", "Eğitici"];

const initialForm: SocialMediaFormPayload = {
  brandName: "",
  productDescription: "",
  targetAudience: "",
  contentType: contentTypes[0],
  tone: tones[0],
};

const heroStats = [
  { value: "5", label: "İçerik fikri" },
  { value: "1", label: "Reels senaryosu" },
  { value: "1", label: "Açıklama paketi" },
  { value: "#", label: "Hashtag seti" },
];

const featureGrid = [
  {
    icon: Sparkles,
    title: "Gemini Yapay Zeka Desteği",
    description:
      "Google Gemini altyapısı ile marka brief'inizi yüksek kaliteli sosyal medya içeriğine dönüştürür.",
  },
  {
    icon: Smartphone,
    title: "Sosyal Medya Odaklı",
    description:
      "Platform merkezli içerik mantığıyla kısa format, açıklama ve CTA yapısını birlikte üretir.",
  },
  {
    icon: Zap,
    title: "Anında İçerik Üretimi",
    description:
      "Formdan üretime geçen akış, saniyeler içinde tam bir içerik paketini tek panelde hazırlar.",
  },
  {
    icon: Clapperboard,
    title: "Reels Senaryosu Üretimi",
    description:
      "Reels ve kısa video akışları için sahne duygusu veren, aksiyona dönük metinler oluşturur.",
  },
  {
    icon: Hash,
    title: "Hashtag Optimizasyonu",
    description:
      "Keşif, erişim ve marka uyumu odaklı hashtag kümeleriyle paylaşımı daha güçlü hale getirir.",
  },
  {
    icon: TrendingUp,
    title: "Pazarlamaya Hazır",
    description:
      "Ortaya çıkan çıktı doğrudan pazarlama ekibi, sosyal medya yöneticisi veya içerik üreticisi tarafından kullanılabilir.",
  },
];

const exampleInput = {
  brandName: "Neşeçay",
  productDescription:
    "Geleneksel Türk çayı deneyimini modern yaşam ritmine uyarlayan, sıcak ve samimi bir premium çay markası.",
  targetAudience:
    "evde keyif anlarını önemseyen genç aileler ve çalışan profesyoneller",
  contentType: "Instagram gönderisi",
  tone: "Samimi",
};

const exampleOutput = {
  title: "Akşam Molasını Neşeçay ile Ritüele Dönüştür",
  caption:
    "Günün koşturması bittiğinde bir fincan Neşeçay ile sakinleşin. Küçük molalar, büyük huzurlar yaratır.",
  hashtags: ["#Neşeçay", "#ÇayRitüeli", "#AkşamMolası", "#SamimiAnlar"],
};

const RECENT_GENERATIONS_KEY = "sociai-recent-generations";

type ToastState = {
  message: string;
} | null;

type RecentGeneration = {
  id: string;
  brandName: string;
  productDescription: string;
  contentType: string;
  createdAt: string;
  form: SocialMediaFormPayload;
  result: GeneratedContentPayload;
};

function readRecentGenerations(): RecentGeneration[] {
  try {
    const stored = window.localStorage.getItem(RECENT_GENERATIONS_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored) as RecentGeneration[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    window.localStorage.removeItem(RECENT_GENERATIONS_KEY);
    return [];
  }
}

export default function Home() {
  const [form, setForm] = useState<SocialMediaFormPayload>(initialForm);
  const [result, setResult] = useState<GeneratedContentPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [recentGenerations, setRecentGenerations] = useState<RecentGeneration[]>([]);
  const [mounted, setMounted] = useState(false);

  const completionScore = useMemo(() => {
    const values = Object.values(form);
    const filled = values.filter((value) => value.trim().length > 0).length;
    return Math.round((filled / values.length) * 100);
  }, [form]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setToast(null);
    }, 2200);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setMounted(true);
      setRecentGenerations(readRecentGenerations());
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as
        | { data: GeneratedContentPayload }
        | { error: string };

      if (!response.ok || !("data" in payload)) {
        throw new Error(
          "error" in payload ? payload.error : "İçerik üretilirken bir hata oluştu.",
        );
      }

      setResult(payload.data);
      persistRecentGeneration(form, payload.data);
    } catch (submissionError) {
      setResult(null);
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Beklenmeyen bir hata oluştu.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy(content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setToast({ message: "Kopyalandı" });
    } catch {
      setToast({ message: "Kopyalama başarısız oldu" });
    }
  }

  function persistRecentGeneration(
    currentForm: SocialMediaFormPayload,
    generatedResult: GeneratedContentPayload,
  ) {
    const nextItem: RecentGeneration = {
      id: `${Date.now()}`,
      brandName: currentForm.brandName,
      productDescription: currentForm.productDescription,
      contentType: currentForm.contentType,
      createdAt: new Date().toISOString(),
      form: currentForm,
      result: generatedResult,
    };

    setRecentGenerations((current) => {
      const next = [nextItem, ...current].slice(0, 3);
      window.localStorage.setItem(RECENT_GENERATIONS_KEY, JSON.stringify(next));
      return next;
    });
  }

  function handleRestoreGeneration(item: RecentGeneration) {
    setForm(item.form);
    setResult(item.result);
    setError(null);
    setToast({ message: "Üretim geri yüklendi" });
  }

  function handleDownloadTxt() {
    if (!result) {
      return;
    }

    const content = [
      `Marka: ${form.brandName || "-"}`,
      `İçerik Türü: ${form.contentType || "-"}`,
      `Ton: ${form.tone || "-"}`,
      "",
      "İçerik Fikirleri",
      ...result.contentIdeas.map(
        (idea, index) => `${index + 1}. ${idea.title}\n${idea.description}`,
      ),
      "",
      "Reels Senaryosu",
      result.reelScript,
      "",
      "Instagram Açıklaması",
      result.instagramCaption,
      "",
      "Hashtagler",
      result.hashtags.join(" "),
      "",
      "CTA",
      result.callToAction,
    ].join("\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const safeName =
      (form.brandName || "sociai-cikti")
        .toLocaleLowerCase("tr-TR")
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "") || "sociai-cikti";

    anchor.href = url;
    anchor.download = `${safeName}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  const ideasCopyText =
    result?.contentIdeas
      .map((idea, index) => `${index + 1}. ${idea.title}\n${idea.description}`)
      .join("\n\n") ?? "";

  const hashtagsCopyText = result?.hashtags.join(" ") ?? "";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--background)] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(168,85,247,0.22),_transparent_30%),radial-gradient(circle_at_20%_25%,_rgba(192,132,252,0.18),_transparent_18%),radial-gradient(circle_at_80%_22%,_rgba(168,85,247,0.12),_transparent_18%),linear-gradient(180deg,_rgba(9,9,11,0.96),_rgba(9,9,11,1))]" />
      <div className="pointer-events-none absolute -left-20 top-32 h-72 w-72 rounded-full bg-[rgba(168,85,247,0.18)] blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-[rgba(192,132,252,0.16)] blur-3xl" />
      <div className="pointer-events-none absolute bottom-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[rgba(168,85,247,0.14)] blur-3xl" />

      <Toast message={toast?.message ?? null} />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-5 pb-12 pt-5 sm:px-6 lg:px-8">
        <nav className="glass-panel sticky top-4 z-30 mb-8 flex items-center justify-between rounded-full px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:px-5 sm:py-4">
          <Logo size="sm" subtitle="Premium Yapay Zeka İçerik Stüdyosu" />

          <div className="hidden items-center gap-8 text-sm text-[var(--text-secondary)] md:flex">
            <a className="transition-colors hover:text-white" href="#platform">
              Platform
            </a>
            <a className="transition-colors hover:text-white" href="#example">
              Örnek Kullanım
            </a>
            <a className="transition-colors hover:text-white" href="#generator">
              İçerik Üretici
            </a>
            <a className="transition-colors hover:text-white" href="#results">
              Sonuçlar
            </a>
          </div>

          <a
            href="#generator"
            className="inline-flex items-center rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:border-[rgba(168,85,247,0.55)] hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]"
          >
            İçerik Üret
          </a>
        </nav>

        <section
          id="platform"
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(24,24,27,0.84),rgba(24,24,27,0.45))] px-6 py-10 shadow-[0_32px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:px-8 sm:py-12 lg:px-12 lg:py-16"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(192,132,252,0.18),_transparent_28%),linear-gradient(180deg,_rgba(255,255,255,0.02),_rgba(255,255,255,0))]" />

          <div className="relative grid gap-12 lg:grid-cols-[1.16fr_0.84fr] lg:items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-[rgba(168,85,247,0.35)] bg-[rgba(168,85,247,0.08)] px-4 py-2 text-sm text-[#E9D5FF] shadow-[0_0_30px_rgba(168,85,247,0.15)]">
                <span className="h-2 w-2 rounded-full bg-[#C084FC]" />
                Yeni nesil AI içerik motoru
              </div>

              <div className="space-y-8">
                <Logo size="lg" subtitle="Premium Yapay Zeka İçerik Stüdyosu" />

                <div className="max-w-4xl space-y-6">
                  <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                    Dakikalar içinde profesyonel sosyal medya içerikleri üretin.
                  </h1>
                  <p className="max-w-2xl text-base leading-8 text-[var(--text-secondary)] sm:text-lg">
                    Gemini destekli SociAI; içerik fikirleri, Reels senaryoları,
                    Instagram açıklamaları ve hashtag önerilerini saniyeler içinde
                    oluşturur.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <a href="#generator" className="premium-button">
                  İçerik Üret
                </a>
                <a
                  href="#results"
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-4 text-sm font-medium text-white transition-all duration-300 hover:border-[rgba(168,85,247,0.55)] hover:bg-white/8"
                >
                  Çıktı yapısını incele
                </a>
              </div>
            </div>

            <div className="space-y-5">
              <div className="glass-panel rounded-[2rem] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.45)]">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-secondary)]">
                  Proje Özeti
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {heroStats.map((stat) => (
                    <article
                      key={stat.label}
                      className="rounded-[1.35rem] border border-white/8 bg-black/20 p-5 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <p className="text-3xl font-semibold text-white">{stat.value}</p>
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">
                        {stat.label}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-[2rem] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-secondary)]">
                      Yapay Zeka Akışı
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      İçerik paketi motoru
                    </p>
                  </div>
                  <div className="rounded-full border border-[rgba(168,85,247,0.4)] bg-[rgba(168,85,247,0.12)] px-4 py-2 text-sm text-[#E9D5FF]">
                    %{completionScore} hazır
                  </div>
                </div>
                <div className="mt-6 grid gap-4">
                  {[
                    "5 içerik fikri aynı üretimde hazırlanır",
                    "Kısa video ve reels akışı ayrı paketlenir",
                    "Açıklama, CTA ve hashtagler pazarlama kullanımına uygun döner",
                  ].map((item, index) => (
                    <div
                      key={item}
                      className="flex items-start gap-4 rounded-[1.35rem] border border-white/8 bg-black/20 px-4 py-4 transition-all duration-300 hover:border-[rgba(168,85,247,0.26)]"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#A855F7,#C084FC)] text-sm font-semibold text-white shadow-[0_0_24px_rgba(168,85,247,0.45)]">
                        0{index + 1}
                      </div>
                      <p className="text-sm leading-7 text-[var(--text-secondary)]">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="example" className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="glass-panel rounded-[2rem] p-6 shadow-[0_26px_70px_rgba(0,0,0,0.4)] sm:p-8">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D8B4FE]">
              Örnek Kullanım
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white">
              Neşeçay için örnek brief
            </h2>
            <div className="mt-6 grid gap-4">
              <ExampleField label="Marka adı" value={exampleInput.brandName} />
              <ExampleField
                label="Ürün açıklaması"
                value={exampleInput.productDescription}
              />
              <ExampleField
                label="Hedef kitle"
                value={exampleInput.targetAudience}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <ExampleField
                  label="İçerik türü"
                  value={exampleInput.contentType}
                />
                <ExampleField label="Ton" value={exampleInput.tone} />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6 shadow-[0_26px_70px_rgba(0,0,0,0.4)] sm:p-8">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D8B4FE]">
              Oluşan çıktı örneği
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white">
              Samimi çay markası için içerik yönü
            </h2>
            <div className="mt-6 space-y-5">
              <article className="rounded-[1.35rem] border border-white/8 bg-black/20 p-5">
                <p className="text-sm font-medium text-[#E9D5FF]">İçerik fikri</p>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  {exampleOutput.title}
                </h3>
              </article>
              <article className="rounded-[1.35rem] border border-white/8 bg-black/20 p-5">
                <p className="text-sm font-medium text-[#E9D5FF]">
                  Instagram Açıklaması
                </p>
                <p className="mt-2 text-sm leading-8 text-[var(--text-secondary)]">
                  {exampleOutput.caption}
                </p>
              </article>
              <article className="rounded-[1.35rem] border border-white/8 bg-black/20 p-5">
                <p className="text-sm font-medium text-[#E9D5FF]">Hashtag seti</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {exampleOutput.hashtags.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[rgba(168,85,247,0.28)] bg-[rgba(168,85,247,0.1)] px-4 py-2 text-sm text-[#F5F3FF]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.24em] text-[#D8B4FE]">
              ÖZELLİKLER
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white">
              Premium AI içerik üretimini tek platformda toplayan yetenekler
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureGrid.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </section>

        <section
          id="generator"
          className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start"
        >
          <div className="glass-panel rounded-[2rem] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.4)] sm:p-8">
            <div className="flex flex-col gap-4 border-b border-white/8 pb-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-secondary)]">
                    İçerik Üretici
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
                    Marka brief&apos;inizi premium içerik paketine dönüştürün
                  </h2>
                </div>
                <div className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-[#E4E4E7]">
                  Tamamlanma %{completionScore}
                </div>
              </div>
              <p className="max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">
                Gemini entegrasyonu aynen korunur. Bu bölüm yalnızca daha güçlü loading,
                erişilebilirlik ve üretim kalitesi hissi için iyileştirildi.
              </p>
            </div>

            <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
              <fieldset className="grid gap-5" disabled={isLoading}>
                <Field label="Marka adı" htmlFor="brandName">
                  <input
                    id="brandName"
                    value={form.brandName}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        brandName: event.target.value,
                      }))
                    }
                    placeholder="Örn. Lumiere Coffee"
                    className="field"
                    required
                  />
                </Field>

                <Field label="Ürün açıklaması" htmlFor="productDescription">
                  <textarea
                    id="productDescription"
                    value={form.productDescription}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        productDescription: event.target.value,
                      }))
                    }
                    placeholder="Ürününüzü veya hizmetinizi birkaç cümleyle anlatın"
                    className="field min-h-36 resize-none"
                    required
                  />
                </Field>

                <Field label="Hedef kitle" htmlFor="targetAudience">
                  <input
                    id="targetAudience"
                    value={form.targetAudience}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        targetAudience: event.target.value,
                      }))
                    }
                    placeholder="Örn. yoğun çalışan şehirli profesyoneller"
                    className="field"
                    required
                  />
                </Field>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="İçerik türü" htmlFor="contentType">
                    <select
                      id="contentType"
                      value={form.contentType}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          contentType: event.target.value,
                        }))
                      }
                      className="field"
                    >
                      {contentTypes.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="İletişim tonu" htmlFor="tone">
                    <select
                      id="tone"
                      value={form.tone}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, tone: event.target.value }))
                      }
                      className="field"
                    >
                      {tones.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </fieldset>

              <div className="mt-3 flex flex-col gap-4">
                <div
                  className="flex items-center gap-3 rounded-[1.25rem] border border-white/8 bg-black/20 px-4 py-3 text-sm text-[var(--text-secondary)]"
                  aria-live="polite"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${isLoading ? "animate-pulse bg-[#C084FC]" : "bg-[#3F3F46]"}`}
                  />
                  {isLoading
                    ? "Yapay zeka içerik üretiyor..."
                    : "Sonuçlar premium çıktı kartlarında sağ panelde listelenir."}
                </div>
                <div className="flex justify-end">
                  <button type="submit" disabled={isLoading} className="premium-button">
                    {isLoading ? "İçerik Üretiliyor..." : "İçerik Üret"}
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-8 border-t border-white/8 pt-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#D8B4FE]">
                    Son Üretimler
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Son 3 üretimi hızlıca geri yükleyin.
                  </p>
                </div>
              </div>

              {mounted && recentGenerations.length > 0 ? (
                <div className="grid gap-3">
                  {recentGenerations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleRestoreGeneration(item)}
                      className="rounded-[1.2rem] border border-white/8 bg-black/20 px-4 py-4 text-left transition-all duration-300 hover:border-[rgba(168,85,247,0.3)] hover:bg-[rgba(168,85,247,0.08)]"
                    >
                      <p className="text-sm font-medium text-white">
                        {item.brandName} / {item.productDescription}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                        <span>{item.contentType}</span>
                        <span>{new Date(item.createdAt).toLocaleString("tr-TR")}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">
                  Henüz kayıtlı üretim yok.
                </p>
              )}
            </div>
          </div>

          <div id="results" className="grid gap-5">
            <div className="glass-panel rounded-[2rem] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.4)] sm:p-8">
              <div className="flex flex-col gap-3 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-secondary)]">
                    Çıktı Alanı
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
                    Çok kanallı içerik paketi
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {result ? (
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:border-[rgba(168,85,247,0.55)] hover:bg-[rgba(168,85,247,0.12)]"
                    >
                      TXT olarak indir
                    </button>
                  ) : null}
                  <div className="rounded-full border border-[rgba(168,85,247,0.3)] bg-[rgba(168,85,247,0.08)] px-4 py-2 text-sm text-[#E9D5FF]">
                    Canlı AI Yanıtı
                  </div>
                </div>
              </div>

              {error ? (
                <div className="mt-6 rounded-[1.75rem] border border-red-400/25 bg-[rgba(127,29,29,0.28)] p-6 text-red-50 shadow-[0_20px_60px_rgba(127,29,29,0.25)]">
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-red-200">
                    İstek hatası
                  </p>
                  <p className="mt-3 text-base leading-8 text-red-50/90">{error}</p>
                </div>
              ) : isLoading ? (
                <div className="mt-6 grid gap-5 animate-[fadeIn_300ms_ease-out]">
                  <ResultSkeleton variant="ideas" />
                  <div className="grid gap-5 xl:grid-cols-2">
                    <ResultSkeleton variant="text" />
                    <ResultSkeleton variant="text" />
                  </div>
                  <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                    <ResultSkeleton variant="cta" />
                    <ResultSkeleton variant="hashtags" />
                  </div>
                </div>
              ) : result ? (
                <div className="mt-6 grid gap-5 animate-[fadeIn_500ms_ease-out]">
                  <ResultCard
                    eyebrow="Fikirler"
                    title="İçerik Fikirleri"
                    description="Farklı yaratıcı yönleri tek pakette görün."
                    action={
                      <CopyButton
                        label="İçerik Fikirleri"
                        onClick={() => handleCopy(ideasCopyText)}
                      />
                    }
                  >
                    <div className="grid gap-4">
                      {result.contentIdeas.map((idea, index) => (
                        <article
                          key={`${idea.title}-${index}`}
                          className="rounded-[1.5rem] border border-white/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(168,85,247,0.05))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:-translate-y-1"
                        >
                          <p className="text-xs uppercase tracking-[0.22em] text-[#D8B4FE]">
                            Fikir {index + 1}
                          </p>
                          <h3 className="mt-3 text-xl font-semibold text-white">
                            {idea.title}
                          </h3>
                          <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
                            {idea.description}
                          </p>
                        </article>
                      ))}
                    </div>
                  </ResultCard>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <ResultCard
                      eyebrow="Reels"
                      title="Reels Senaryosu"
                      description="Kısa format akış için sahne hissi veren metin."
                      action={
                        <CopyButton
                          label="Reels Senaryosu"
                          onClick={() => handleCopy(result.reelScript)}
                        />
                      }
                    >
                      <p className="whitespace-pre-line text-sm leading-8 text-[var(--text-secondary)]">
                        {result.reelScript}
                      </p>
                    </ResultCard>

                    <ResultCard
                      eyebrow="Açıklama"
                      title="Instagram Açıklaması"
                      description="Paylaşıma hazır, akıcı ve marka sesine uygun metin."
                      action={
                        <CopyButton
                          label="Instagram Açıklaması"
                          onClick={() => handleCopy(result.instagramCaption)}
                        />
                      }
                    >
                      <p className="whitespace-pre-line text-sm leading-8 text-[var(--text-secondary)]">
                        {result.instagramCaption}
                      </p>
                    </ResultCard>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                    <ResultCard
                      eyebrow="Çağrı"
                      title="Çağrı Metni"
                      description="Dönüşüme odaklı tek cümlelik güçlü kapanış."
                      action={
                        <CopyButton
                          label="CTA"
                          onClick={() => handleCopy(result.callToAction)}
                        />
                      }
                    >
                      <p className="text-base leading-8 text-white/92">
                        {result.callToAction}
                      </p>
                    </ResultCard>

                    <ResultCard
                      eyebrow="Hashtagler"
                      title="Hashtagler"
                      description="Keşif ve erişim odaklı hashtag kümeleri."
                      action={
                        <CopyButton
                          label="Hashtagler"
                          onClick={() => handleCopy(hashtagsCopyText)}
                        />
                      }
                    >
                      <div className="flex flex-wrap gap-3">
                        {result.hashtags.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-[rgba(168,85,247,0.28)] bg-[rgba(168,85,247,0.1)] px-4 py-2 text-sm text-[#F5F3FF] shadow-[0_0_20px_rgba(168,85,247,0.12)] transition-all duration-300 hover:border-[rgba(192,132,252,0.45)] hover:bg-[rgba(168,85,247,0.16)]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </ResultCard>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-[1.75rem] border border-white/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(168,85,247,0.05))] p-7 shadow-[0_18px_40px_rgba(0,0,0,0.25)]">
                  <p className="text-sm uppercase tracking-[0.24em] text-[#D8B4FE]">
                    Üretim Bekleniyor
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold text-white">
                    İlk AI çıktı paketi burada görünecek
                  </h3>
                  <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--text-secondary)]">
                    Formu doldurup İçerik Üret butonuna bastığınızda İçerik
                    Fikirleri, Reels Senaryosu, Instagram Açıklaması,
                    Hashtagler ve Çağrı Metni bölümleri ayrı premium kartlar
                    halinde bu çalışma alanına yerleşecek.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <footer className="mt-12 border-t border-white/8 px-2 py-8 text-sm text-[var(--text-secondary)]">
          <div className="space-y-1 text-left">
            <p className="text-white">Kerem Mihlaç</p>
            <p>220401011</p>
            <p>YMI 482 - Yapay Zeka Uygulamaları</p>
            <p>2025-2026 Bahar Dönemi</p>
          </div>
        </footer>
      </div>
    </main>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: Readonly<{
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}>) {
  return (
    <label htmlFor={htmlFor} className="grid gap-2.5">
      <span className="text-sm font-medium text-[#E4E4E7]">{label}</span>
      {children}
    </label>
  );
}

function ExampleField({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <article className="rounded-[1.35rem] border border-white/8 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)]">
        {label}
      </p>
      <p className="mt-2 text-sm leading-7 text-white">{value}</p>
    </article>
  );
}
