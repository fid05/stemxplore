import FunLoader from "@/components/FunLoader";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { firestore } from "@/lib/firebase";
import {
  subscribeToRoom,
  subscribeToPlayers,
  type GameRoomData,
  type PlayerData,
} from "@/lib/gameRoom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Medal, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fireConfetti } from "@/lib/confetti";
import { playCelebrate, playSuccess } from "@/lib/sounds";

export default function GameResults() {
  const { roomId } = useParams();
  const { user } = useAuth();

  const [room, setRoom] = useState<(GameRoomData & { id: string }) | null>(null);
  const [players, setPlayers] = useState<(PlayerData & { id: string })[]>([]);
  const hasSavedHistory = useRef(false);

  useEffect(() => {
    if (!roomId) return;

    const unsubRoom = subscribeToRoom(roomId, (data) => setRoom(data));
    const unsubPlayers = subscribeToPlayers(roomId, (data) => setPlayers(data));

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [roomId]);

  const sortedPlayers = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // Tiebreak: whoever's average answer time is faster wins
    const avgTime = (p: PlayerData) => {
      const times = Object.values(p.answers).map((a) => a.timeTakenMs);
      return times.length ? times.reduce((s, t) => s + t, 0) / times.length : Infinity;
    };
    return avgTime(a) - avgTime(b);
  });

  // Save each player's result to their Game History once, when results load
  useEffect(() => {
    if (!room || players.length === 0 || hasSavedHistory.current || !user) return;
    if (room.status !== "finished") return;

    hasSavedHistory.current = true;

    const winnerId = sortedPlayers[0]?.id;
    const myPlayerData = players.find((p) => p.id === user.uid);
    if (!myPlayerData) return;

    const saveMyHistory = async () => {
      try {
        await addDoc(collection(firestore, "gameHistory"), {
          userId: user.uid,
          roomId,
          quizTitle: room.moduleTitles.join(" + "),
          won: user.uid === winnerId,
          score: myPlayerData.score,
          playerCount: players.length,
          playedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Failed to save game history:", error);
      }
    };

    saveMyHistory();
  }, [room, players, sortedPlayers, roomId, user]);

  // Party time once the final scores are in: big confetti for the winner, a little for everyone else.
  const hasCelebrated = useRef(false);
  useEffect(() => {
    if (hasCelebrated.current || !room || room.status !== "finished" || players.length === 0 || !user) return;
    hasCelebrated.current = true;
    const iWon = sortedPlayers[0]?.id === user.uid;
    if (iWon) {
      playCelebrate();
      fireConfetti(260);
    } else {
      playSuccess();
      fireConfetti(90);
    }
  }, [room, players, sortedPlayers, user]);

  if (!room || players.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow grid place-items-center">
          <FunLoader />
        </div>
        <Footer />
      </div>
    );
  }

  const winner = sortedPlayers[0];
  const isWinner = user && winner?.id === user.uid;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow px-4 sm:px-8 md:px-12 py-8 max-w-screen-md mx-auto w-full flex flex-col items-center">
        <Trophy className="w-16 h-16 text-yellow-500 mb-4 animate-bounce-soft" />
        <h1 className="text-3xl font-bold text-[#222222] mb-1 animate-pop-in">
          {isWinner ? "You Won! 🎉" : `${winner?.displayName} Wins!`}
        </h1>
        <p className="text-gray-600 mb-8">{room.moduleTitles.join(" + ")}</p>

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-left">Final Standings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {sortedPlayers.map((player, idx) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    idx === 0 ? "bg-yellow-50 border border-yellow-300" : "bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {idx === 0 ? (
                      <Medal className="w-5 h-5 text-yellow-500" />
                    ) : (
                      <span className="w-5 text-center font-semibold text-gray-400">
                        {idx + 1}
                      </span>
                    )}
                    <span className="font-medium text-[#222222]">
                      {player.displayName}
                    </span>
                  </div>
                  <span className="font-bold text-shiraz-500">{player.score}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8 w-full">
          <Button asChild variant="outline" className="flex-1 cursor-pointer">
            <Link to="/modules">Back to Modules</Link>
          </Button>
          <Button asChild className="flex-1 cursor-pointer">
            <Link to="/game/create">Play Again</Link>
          </Button>
        </div>
      </div>
      <Footer />
    </div>
  );
}