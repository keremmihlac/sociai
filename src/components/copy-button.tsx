"use client";

type CopyButtonProps = {
  label: string;
  onClick: () => void | Promise<void>;
};

export function CopyButton({ label, onClick }: Readonly<CopyButtonProps>) {
  return (
    <button
      type="button"
      aria-label={`${label} kopyala`}
      onClick={onClick}
      className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-3 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#E9D5FF] transition-all duration-300 hover:border-[rgba(168,85,247,0.55)] hover:bg-[rgba(168,85,247,0.12)] hover:text-white"
    >
      Kopyala
    </button>
  );
}
