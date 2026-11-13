import FunLoader from "@/components/FunLoader";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import {
  subscribeToRoom,
  subscribeToPlayers,
  startGame,
  type GameRoomData,
  type PlayerData,
} from "@/lib/gameRoom";
import { Copy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function GameLobby() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState<(GameRoomData & { id: string }) | null>(null);
  const [players, setPlayers] = useState<(PlayerData & { id: string })[]>([]);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!roomId) return;

    const unsubRoom = subscribeToRoom(roomId, (data) => {
      setRoom(data);
      if (data.status === "in_progress") {
        navigate(`/game/${roomId}/play`);
      }
    });

    const unsubPlayers = subscribeToPlayers(roomId, (data) => {
      setPlayers(data);
    });

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [roomId, navigate]);

  const isHost = room && user && room.hostId === user.uid;

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard.writeText(room.roomCode);
    toast.success("Room code copied!");
  };

  const handleStartGame = async () => {
    if (!roomId) return;
    setStarting(true);
    try {
      await startGame(roomId);
    } catch (error) {
      console.error("Failed to start game:", error);
      toast.error("Failed to start game. Please try again.");
      setStarting(false);
    }
  };

  if (!room) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow px-8 md:px-12 py-8 max-w-screen-md mx-auto w-full flex flex-col items-center">
        <h1 className="text-2xl font-bold text-[#222222] mb-2">
          {room.moduleTitles.join(" + ")}
        </h1>
        <p className="text-gray-600 mb-8">Waiting for players to join...</p>

        <Card className="w-full mb-8">
          <CardContent className="py-8 flex flex-col items-center gap-4">
            <span className="text-sm text-gray-500">Room Code</span>
            <div className="flex items-center gap-3">
              <span className="text-4xl sm:text-5xl font-bold tracking-widest text-shiraz-500 break-all">
                {room.roomCode}
              </span>
              <Button variant="outline" size="icon" onClick={handleCopyCode} className="cursor-pointer">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-sm text-gray-500">
              Share this code with your friends to join
            </p>
          </CardContent>
        </Card>

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-left flex items-center gap-2">
              <Users className="w-5 h-5" />
              Players ({players.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-left"
                >
                  <span className="font-medium text-[#222222]">
                    {player.displayName}
                  </span>
                  {player.id === room.hostId && (
                    <span className="text-xs text-shiraz-500 font-medium">
                      HOST
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {isHost && (
          <Button
            className="w-full mt-8 p-6 text-lg cursor-pointer"
            disabled={starting || players.length < 1}
            onClick={handleStartGame}
          >
            {starting ? "Starting..." : "Start Game"}
          </Button>
        )}

        {!isHost && (
          <p className="mt-8 text-gray-500 text-sm">
            Waiting for the host to start the game...
          </p>
        )}
      </div>
      <Footer />
    </div>
  );
}