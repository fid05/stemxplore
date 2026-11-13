import FunLoader from "@/components/FunLoader";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import {
  subscribeToRoom,
  subscribeToPlayers,
  submitAnswer,
  advanceQuestion,
  beginQuestionTimer,
  QUESTION_DURATION_SECONDS,
  type GameRoomData,
  type PlayerData,
} from "@/lib/gameRoom";
import {
  playAnswerSound,
  playRevealSound,
  startThinkingMusic,
  stopThinkingMusic,
} from "@/lib/sounds";
import { Check, Trophy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const REVEAL_DURATION_SECONDS = 3;
const GET_READY_BUFFER_SECONDS = 3;

export default function GamePlay() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState<(GameRoomData & { id: string }) | null>(null);
  const [players, setPlayers] = useState<(PlayerData & { id: string })[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION_SECONDS);
  const [revealed, setRevealed] = useState(false);
  const questionStartRef = useRef<number>(Date.now());
  const lastAdvancedIndex = useRef<number>(-1);
  const hasPlayedRevealSound = useRef<number>(-1);
  const hasTriggeredTimerStart = useRef<boolean>(false);

  const isHost = room && user && room.hostId === user.uid;

  useEffect(() => {
    if (!roomId) return;

    const unsubRoom = subscribeToRoom(roomId, (data) => {
      setRoom(data);
      if (data.status === "finished") {
        navigate(`/game/${roomId}/results`);
      }
    });

    const unsubPlayers = subscribeToPlayers(roomId, (data) => {
      setPlayers(data);
    });

    return () => {
      unsubRoom();
      unsubPlayers();
      stopThinkingMusic();
    };
  }, [roomId, navigate]);

  // Reset local state whenever the question changes, and start thinking music
  useEffect(() => {
    if (!room) return;
    setSelectedOption(null);
    setHasAnswered(false);
    setRevealed(false);
    questionStartRef.current = Date.now();

    // Only play thinking music once the timer has actually started
    if (room.questionStartedAt) {
      startThinkingMusic();
    }

    return () => {
      stopThinkingMusic();
    };
  }, [room?.currentQuestionIndex, room?.questionStartedAt]);

  // "Get Ready" buffer: the host waits a few seconds after the game moves
  // to in_progress (or a question changes) before actually starting the
  // countdown timer. This gives every player's client time to finish
  // navigating into this page and subscribing, so nobody misses a question.
  useEffect(() => {
    if (!room || !roomId || !isHost) return;
    if (room.status !== "in_progress") return;
    if (room.questionStartedAt) {
      hasTriggeredTimerStart.current = false;
      return;
    }
    if (hasTriggeredTimerStart.current) return;

    hasTriggeredTimerStart.current = true;
    const timeout = setTimeout(() => {
      beginQuestionTimer(roomId);
    }, GET_READY_BUFFER_SECONDS * 1000);

    return () => clearTimeout(timeout);
  }, [room?.status, room?.questionStartedAt, room?.currentQuestionIndex, isHost, roomId]);

  // Countdown timer, driven by the server-set questionStartedAt
  useEffect(() => {
    if (!room?.questionStartedAt) return;

    const interval = setInterval(() => {
      const startedMs = room.questionStartedAt!.toMillis();
      const elapsed = (Date.now() - startedMs) / 1000;
      const remaining = Math.max(0, room.questionDuration - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (hasPlayedRevealSound.current !== room.currentQuestionIndex) {
          hasPlayedRevealSound.current = room.currentQuestionIndex;
          playRevealSound();
        }
        setRevealed(true);

        // Host schedules the actual advance after a reveal pause,
        // only once per question (guarded by lastAdvancedIndex)
        if (
          isHost &&
          roomId &&
          lastAdvancedIndex.current !== room.currentQuestionIndex
        ) {
          lastAdvancedIndex.current = room.currentQuestionIndex;
          setTimeout(() => {
            advanceQuestion(
              roomId,
              room.currentQuestionIndex + 1,
              room.quiz.questions.length
            );
          }, REVEAL_DURATION_SECONDS * 1000);
        }
      }
    }, 250);

    return () => clearInterval(interval);
  }, [room?.questionStartedAt, room?.currentQuestionIndex, isHost, roomId]);

  if (!room || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow grid place-items-center">Loading...</div>
        <Footer />
      </div>
    );
  }

  // "Get Ready" screen — shown while everyone's client is still loading in,
  // before the host's buffer timeout fires and starts the real countdown.
  if (!room.questionStartedAt) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#2d1b4e] via-[#5c1a2e] to-[#7a1620]">
        <Header />
        <div className="flex-grow flex flex-col items-center justify-center gap-4 text-white px-4">
          <FunLoader light />
          <h2 className="text-2xl font-bold">Get Ready!</h2>
          <p className="text-white/70 text-center">
            Question {room.currentQuestionIndex + 1} of{" "}
            {room.quiz.questions.length} is about to start...
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  const currentQuestion = room.quiz.questions[room.currentQuestionIndex];
  const progressPercent = (timeLeft / room.questionDuration) * 100;

  const handleAnswer = async (option: string) => {
    if (hasAnswered || revealed || !roomId) return;
    playAnswerSound();
    setSelectedOption(option);
    setHasAnswered(true);

    const timeTakenMs = Date.now() - questionStartRef.current;
    await submitAnswer(
      roomId,
      user.uid,
      room.currentQuestionIndex,
      option,
      currentQuestion.answer,
      timeTakenMs
    );
  };

  const handleEndQuestionEarly = () => {
    if (!roomId || revealed) return;
    if (hasPlayedRevealSound.current !== room.currentQuestionIndex) {
      hasPlayedRevealSound.current = room.currentQuestionIndex;
      playRevealSound();
    }
    setRevealed(true);
    lastAdvancedIndex.current = room.currentQuestionIndex;
    setTimeout(() => {
      advanceQuestion(
        roomId,
        room.currentQuestionIndex + 1,
        room.quiz.questions.length
      );
    }, REVEAL_DURATION_SECONDS * 1000);
  };

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#2d1b4e] via-[#5c1a2e] to-[#7a1620]">
      <Header />
      <div className="flex-grow px-4 md:px-12 py-8 max-w-screen-lg mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main question area */}
        <div className="md:col-span-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-white/80">
              Question {room.currentQuestionIndex + 1} of{" "}
              {room.quiz.questions.length}
            </span>
            <span className="text-sm font-semibold text-yellow-300">
              {revealed ? "Time's up!" : `${Math.ceil(timeLeft)}s`}
            </span>
          </div>
          <Progress value={progressPercent} className="mb-6" />

          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-left">
                {currentQuestion.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const styles = [
                  { bg: "bg-red-500 hover:bg-red-600", shape: "▲" },
                  { bg: "bg-blue-500 hover:bg-blue-600", shape: "◆" },
                  { bg: "bg-yellow-500 hover:bg-yellow-600", shape: "●" },
                  { bg: "bg-green-500 hover:bg-green-600", shape: "■" },
                ];
                const style = styles[idx % styles.length];
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentQuestion.answer;

                let extraClasses = "";
                if (revealed) {
                  if (isCorrect) {
                    extraClasses = "ring-4 ring-white scale-[1.02]";
                  } else if (isSelected && !isCorrect) {
                    extraClasses = "opacity-40 ring-4 ring-red-900";
                  } else {
                    extraClasses = "opacity-40";
                  }
                } else if (isSelected) {
                  extraClasses = "ring-4 ring-white";
                }

                return (
                  <button
                    data-silent
                    key={idx}
                    disabled={hasAnswered || revealed}
                    onClick={() => handleAnswer(opt)}
                    className={`${style.bg} ${extraClasses} text-white font-semibold p-6 rounded-xl flex items-center gap-3 justify-start transition disabled:cursor-not-allowed cursor-pointer relative`}
                  >
                    <span className="text-xl">{style.shape}</span>
                    {opt}
                    {revealed && isCorrect && (
                      <Check className="w-6 h-6 ml-auto" />
                    )}
                    {revealed && isSelected && !isCorrect && (
                      <X className="w-6 h-6 ml-auto" />
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {revealed && (
            <p className="text-center text-white font-medium mt-4">
              Correct answer: <span className="text-green-300">{currentQuestion.answer}</span>
            </p>
          )}

          {!revealed && hasAnswered && (
            <p className="text-center text-white/70 text-sm mt-4">
              Answer locked in! Waiting for the timer or host...
            </p>
          )}

          {isHost && !revealed && (
            <Button
              variant="secondary"
              className="w-full mt-4 cursor-pointer"
              onClick={handleEndQuestionEarly}
            >
              End Question Now (Host)
            </Button>
          )}
        </div>

        {/* Live scoreboard */}
        <div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/20">
              <div className="flex items-center gap-2 text-white font-semibold text-lg">
                <Trophy className="w-5 h-5 text-yellow-300" />
                Live Scoreboard
              </div>
            </div>
            <div className="p-3 flex flex-col gap-2">
              {sortedPlayers.map((player, idx) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded-xl text-left ${
                    idx === 0
                      ? "bg-yellow-400/20 border border-yellow-300/50"
                      : "bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm text-white">
                    <span
                      className={`font-bold w-5 text-center ${
                        idx === 0 ? "text-yellow-300" : "text-white/50"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    {player.displayName}
                  </span>
                  <span
                    className={`font-bold ${
                      idx === 0 ? "text-yellow-300" : "text-white"
                    }`}
                  >
                    {player.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}