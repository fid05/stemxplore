// src/components/DemoBanner.tsx
// Small floating badge shown only in the GitHub Pages demo build.
import { IS_DEMO } from "@/lib/env";
import { FlaskConical, RotateCcw, X } from "lucide-react";
import { useState } from "react";

export default function DemoBanner() {
  const [open, setOpen] = useState(false);
  if (!IS_DEMO) return null;

  const reset = async () => {
    // Written with import.meta.env directly so the normal build drops this code entirely.
    if (import.meta.env.MODE === "demo") {
      const { resetDemo } = await import("@/demo/fake/store");
      resetDemo();
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-[9000] text-left" data-silent>
      {open ? (
        <div className="w-72 rounded-2xl bg-[#2d1b4e] text-white shadow-2xl p-4 animate-pop-in">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-amber-300" /> Demo mode
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="cursor-pointer p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-white/80">
            This is a live demo. Everything you do is saved only in your browser. Try a quiz, play a game against
            computer players, or log in as the teacher.
          </p>
          <p className="text-xs text-white/60 mt-2">
            Student: student@demo.stemxplore
            <br />
            Teacher: teacher@demo.stemxplore
            <br />
            Password: demo1234
          </p>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={reset}
              className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 py-2 text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset demo
            </button>
            <a
              href="https://github.com/fid05/stemxplore"
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-center rounded-lg bg-amber-400 text-[#2d1b4e] font-semibold hover:bg-amber-300 py-2 text-sm"
            >
              View code
            </a>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#2d1b4e] text-white shadow-xl px-4 py-2 text-sm font-semibold cursor-pointer hover:scale-105 transition-transform"
        >
          <FlaskConical className="w-4 h-4 text-amber-300" /> Demo mode
        </button>
      )}
    </div>
  );
}
