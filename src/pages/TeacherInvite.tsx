import FunLoader from "@/components/FunLoader";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { firestore } from "@/lib/firebase";
import { autoLinkViaInviteCode } from "@/lib/teacherLinks";
import { doc, getDoc } from "firebase/firestore";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function TeacherInvite() {
  const { code } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<"linking" | "success" | "error">("linking");
  const [teacherName, setTeacherName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (authLoading || !user || !code) return;

    const link = async () => {
      try {
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        const studentName = userDoc.exists() ? userDoc.data().displayName : "Student";
        const studentEmail = userDoc.exists() ? userDoc.data().email : user.email || "";

        const result = await autoLinkViaInviteCode(code, user.uid, studentName, studentEmail);

        if (result.success) {
          setTeacherName(result.teacherName || "your teacher");
          setStatus("success");
        } else {
          setErrorMsg("Invalid invite link. Please check with your teacher.");
          setStatus("error");
        }
      } catch (error) {
        console.error("Failed to link:", error);
        setErrorMsg("Something went wrong. Please try again.");
        setStatus("error");
      }
    };

    link();
  }, [user, authLoading, code]);

  if (authLoading) {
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

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center px-4 sm:px-8 py-8">
          <Card className="w-full max-w-md py-6">
            <CardHeader>
              <CardTitle className="text-left">Log in to connect with your teacher</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-left text-gray-600 mb-4">
                Please log in or create an account first, then click this invite link again.
              </p>
              <Button asChild className="w-full cursor-pointer">
                <Link to={`/login?redirect=${encodeURIComponent(`/invite/${code}`)}`}>Go to Login</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow flex items-center justify-center px-4 sm:px-8 py-8">
        <Card className="w-full max-w-md py-6">
          <CardContent className="flex flex-col items-center text-center gap-4">
            {status === "linking" && (
              <>
                <FunLoader />
                <p className="text-gray-600">Connecting you with your teacher...</p>
              </>
            )}
            {status === "success" && (
              <>
                <CheckCircle2 className="w-12 h-12 text-green-600" />
                <h2 className="text-xl font-semibold text-[#222222]">
                  You're now connected with {teacherName}!
                </h2>
                <p className="text-gray-600 text-sm">
                  They'll be able to see your module progress and certificates.
                </p>
                <Button asChild className="w-full cursor-pointer mt-2">
                  <Link to="/profile">Go to Profile</Link>
                </Button>
              </>
            )}
            {status === "error" && (
              <>
                <XCircle className="w-12 h-12 text-red-600" />
                <p className="text-gray-600">{errorMsg}</p>
                <Button asChild variant="outline" className="w-full cursor-pointer mt-2">
                  <Link to="/profile">Go to Profile</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}