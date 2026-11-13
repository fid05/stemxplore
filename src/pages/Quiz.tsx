import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { Quiz } from "@/types/Question";
import { firestore } from "@/lib/firebase";
import { collection, getDocs, query, where } from "@firebase/firestore";
import { playSelect, playWhoosh } from "@/lib/sounds";

export default function Quiz() {
  const { id, questionNumber } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const questionIndex = parseInt(questionNumber || "1") - 1;

  const [quiz, setQuiz] = useState<Quiz>();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;

    const fetchQuiz = async () => {
      const modulesCol = collection(firestore, "modules");
      const q = query(modulesCol, where("id", "==", parseInt(id)));

      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        setQuiz(doc.data().quiz as Quiz);
      });
    };

    fetchQuiz();
  }, []);

  const currentQuestion = quiz?.questions[questionIndex];
  const progressPercent = quiz ? (questionIndex / quiz.questions.length) * 100 : 0;

  const handleOptionClick = (option: string) => {
    const updated = [...selectedOptions];
    updated[questionIndex] = option;
    setSelectedOptions(updated);
    playSelect();
  };
  const goToQuestion = (index: number) => {
    playWhoosh();
    navigate(`/quiz/${id}/${index + 1}`, { state: { title: location.state?.title }});
  };
  const handleSubmit = () => {
    navigate(`/quiz/${id}/result`, { state: { selectedOptions, quiz, title: location.state?.title } });
  };

  if (!quiz || !currentQuestion) return;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow px-4 sm:px-8 md:px-12 py-6 sm:py-8 flex flex-col justify-center items-center">
        <div className="font-semibold text-2xl sm:text-3xl py-4 sm:py-8 text-center">{location.state?.title}</div>
        <Card key={questionIndex} className="w-full max-w-3xl animate-pop-in">
          <CardHeader>
            <Progress className="mb-4" value={progressPercent} max={100} />
            <CardTitle className="text-xl sm:text-2xl">
              Q{questionIndex + 1}: {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQuestion.options.map((opt, index) => (
              <Button
                key={index}
                data-silent
                variant={
                  selectedOptions[questionIndex] === opt ? "default" : "outline"
                }
                onClick={() => handleOptionClick(opt)}
                className={`w-full justify-start p-5 h-auto min-h-10 whitespace-normal text-left cursor-pointer transition-all hover:translate-x-1 ${selectedOptions[questionIndex] === opt ? "animate-wiggle" : ""}`}
              >
                {opt}
              </Button>
            ))}
          </CardContent>
          <CardFooter className="justify-between mt-4">
            <Button
              className="px-6 cursor-pointer"
              variant="secondary"
              data-silent
              disabled={questionIndex === 0}
              onClick={() => goToQuestion(questionIndex - 1)}
            >
              Previous
            </Button>

            {questionIndex === quiz.questions.length - 1 ? (
              <Button className="px-6 cursor-pointer" onClick={handleSubmit}>
                Submit Quiz
              </Button>
            ) : (
              <Button
                className="px-6 cursor-pointer"
                data-silent
                onClick={() => goToQuestion(questionIndex + 1)}
              >
                Next
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
