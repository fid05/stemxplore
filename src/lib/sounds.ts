// src/lib/sounds.ts
// All sounds are generated with the Web Audio API — no audio files, nothing copyrighted.
// Every sound goes through one master volume so the mute button silences everything.

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;

// ---------------------------------------------------------------------------
// Mute setting (remembered in this browser)
// ---------------------------------------------------------------------------
const MUTE_KEY = "stemx-muted";
const MASTER_VOLUME = 0.9;

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

let muted = readMuted();
const muteListeners = new Set<(muted: boolean) => void>();

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    // storage blocked (private mode) — the setting just won't be remembered
  }
  if (masterGain) masterGain.gain.value = value ? 0 : MASTER_VOLUME;
  if (value) stopThinkingMusic();
  muteListeners.forEach((fn) => fn(value));
}

/** Subscribe to mute changes. Returns an unsubscribe function. */
export function onMuteChange(fn: (muted: boolean) => void) {
  muteListeners.add(fn);
  return () => {
    muteListeners.delete(fn);
  };
}

// ---------------------------------------------------------------------------
// Low-level helpers
// ---------------------------------------------------------------------------
function getAudio(): { ctx: AudioContext; out: GainNode } | null {
  if (muted) return null;
  try {
    if (!audioContext) {
      audioContext = new AudioContext();
      masterGain = audioContext.createGain();
      masterGain.gain.value = MASTER_VOLUME;
      masterGain.connect(audioContext.destination);
    }
    // Browsers start audio "suspended" until the user clicks something.
    if (audioContext.state === "suspended") audioContext.resume();
    return { ctx: audioContext, out: masterGain! };
  } catch {
    return null;
  }
}

interface ToneOptions {
  type?: OscillatorType;
  volume?: number;
  delayMs?: number;
  /** If set, the pitch slides from `frequency` to this value. */
  slideTo?: number;
}

function playTone(frequency: number, durationMs: number, opts: ToneOptions = {}) {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const { type = "sine", volume = 0.15, delayMs = 0, slideTo } = opts;

  const start = ctx.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, end);

  // Quick fade-in avoids clicks; exponential fade-out sounds soft and "bubbly".
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(out);
  osc.start(start);
  osc.stop(end + 0.02);
}

/** Short burst of filtered noise — used for whooshes. */
function playNoise(durationMs: number, fromHz: number, toHz: number, volume = 0.08, delayMs = 0) {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const length = Math.floor((ctx.sampleRate * durationMs) / 1000);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  const gain = ctx.createGain();

  const start = ctx.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;
  filter.frequency.setValueAtTime(fromHz, start);
  filter.frequency.exponentialRampToValueAtTime(toHz, end);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + (end - start) * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  src.start(start);
  src.stop(end + 0.02);
}

// ---------------------------------------------------------------------------
// Website sounds
// ---------------------------------------------------------------------------

/** Soft bubbly "pop" for buttons and links. */
export function playPop() {
  playTone(520, 90, { type: "sine", volume: 0.12, slideTo: 880 });
}

/** Light "tick" when choosing a quiz option. */
export function playSelect() {
  playTone(740, 70, { type: "triangle", volume: 0.1 });
  playTone(988, 90, { type: "triangle", volume: 0.08, delayMs: 50 });
}

/** Gentle whoosh when moving to another page. */
export function playWhoosh() {
  playNoise(260, 400, 2400, 0.05);
}

/** Twinkly sparkle — little magic-wand sound. */
export function playSparkle() {
  const notes = [1568, 2093, 2637, 3136];
  notes.forEach((f, i) => playTone(f, 160, { type: "sine", volume: 0.05, delayMs: i * 60 }));
}

/** Happy "you did it!" jingle (quiz passed). */
export function playSuccess() {
  const melody = [523.25, 659.25, 783.99, 1046.5]; // C E G C
  melody.forEach((f, i) =>
    playTone(f, i === melody.length - 1 ? 420 : 160, { type: "triangle", volume: 0.16, delayMs: i * 120 })
  );
  playSparkle();
}

/** Big celebration (certificate earned). */
export function playCelebrate() {
  const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
  melody.forEach((f, i) =>
    playTone(f, i === melody.length - 1 ? 600 : 140, { type: "square", volume: 0.07, delayMs: i * 110 })
  );
  melody.forEach((f, i) =>
    playTone(f / 2, i === melody.length - 1 ? 600 : 140, { type: "triangle", volume: 0.1, delayMs: i * 110 })
  );
  setTimeout(playSparkle, 700);
}

/** Friendly "try again" sound — soft and encouraging, not a harsh buzzer. */
export function playTryAgain() {
  playTone(392, 180, { type: "triangle", volume: 0.12 });
  playTone(330, 260, { type: "triangle", volume: 0.12, delayMs: 160 });
}

// ---------------------------------------------------------------------------
// Multiplayer game sounds
// ---------------------------------------------------------------------------

/** Short click when a player selects an answer */
export function playAnswerSound() {
  playTone(600, 120, { type: "square", volume: 0.1 });
}

const THINKING_PATTERN = [392, 440, 494, 440]; // G4, A4, B4, A4 - a simple tense loop
const NOTE_DURATION_MS = 220;
let thinkingIntervalId: ReturnType<typeof setInterval> | null = null;

/** Starts a looping background pattern while players are thinking. Call stopThinkingMusic() to stop it. */
export function startThinkingMusic() {
  stopThinkingMusic(); // avoid overlapping loops if called twice

  let step = 0;
  playTone(THINKING_PATTERN[0], NOTE_DURATION_MS, { type: "triangle", volume: 0.06 });
  step = 1;

  thinkingIntervalId = setInterval(() => {
    const note = THINKING_PATTERN[step % THINKING_PATTERN.length];
    playTone(note, NOTE_DURATION_MS, { type: "triangle", volume: 0.06 });
    step++;
  }, NOTE_DURATION_MS + 30);
}

/** Stops the looping thinking music */
export function stopThinkingMusic() {
  if (thinkingIntervalId) {
    clearInterval(thinkingIntervalId);
    thinkingIntervalId = null;
  }
}

/** Triumphant fanfare when the answer is revealed */
export function playRevealSound() {
  stopThinkingMusic();
  playTone(523.25, 180, { volume: 0.18 });
  playTone(659.25, 180, { volume: 0.18, delayMs: 150 });
  playTone(783.99, 180, { volume: 0.18, delayMs: 300 });
  playTone(1046.5, 350, { volume: 0.2, delayMs: 450 });
}
