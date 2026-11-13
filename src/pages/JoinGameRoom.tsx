import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { firestore } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { findRoomByCode, joinRoom } from "@/lib/gameRoom";
import { doc, getDoc } from "firebase/firestore";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function JoinGameRoom() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const trimmedCode = code.trim().toUpperCase();
    if (trimmedCode.length === 0) {
      toast.error("Enter a room code.");
      return;
    }

    setJoining(true);

    try {
      const roomId = await findRoomByCode(trimmedCode);

      if (!roomId) {
        toast.error("Room not found. Check the code and try again.");
        setJoining(false);
        return;
      }

      // Look up the real display name from Firestore
      const userDoc = await getDoc(doc(firestore, "users", user.uid));
      const displayName = userDoc.exists()
        ? userDoc.data().displayName
        : user.email || "Player";

      await joinRoom(roomId, user.uid, displayName || "Player");

      navigate(`/game/${roomId}/lobby`);
    } catch (error) {
      console.error("Failed to join room:", error);
      toast.error("Failed to join room. Please try again.");
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow flex items-center justify-center px-4 sm:px-8 py-8">
        <Card className="w-full max-w-md py-6">
          <CardHeader>
            <CardTitle className="text-left text-2xl text-shiraz-500 font-semibold">
              Join a Game
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="roomCode">Room Code</Label>
                <Input
                  id="roomCode"
                  type="text"
                  placeholder="e.g. A3F9K2"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-bold border-2 border-gray-500"
                  autoFocus
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full cursor-pointer mt-4"
                disabled={joining}
              >
                {joining ? "Joining..." : "Join Game"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}