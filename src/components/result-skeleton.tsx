type ResultSkeletonProps = {
  variant: "ideas" | "text" | "cta" | "hashtags";
};

export function ResultSkeleton({
  variant,
}: Readonly<ResultSkeletonProps>) {
  return (
    <section className="rounded-[1.75rem] border border-white/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.03),rgba(168,85,247,0.04))] p-6 shadow-[0_20px_55px_rgba(0,0,0,0.3)]">
      <div className="skeleton h-3 w-24 rounded-full" />
      <div className="mt-4 skeleton h-8 w-56 rounded-full" />
      <div className="mt-3 skeleton h-3 w-72 rounded-full" />
      <div className="mt-6 grid gap-4">
        {variant === "ideas" &&
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`idea-skeleton-${index}`}
              className="rounded-[1.35rem] border border-white/6 bg-black/20 p-5"
            >
              <div className="skeleton h-3 w-20 rounded-full" />
              <div className="mt-4 skeleton h-6 w-52 rounded-full" />
              <div className="mt-4 skeleton h-3 w-full rounded-full" />
              <div className="mt-3 skeleton h-3 w-5/6 rounded-full" />
            </div>
          ))}

        {variant === "text" && (
          <>
            <div className="skeleton h-3 w-full rounded-full" />
            <div className="skeleton h-3 w-11/12 rounded-full" />
            <div className="skeleton h-3 w-10/12 rounded-full" />
            <div className="skeleton h-3 w-9/12 rounded-full" />
          </>
        )}

        {variant === "cta" && (
          <>
            <div className="skeleton h-4 w-full rounded-full" />
            <div className="skeleton h-4 w-8/12 rounded-full" />
          </>
        )}

        {variant === "hashtags" && (
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`tag-skeleton-${index}`}
                className="skeleton h-10 w-28 rounded-full"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
