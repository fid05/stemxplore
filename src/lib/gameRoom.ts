import { firestore } from "@/lib/firebase";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  updateDoc,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import type { Quiz } from "@/types/Question";

export const QUESTION_DURATION_SECONDS = 20;

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export interface GameRoomData {
  roomCode: string;
  hostId: string;
  hostName: string;
  moduleIds: string[];
  moduleTitles: string[];
  quiz: Quiz;
  status: "waiting" | "in_progress" | "finished";
  currentQuestionIndex: number;
  questionStartedAt: Timestamp | null;
  questionDuration: number;
  createdAt: unknown;
}

export interface PlayerAnswer {
  answer: string;
  correct: boolean;
  timeTakenMs: number;
}

export interface PlayerData {
  displayName: string;
  score: number;
  answers: { [questionIndex: number]: PlayerAnswer };
  joinedAt: unknown;
}

export async function createRoom(
  hostId: string,
  hostName: string,
  moduleIds: string[],
  moduleTitles: string[],
  quiz: Quiz
): Promise<{ roomId: string; roomCode: string }> {
  const roomCode = generateRoomCode();
  const roomRef = doc(collection(firestore, "gameRooms"));

  const roomData: GameRoomData = {
    roomCode,
    hostId,
    hostName,
    moduleIds,
    moduleTitles,
    quiz,
    status: "waiting",
    currentQuestionIndex: 0,
    questionStartedAt: null,
    questionDuration: QUESTION_DURATION_SECONDS,
    createdAt: serverTimestamp(),
  };

  await setDoc(roomRef, roomData);

  await setDoc(doc(firestore, "gameRooms", roomRef.id, "players", hostId), {
    displayName: hostName,
    score: 0,
    answers: {},
    joinedAt: serverTimestamp(),
  });

  return { roomId: roomRef.id, roomCode };
}

export async function findRoomByCode(roomCode: string): Promise<string | null> {
  const q = query(
    collection(firestore, "gameRooms"),
    where("roomCode", "==", roomCode.toUpperCase()),
    where("status", "==", "waiting")
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].id;
}

export async function joinRoom(
  roomId: string,
  userId: string,
  displayName: string
): Promise<void> {
  await setDoc(doc(firestore, "gameRooms", roomId, "players", userId), {
    displayName,
    score: 0,
    answers: {},
    joinedAt: serverTimestamp(),
  });
}

/**
 * Marks the room as in_progress and resets to question 0, but does NOT
 * start the countdown timer yet (questionStartedAt stays null).
 * This gives every player's client time to receive the status change,
 * navigate into GamePlay, and mount before the timer actually begins —
 * preventing late joiners/slower devices from missing Question 1 entirely.
 * The host calls `beginQuestionTimer` a few seconds later to kick off Q1.
 */
export async function startGame(roomId: string): Promise<void> {
  await updateDoc(doc(firestore, "gameRooms", roomId), {
    status: "in_progress",
    currentQuestionIndex: 0,
    questionStartedAt: null,
  });
}

/**
 * Actually starts (or restarts) the countdown for the CURRENT question by
 * writing the server timestamp. Called by the host after a short
 * "Get Ready" buffer once the game has moved to in_progress.
 */
export async function beginQuestionTimer(roomId: string): Promise<void> {
  await updateDoc(doc(firestore, "gameRooms", roomId), {
    questionStartedAt: serverTimestamp(),
  });
}

export async function advanceQuestion(
  roomId: string,
  nextIndex: number,
  totalQuestions: number
): Promise<void> {
  if (nextIndex >= totalQuestions) {
    await updateDoc(doc(firestore, "gameRooms", roomId), {
      status: "finished",
    });
  } else {
    await updateDoc(doc(firestore, "gameRooms", roomId), {
      currentQuestionIndex: nextIndex,
      questionStartedAt: serverTimestamp(),
    });
  }
}

export async function submitAnswer(
  roomId: string,
  userId: string,
  questionIndex: number,
  answer: string,
  correctAnswer: string,
  timeTakenMs: number
): Promise<void> {
  const playerRef = doc(firestore, "gameRooms", roomId, "players", userId);
  const playerSnap = await getDoc(playerRef);
  if (!playerSnap.exists()) return;

  const data = playerSnap.data() as PlayerData;
  const correct = answer === correctAnswer;

  const speedBonus = correct
    ? Math.max(0, 1000 - Math.floor(timeTakenMs / 20))
    : 0;

  const updatedAnswers = {
    ...data.answers,
    [questionIndex]: { answer, correct, timeTakenMs },
  };

  const updatedScore = data.score + speedBonus;

  await updateDoc(playerRef, {
    answers: updatedAnswers,
    score: updatedScore,
  });
}

export function subscribeToRoom(
  roomId: string,
  callback: (data: GameRoomData & { id: string }) => void
) {
  return onSnapshot(doc(firestore, "gameRooms", roomId), (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...(snap.data() as GameRoomData) });
    }
  });
}

export function subscribeToPlayers(
  roomId: string,
  callback: (players: (PlayerData & { id: string })[]) => void
) {
  return onSnapshot(
    collection(firestore, "gameRooms", roomId, "players"),
    (snap) => {
      const players = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as PlayerData),
      }));
      callback(players);
    }
  );
}