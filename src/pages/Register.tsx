import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, firestore } from "@/lib/firebase";
import { doc, serverTimestamp, setDoc } from "@firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getSafeRedirect } from "@/lib/redirect";

export default function Register() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [school, setSchool] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student"); // NEW
  const [error, setError] = useState<string | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const redirectTo = getSafeRedirect(redirectParam);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(firestore, "users", user.uid), {
          displayName: displayName,
          email: email.trim().toLowerCase(),
          birthdate: birthdate,
          school: school,
          role: role, // CHANGED: was hardcoded "student"
          createdAt: serverTimestamp(),
      });

      setShowSuccessDialog(true);
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Try logging in instead.");
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <div className="min-w-full min-h-screen flex items-center justify-center bg-red-800 px-4 py-8">
      <Card className="w-full max-w-md py-6">
        <CardContent className="space-y-4">
          <div className="text-left text-2xl text-shiraz-500 font-semibold">
            Register your account
          </div>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Name</Label>
              <Input
                id="displayName"
                type="text"
                className="text-box border-2 border-gray-500"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                className="text-box border-2 border-gray-500"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                className="text-box border-2 border-gray-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthdate">Birthdate</Label>
              <Input
                id="birthdate"
                type="date"
                className="text-box border-2 border-gray-500"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school">School</Label>
              <Input
                id="school"
                type="text"
                className="text-box border-2 border-gray-500"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                required
              />
            </div>

            {/* NEW: Role selector */}
            <div className="space-y-2">
              <Label>I am a...</Label>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={role === "student" ? "default" : "outline"}
                  className="flex-1 cursor-pointer"
                  onClick={() => setRole("student")}
                >
                  Student
                </Button>
                <Button
                  type="button"
                  variant={role === "teacher" ? "default" : "outline"}
                  className="flex-1 cursor-pointer"
                  onClick={() => setRole("teacher")}
                >
                  Teacher
                </Button>
              </div>
            </div>

            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            <Button className="w-full cursor-pointer mt-8">Register</Button>
            <div className="text-center">
              <Link
                to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}
                className="text-sm text-primary hover:underline"
              >
                Already have an account? Log in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center"><CircleCheck className="mr-2 text-green-600" /> Account succesfully created!</DialogTitle>
            <DialogDescription>
              You're now logged in.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => navigate(redirectTo)} className="w-full mt-6 cursor-pointer">Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}