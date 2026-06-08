import type { ReactNode } from "react";

type ResultCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
};

export function ResultCard({
  eyebrow,
  title,
  description,
  action,
  children,
}: Readonly<ResultCardProps>) {
  return (
    <section className="rounded-[1.75rem] border border-white/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(168,85,247,0.04))] p-6 shadow-[0_20px_55px_rgba(0,0,0,0.3)] transition-all duration-300 hover:border-[rgba(168,85,247,0.22)] hover:shadow-[0_28px_70px_rgba(0,0,0,0.34)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#D8B4FE]">
            {eyebrow}
          </p>
          <h3 className="mt-3 text-2xl font-semibold text-white">{title}</h3>
          <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
            {description}
          </p>
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
