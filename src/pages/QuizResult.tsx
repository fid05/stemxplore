import { Link, useLocation, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import type { Quiz } from "@/types/Question";
import { useEffect, useRef } from "react";
import { fireConfetti } from "@/lib/confetti";
import { playCelebrate, playSuccess, playTryAgain } from "@/lib/sounds";
import { firestore } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { recordModuleCompletionAndCheckCertificate } from "@/lib/certificates";

const PASS_THRESHOLD = 0.7;

export default function QuizResult() {
  const { user } = useAuth();

  const { id } = useParams();
  const location = useLocation();
  const selectedOptions: string[] = location.state?.selectedOptions || [];
  const quiz: Quiz = location.state?.quiz;
  const questions = quiz.questions;

  const score = selectedOptions.reduce((acc, selected, idx) => {
    return selected === questions[idx].answer ? acc + 1 : acc;
  }, 0);
  const percent = Math.round((score / questions.length) * 100);
  const passedQuiz = score / questions.length >= PASS_THRESHOLD;

  // Celebrate (or cheer up) once when the result page opens.
  const celebrated = useRef(false);
  useEffect(() => {
    if (celebrated.current) return;
    celebrated.current = true;
    const t = setTimeout(() => {
      if (passedQuiz) {
        playSuccess();
        fireConfetti(percent === 100 ? 220 : 140);
      } else {
        playTryAgain();
      }
    }, 350);
    return () => clearTimeout(t);
  }, [passedQuiz, percent]);

  useEffect(() => {
    const saveResult = async () => {
      if (!user) return;
      const userId = user.uid;
      const moduleId = id;

      try {
        await addDoc(collection(firestore, "quizResults"), {
          userId,
          moduleId,
          score,
          answers: selectedOptions,
          submittedAt: serverTimestamp(),
        });

        toast.success("Quiz Completed!", {
          description: `You scored ${score}/${questions.length} (${((score / questions.length) * 100).toFixed()}%)`,
        });

        const passed = score / questions.length >= PASS_THRESHOLD;
        if (passed && moduleId) {
          const result = await recordModuleCompletionAndCheckCertificate(userId, moduleId);
          if (result?.awarded) {
            setTimeout(() => {
              playCelebrate();
              fireConfetti(260);
            }, 1200);
            toast.success("🎉 Certificate Earned!", {
              description: `You've completed ${result.completedCount} modules and earned a certificate!`,
              duration: 6000,
            });
          }
        }
      } catch (error: any) {
        console.error("Error saving quiz result:", error);
        toast.error("Failed to save quiz result. Please try again.");
      }
    };

    if (quiz) {
      saveResult();
    }
  }, [user, score, selectedOptions]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="px-4 py-6 sm:py-10 max-w-3xl mx-auto flex-grow w-full">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-[#222222]">
              <div className="text-center mb-4 animate-pop-in">
                <div className="text-6xl sm:text-7xl animate-bounce-soft" aria-hidden="true">
                  {percent === 100 ? "🏆" : passedQuiz ? "🎉" : "💪"}
                </div>
                <div className="mt-2 text-2xl sm:text-3xl font-bold text-primary">
                  {percent === 100 ? "Perfect score!" : passedQuiz ? "Awesome job!" : "Nice try!"}
                </div>
                <div className="mt-1 text-sm font-normal text-gray-600">
                  {passedQuiz
                    ? "You passed this module. Keep the streak going!"
                    : `You need ${Math.round(PASS_THRESHOLD * 100)}% to pass. Review the module and give it another go!`}
                </div>
              </div>
              <div className="font-normal">
                {`Result: ${score}/${questions.length}`}
              </div>
              <div className="text-4xl sm:text-5xl mt-2">
                {((score / questions.length) * 100).toFixed()}%
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {questions.map((question, idx) => {
              const isCorrect = selectedOptions[idx] === question.answer;
              return (
                <div key={idx} className="border p-4 rounded-xl stagger-in" style={{ "--i": idx + 3 } as React.CSSProperties}>
                  <div className="font-medium">
                    Q{idx + 1}: {question.question}
                  </div>
                  <div>
                    Your answer:{" "}
                    <span
                      className={isCorrect ? "text-green-600" : "text-red-600"}
                    >
                      {selectedOptions[idx] || "No answer"}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="text-sm text-gray-500">
                      Correct: {question.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-3">
            {!passedQuiz && (
              <Button asChild variant="outline" className="w-full sm:flex-1 p-5 text-base">
                <Link to={`/quiz/${id}/1`} state={{ title: location.state?.title }}>
                  Try again 🔁
                </Link>
              </Button>
            )}
            <Button asChild className="w-full sm:flex-1 p-5 text-base">
              <Link to={"/modules"}>Back to Modules</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
      <Footer />
    </div>
  );
}