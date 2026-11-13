import FunLoader from "@/components/FunLoader";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { firestore } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { createRoom } from "@/lib/gameRoom";
import type { Module } from "@/types/Module";
import type { Quiz } from "@/types/Question";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface ModuleWithQuiz extends Module {
  quiz?: Quiz;
}

export default function CreateGameRoom() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [modules, setModules] = useState<ModuleWithQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const fetchModules = async () => {
      const snapshot = await getDocs(collection(firestore, "modules"));
      const moduleArr: ModuleWithQuiz[] = [];
      snapshot.forEach((doc) => moduleArr.push(doc.data() as ModuleWithQuiz));
      setModules(moduleArr);
      setLoading(false);
    };
    fetchModules();
  }, []);

  const toggleModule = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleCreateRoom = async () => {
    if (!user) return;
    if (selectedIds.length === 0) {
      toast.error("Select at least one module to play.");
      return;
    }

    setCreating(true);

    try {
      const selectedModules = modules.filter((m) => selectedIds.includes(m.id));

      const combinedQuestions = selectedModules.flatMap(
        (m) => m.quiz?.questions || []
      );

      // Shuffle questions so they don't follow module order
      for (let i = combinedQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [combinedQuestions[i], combinedQuestions[j]] = [combinedQuestions[j], combinedQuestions[i]];
      }

      if (combinedQuestions.length === 0) {
        toast.error("None of the selected modules have quiz questions.");
        setCreating(false);
        return;
      }

      const combinedQuiz: Quiz = { questions: combinedQuestions };
      const moduleIds = selectedModules.map((m) => String(m.id));
      const moduleTitles = selectedModules.map((m) => m.title);

      const userDoc = await getDoc(doc(firestore, "users", user.uid));
      const hostName = userDoc.exists() ? userDoc.data().displayName : "Host";

      const { roomId, roomCode } = await createRoom(
        user.uid,
        hostName || "Host",
        moduleIds,
        moduleTitles,
        combinedQuiz
      );

      navigate(`/game/${roomId}/lobby`, { state: { roomCode, isHost: true } });
    } catch (error) {
      console.error("Failed to create room:", error);
      toast.error("Failed to create game room. Please try again.");
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow px-4 sm:px-8 md:px-12 py-8 max-w-screen-xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start mb-2">
          <div>
            <h1 className="text-3xl font-bold text-left text-[#222222] mb-2">
              Start a Live Quiz Game
            </h1>
            <p className="text-left text-gray-600">
              Pick one or more modules to combine into a quiz, then invite
              friends with a room code.
            </p>
          </div>
          <Button asChild variant="outline" className="cursor-pointer">
            <Link to="/game/join">Join a Game Instead</Link>
          </Button>
        </div>
        <div className="mb-6" />

        {loading ? (
          <div className="w-full grid place-items-center py-16">
            <FunLoader />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {modules.map((module) => (
                <Card
                  key={module.id}
                  className={`cursor-pointer transition ${
                    selectedIds.includes(module.id)
                      ? "border-shiraz-500 ring-2 ring-shiraz-200"
                      : ""
                  }`}
                  onClick={() => toggleModule(module.id)}
                >
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                    <Checkbox
                      checked={selectedIds.includes(module.id)}
                      onCheckedChange={() => toggleModule(module.id)}
                    />
                    <CardTitle className="text-left text-lg">
                      {module.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-500 text-left">
                      {module.quiz?.questions?.length || 0} questions
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="sticky bottom-4 bg-white border rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-lg">
              <span className="text-sm text-gray-600">
                {selectedIds.length === 0
                  ? "No modules selected"
                  : `${selectedIds.length} module${selectedIds.length > 1 ? "s" : ""} selected`}
              </span>
              <Button
                className="cursor-pointer"
                disabled={creating || selectedIds.length === 0}
                onClick={handleCreateRoom}
              >
                {creating ? "Creating..." : "Create Room"}
              </Button>
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}