// src/demo/bots.ts
// DEMO MODE ONLY. Computer players for "Play with Friends", so a single visitor can try
// the multiplayer game. They join new rooms and answer each question after a random delay.
import { onWrite, readDoc, writeDoc } from "./fake/store";

const BOTS = [
  { id: "demo-bot-1", name: "🤖 Robo Rina", accuracy: 0.75 },
  { id: "demo-bot-2", name: "🧪 Professor Pixel", accuracy: 0.6 },
  { id: "demo-bot-3", name: "🚀 Captain Quark", accuracy: 0.45 },
];

const ROOM_PATH = /^gameRooms\/([^/]+)$/;
const timers = new Map<string, ReturnType<typeof setTimeout>[]>();

function schedule(roomId: string, fn: () => void, ms: number) {
  const list = timers.get(roomId) ?? [];
  list.push(setTimeout(fn, ms));
  timers.set(roomId, list);
}

function clearRoom(roomId: string) {
  timers.get(roomId)?.forEach(clearTimeout);
  timers.delete(roomId);
}

function joinBots(roomId: string) {
  BOTS.forEach((bot, i) =>
    schedule(
      roomId,
      () => {
        const room = readDoc(`gameRooms/${roomId}`);
        if (!room || room.status !== "waiting") return;
        writeDoc(`gameRooms/${roomId}/players/${bot.id}`, {
          displayName: bot.name,
          score: 0,
          answers: {},
          joinedAt: { __ts: Date.now() },
        });
      },
      900 + i * 1100
    )
  );
}

function answerQuestion(roomId: string, questionIndex: number, startedAt: number) {
  const room = readDoc(`gameRooms/${roomId}`);
  const question = room?.quiz?.questions?.[questionIndex];
  if (!question) return;
  const durationMs = (room.questionDuration ?? 20) * 1000;

  BOTS.forEach((bot) => {
    const delay = 2000 + Math.random() * (durationMs - 6000);
    schedule(
      roomId,
      () => {
        const now = readDoc(`gameRooms/${roomId}`);
        // only answer if the game is still on this question
        if (!now || now.status !== "in_progress" || now.currentQuestionIndex !== questionIndex) return;
        const path = `gameRooms/${roomId}/players/${bot.id}`;
        const player = readDoc(path);
        if (!player || player.answers?.[questionIndex]) return;

        const correct = Math.random() < bot.accuracy;
        const wrongOptions = question.options.filter((o: string) => o !== question.answer);
        const answer = correct
          ? question.answer
          : wrongOptions[Math.floor(Math.random() * wrongOptions.length)] ?? question.answer;
        const timeTakenMs = Math.min(Date.now() - startedAt, durationMs);
        const points = correct ? Math.max(0, 1000 - Math.floor(timeTakenMs / 20)) : 0;

        writeDoc(path, {
          ...player,
          score: (player.score ?? 0) + points,
          answers: { ...(player.answers ?? {}), [questionIndex]: { answer, correct, timeTakenMs } },
        });
      },
      delay
    );
  });
}

onWrite((path, before, after) => {
  const match = path.match(ROOM_PATH);
  if (!match) return;
  const roomId = match[1];

  if (!after || after.status === "finished") {
    clearRoom(roomId);
    return;
  }
  // New room created: bots join the lobby
  if (!before && after.status === "waiting") joinBots(roomId);

  // A new question's timer just started: bots think, then answer
  const started = after.questionStartedAt?.__ts;
  if (after.status === "in_progress" && started && started !== before?.questionStartedAt?.__ts) {
    answerQuestion(roomId, after.currentQuestionIndex, started);
  }
});
