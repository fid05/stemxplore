// src/pages/Landing.tsx

import { asset } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import TypewriterComponent from "typewriter-effect";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { useReveal } from "@/hooks/useReveal";
import { playSparkle } from "@/lib/sounds";

// Emoji that float around the hero section
const FLOATERS = [
  { emoji: "🚀", left: "8%", top: "22%", size: "text-4xl sm:text-5xl", delay: "0s" },
  { emoji: "🔬", left: "82%", top: "18%", size: "text-3xl sm:text-5xl", delay: "1.2s" },
  { emoji: "⚛️", left: "70%", top: "48%", size: "text-3xl sm:text-4xl", delay: "2.4s" },
  { emoji: "🧪", left: "88%", top: "70%", size: "text-3xl sm:text-4xl", delay: "0.6s" },
  { emoji: "📐", left: "18%", top: "8%", size: "text-2xl sm:text-3xl", delay: "1.8s" },
  { emoji: "🪐", left: "50%", top: "12%", size: "text-3xl sm:text-4xl", delay: "3s" },
  { emoji: "💡", left: "60%", top: "80%", size: "text-2xl sm:text-3xl", delay: "2s" },
  { emoji: "🧬", left: "38%", top: "35%", size: "text-2xl sm:text-3xl", delay: "4s" },
];

const FEATURES = [
  {
    emoji: "📚",
    title: "Learn",
    text: "Watch videos and explore fun STEM modules at your own pace.",
    color: "from-sky-100 to-sky-200",
  },
  {
    emoji: "🧠",
    title: "Quiz",
    text: "Test what you know and collect a certificate every 5 modules!",
    color: "from-amber-100 to-amber-200",
  },
  {
    emoji: "🎮",
    title: "Play",
    text: "Challenge your friends to a live quiz battle. Fastest brain wins!",
    color: "from-pink-100 to-pink-200",
  },
];

const STEM_LETTERS = [
  { letter: "S", word: "Science", color: "bg-sky-500" },
  { letter: "T", word: "Technology", color: "bg-amber-500" },
  { letter: "E", word: "Engineering", color: "bg-emerald-500" },
  { letter: "M", word: "Mathematics", color: "bg-pink-500" },
];

export default function Landing() {
  useReveal();

  return (
    <div className="landing">
      {/* Hero section */}
      <div className="relative w-full h-dvh overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${asset("/assets/rose-petals.svg")}')` }}
        />
        <div className="absolute inset-0 bg-black/10" />

        {/* floating STEM emoji */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {FLOATERS.map((f) => (
            <span
              key={f.emoji}
              className={`absolute ${f.size} animate-drift opacity-80 drop-shadow-lg`}
              style={{ left: f.left, top: f.top, animationDelay: f.delay }}
            >
              {f.emoji}
            </span>
          ))}
        </div>

        <div className="relative z-10 flex flex-col justify-end text-white h-full px-4 sm:px-10 py-24 sm:py-36">
          <div className="absolute inset-0">
            <Header isLanding={true} />
          </div>

          <div className="text-left animate-pop-in">
            <h1 className="text-3xl font-bold md:text-6xl">
              Unlock Your Potential:
              <br />
              <div className="flex flex-wrap gap-x-2">
                Dive into{" "}
                <TypewriterComponent
                  options={{
                    strings: ["Science 🔬", "Technology 💻", "Engineering 🛠️", "Mathematics ➗"],
                    autoStart: true,
                    delay: 45,
                    deleteSpeed: 45,
                    loop: true,
                  }}
                />
              </div>
            </h1>

            <div className="mt-4 text-base sm:text-lg">
              Fun, interactive STEM experiences that spark curiosity and build confidence.
            </div>
          </div>

          <div className="flex py-4 mt-4 z-10 animate-pop-in [animation-delay:250ms]">
            <Button asChild className="text-lg px-8 py-6 cursor-pointer animate-bounce-soft hover:animate-none hover:scale-105 transition-transform">
              <Link to="/modules">Explore Now 🚀</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* STEM letters */}
      <div className="px-4 sm:px-10 py-12 bg-white">
        <h2 className="reveal text-2xl sm:text-4xl font-bold text-[#222222] text-center">
          What does <span className="text-primary">STEM</span> stand for?
        </h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {STEM_LETTERS.map((l, i) => (
            <button
              key={l.letter}
              type="button"
              data-silent
              onClick={playSparkle}
              className="reveal group flex flex-col items-center gap-2 cursor-pointer"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <span
                className={`${l.color} text-white text-4xl sm:text-5xl font-extrabold w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:-translate-y-2 group-hover:rotate-6 group-active:scale-90`}
              >
                {l.letter}
              </span>
              <span className="font-semibold text-[#222222]">{l.word}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="px-4 sm:px-10 py-12 bg-gradient-to-b from-white to-[#FFF5F4]">
        <h2 className="reveal text-2xl sm:text-4xl font-bold text-[#222222] text-center">
          Learn. Quiz. <span className="text-primary">Play!</span>
        </h2>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`reveal rounded-3xl bg-gradient-to-br ${f.color} p-6 text-left shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <div className="text-5xl animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                {f.emoji}
              </div>
              <div className="mt-3 text-xl font-bold text-[#222222]">{f.title}</div>
              <p className="mt-1 text-gray-700">{f.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Call to action */}
      <div className="px-4 sm:px-10 py-12 sm:py-18 bg-[#FFEBE9] flex flex-col-reverse md:flex-row items-center gap-8">
        <div className="flex-2 text-left reveal">
          <div className="text-3xl sm:text-5xl text-primary font-semibold">
            Ready to Learn Smarter?
          </div>

          <div className="text-[#222222] text-base sm:text-lg leading-8 sm:leading-10 mt-2">
            Sign in to watch videos, try quizzes, and grow your curiosity.
          </div>

          <Link to="/modules">
            <Button className="mt-8 sm:mt-16 text-lg p-6 cursor-pointer hover:scale-105 transition-transform">
              Start Learning ✨
            </Button>
          </Link>
        </div>

        <div className="flex-1 flex justify-center reveal">
          <img
            src={asset(asset("/assets/working_person.webp"))}
            alt="working person"
            className="w-56 h-56 sm:w-80 sm:h-80 object-contain animate-float"
            loading="lazy"
          />
        </div>
      </div>

      <Footer />
    </div>
  );
}
