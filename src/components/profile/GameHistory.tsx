// src/components/profile/GameHistory.tsx
// Shows the player's past multiplayer games on the Profile page.
import { firestore } from "@/lib/firebase";
import { collection, getDocs, query, where, type Timestamp } from "firebase/firestore";
import { Gamepad2, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface GameHistoryDoc {
  id: string;
  quizTitle: string;
  won: boolean;
  score: number;
  playerCount: number;
  playedAt?: Timestamp;
}

const PAGE_SIZE = 5;

export default function GameHistory({ userId }: { userId: string }) {
  const [games, setGames] = useState<GameHistoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(
          query(collection(firestore, "gameHistory"), where("userId", "==", userId))
        );
        // Sorted here instead of with orderBy() so no extra Firestore index is needed.
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GameHistoryDoc, "id">) }))
          .sort((a, b) => (b.playedAt?.toMillis() ?? 0) - (a.playedAt?.toMillis() ?? 0));
        setGames(list);
      } catch (error) {
        console.error("Unable to fetch game history:", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const wins = games.filter((g) => g.won).length;
  const visible = showAll ? games : games.slice(0, PAGE_SIZE);

  const formatDate = (ts?: Timestamp) =>
    ts?.toDate
      ? ts.toDate().toLocaleDateString("en-MY", { day: "2-digit", month: "short", year: "numeric" })
      : "-";

  return (
    <div className="mt-8 flex flex-col">
      <div className="flex items-baseline justify-between mb-4 gap-2">
        <div className="text-left text-xl text-primary font-semibold">Game History</div>
        {games.length > 0 && (
          <div className="text-sm text-gray-600 shrink-0">
            {wins} win{wins === 1 ? "" : "s"} / {games.length} game{games.length === 1 ? "" : "s"}
          </div>
        )}
      </div>

      {loading ? (
        <div className="w-full bg-gray-100 rounded-2xl p-6 text-left text-gray-500 text-sm">Loading...</div>
      ) : games.length === 0 ? (
        <div className="w-full bg-gray-100 rounded-2xl p-6 text-left text-gray-500 text-sm">
          No games played yet.{" "}
          <Link to="/game/create" className="text-primary hover:underline">
            Play with friends
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((g) => (
            <div key={g.id} className="border rounded-2xl flex items-center gap-4 p-4 text-left">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                  g.won ? "bg-amber-100" : "bg-gray-100"
                }`}
              >
                {g.won ? (
                  <Trophy className="w-6 h-6 text-amber-600" />
                ) : (
                  <Gamepad2 className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-[#222222] break-words">
                  {g.won ? "🏆 Won" : "Played"} • {g.quizTitle}
                </div>
                <div className="text-sm text-gray-500">
                  vs {Math.max(g.playerCount - 1, 0)} player{g.playerCount - 1 === 1 ? "" : "s"} •{" "}
                  {formatDate(g.playedAt)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-semibold text-[#222222]">{g.score}</div>
                <div className="text-xs text-gray-500">pts</div>
              </div>
            </div>
          ))}
          {games.length > PAGE_SIZE && (
            <button
              type="button"
              className="text-sm text-primary hover:underline cursor-pointer self-center"
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Show less" : `Show all ${games.length} games`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
