// src/components/FunLoader.tsx
// Playful loading animation: planets orbiting a little sun. Replaces the plain spinner.

export default function FunLoader({
  label = "Loading",
  light = false,
  size = 72,
}: {
  label?: string;
  light?: boolean; // white text for dark backgrounds
  size?: number;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-6" role="status" aria-live="polite">
      <div className="relative" style={{ width: size, height: size }}>
        {/* sun */}
        <div className="absolute inset-0 m-auto w-1/3 h-1/3 rounded-full bg-amber-400 shadow-[0_0_18px_4px_rgba(251,191,36,0.6)] animate-pulse" />
        {/* orbits */}
        <div className="absolute inset-0 animate-spin [animation-duration:1.4s]">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 w-3 h-3 rounded-full bg-sky-500" />
        </div>
        <div className="absolute inset-[18%] animate-spin [animation-duration:0.9s] [animation-direction:reverse]">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-pink-500" />
        </div>
        <div className="absolute inset-0 rounded-full border border-dashed border-gray-300/70" />
      </div>
      <div className={`text-sm font-semibold ${light ? "text-white" : "text-gray-600"}`}>
        {label}
        <span className="inline-flex ml-0.5">
          <span className="animate-bounce [animation-delay:0ms]">.</span>
          <span className="animate-bounce [animation-delay:150ms]">.</span>
          <span className="animate-bounce [animation-delay:300ms]">.</span>
        </span>
      </div>
    </div>
  );
}
