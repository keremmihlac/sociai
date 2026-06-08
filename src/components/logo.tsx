import Image from "next/image";

type LogoProps = {
  size?: "sm" | "lg";
  subtitle?: string;
};

export function Logo({
  size = "sm",
  subtitle = "Premium Yapay Zeka İçerik Stüdyosu",
}: Readonly<LogoProps>) {
  const isLarge = size === "lg";

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center">
        <Image
          src="/logo.png"
          alt="SociAI logosu"
          width={isLarge ? 220 : 140}
          height={isLarge ? 80 : 40}
          priority={isLarge}
          className={isLarge ? "h-20 w-auto object-contain" : "h-10 w-auto object-contain"}
        />
      </div>

      <div className="flex flex-col">
        <span
          className={`bg-gradient-to-r from-white via-[#C084FC] to-[#A855F7] bg-clip-text font-semibold tracking-tight text-transparent ${
            isLarge ? "text-4xl" : "text-lg"
          }`}
        >
          SociAI
        </span>
        <span
          className={`text-[var(--text-secondary)] ${isLarge ? "text-sm" : "text-xs"}`}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}
