type ToastProps = {
  message: string | null;
};

export function Toast({ message }: Readonly<ToastProps>) {
  if (!message) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed right-5 top-24 z-50 animate-[fadeIn_250ms_ease-out] rounded-2xl border border-[rgba(168,85,247,0.28)] bg-[rgba(24,24,27,0.88)] px-4 py-3 text-sm text-white shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl"
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
