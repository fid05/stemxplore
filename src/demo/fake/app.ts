// src/demo/fake/app.ts
// DEMO MODE ONLY. Stand-in for "firebase/app". Also starts the computer players for the quiz game.
import "../bots";

export function initializeApp(config: unknown) {
  return { name: "[demo]", options: config };
}
