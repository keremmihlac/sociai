import type { LucideIcon } from "lucide-react";

type FeatureCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function FeatureCard({
  icon: Icon,
  title,
  description,
}: Readonly<FeatureCardProps>) {
  return (
    <article className="glass-panel group rounded-[1.5rem] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(168,85,247,0.22)] hover:shadow-[0_24px_52px_rgba(0,0,0,0.34)]">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(168,85,247,0.18),rgba(192,132,252,0.08))] shadow-[0_0_25px_rgba(168,85,247,0.16)]">
        <Icon color="white" size={22} aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
        {description}
      </p>
    </article>
  );
}
