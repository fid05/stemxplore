// src/components/SoundToggle.tsx
// Speaker button in the header that turns all website sounds on/off.
import { isMuted, onMuteChange, playPop, setMuted } from "@/lib/sounds";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

export default function SoundToggle({ className = "" }: { className?: string }) {
  const [muted, setMutedState] = useState(isMuted());

  useEffect(() => onMuteChange(setMutedState), []);

  const toggle = () => {
    const next = !muted;
    setMuted(next);
    if (!next) playPop(); // little "hello" so you know sound is back on
  };

  return (
    <button
      type="button"
      data-silent
      onClick={toggle}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      title={muted ? "Sound off" : "Sound on"}
      className={`header-item p-2 ${className}`}
    >
      {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 animate-wiggle-slow" />}
    </button>
  );
}
