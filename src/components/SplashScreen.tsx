// src/components/SplashScreen.tsx
// Animated loading screen shown when the website first opens:
// a rocket blasts off through twinkling stars while a progress bar fills up.
import { asset } from "@/lib/env";
import { useEffect, useMemo, useState } from "react";

const FUN_FACTS = [
  "An octopus has three hearts! 🐙",
  "Honey never goes bad — even after 3,000 years! 🍯",
  "Light from the Sun takes about 8 minutes to reach Earth. ☀️",
  "A day on Venus is longer than a year on Venus! 🪐",
  "Your bones are about 5 times stronger than steel of the same weight. 🦴",
  "Bananas are slightly radioactive! 🍌",
  "There are more stars in space than grains of sand on Earth. ✨",
  "Sharks existed before trees! 🦈",
];

export default function SplashScreen({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const fact = useMemo(() => FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)], []);
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 3 + 1,
        delay: Math.random() * 2,
      })),
    []
  );

  // Show for at least ~2.2s so the animation can play, but never block if reduced motion is on.
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setMinTimePassed(true), reduced ? 300 : 2200);
    return () => clearTimeout(t);
  }, []);

  // Start the fade-out once everything is ready...
  useEffect(() => {
    if (ready && minTimePassed) setLeaving(true);
  }, [ready, minTimePassed]);

  // ...then remove the splash after the fade (600ms matches the transition below).
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 600);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div
      className={`fixed inset-0 z-[10000] overflow-hidden bg-gradient-to-b from-[#2d1b4e] via-[#5c1a2e] to-[#9b1427] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="status"
      aria-label="Loading STEMXPLORE"
    >
      {/* twinkling stars */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}

      {/* floating planets */}
      <div className="absolute top-[12%] left-[10%] w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 animate-float opacity-90" />
      <div className="absolute bottom-[18%] right-[12%] w-20 h-20 rounded-full bg-gradient-to-br from-sky-300 to-indigo-500 animate-float [animation-delay:1s] opacity-90">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-6 rounded-[50%] border-4 border-sky-200/70 -rotate-12" />
      </div>

      {/* rocket */}
      <div className={`relative ${leaving ? "animate-blastoff" : "animate-hover-rocket"}`}>
        <svg width="96" height="150" viewBox="0 0 96 150" aria-hidden="true">
          {/* flame */}
          <g className="origin-top animate-flame">
            <path d="M34 112 Q48 150 62 112 Z" fill="#fbbf24" />
            <path d="M40 112 Q48 136 56 112 Z" fill="#fff7ed" />
          </g>
          {/* fins */}
          <path d="M22 84 L8 110 L28 104 Z" fill="#ef4444" />
          <path d="M74 84 L88 110 L68 104 Z" fill="#ef4444" />
          {/* body */}
          <path d="M48 4 C70 24 76 60 72 108 L24 108 C20 60 26 24 48 4 Z" fill="#f8fafc" />
          <path d="M48 4 C58 13 64 24 67 36 L29 36 C32 24 38 13 48 4 Z" fill="#ef4444" />
          {/* window */}
          <circle cx="48" cy="60" r="12" fill="#38bdf8" stroke="#1e293b" strokeWidth="4" />
          <circle cx="44" cy="56" r="3" fill="#e0f2fe" />
          <rect x="36" y="100" width="24" height="8" rx="2" fill="#94a3b8" />
        </svg>
      </div>

      <img src={asset(asset("/assets/logo_stemxplorer_white.png"))} alt="STEMXPLORE" className="w-48 sm:w-60 mt-6 animate-pop-in" />

      {/* progress bar */}
      <div className="mt-6 w-56 sm:w-72 h-3 rounded-full bg-white/20 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-sky-400 animate-fill-bar" />
      </div>

      <p className="mt-6 max-w-sm text-center text-white/90 text-sm sm:text-base animate-pop-in [animation-delay:400ms]">
        <span className="font-semibold text-amber-300">Did you know?</span> {fact}
      </p>
    </div>
  );
}
