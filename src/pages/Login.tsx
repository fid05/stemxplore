// src/pages/Login.tsx
import { asset } from "@/lib/env";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MoveLeft } from "lucide-react";
import { useState } from "react";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { useRedirectIfLoggedIn } from "@/hooks/useRedirectIfLoggedIn";
import { getSafeRedirect } from "@/lib/redirect";
import { IS_DEMO } from "@/lib/env";

// Demo build only: one-click sign-in accounts (see src/demo/seed.ts)
const DEMO_ACCOUNTS = [
  { label: "Demo Student", email: "student@demo.stemxplore" },
  { label: "Demo Teacher", email: "teacher@demo.stemxplore" },
];

export default function Login() {
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const redirectTo = getSafeRedirect(redirectParam);
  useRedirectIfLoggedIn(redirectTo);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const { loading } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(redirectTo);
    } catch (err: any) {
      console.error(err.message);
      setError("Error: Invalid Credentials");
    }
  }

  const demoLogin = async (demoEmail: string) => {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, demoEmail, "demo1234");
      navigate(redirectTo);
    } catch {
      setError("Demo login failed. Try \"Reset demo\" in the Demo mode badge.");
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");
    if (!email) {
      setError("Type your email above first, then click \"Forgot Password?\".");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setInfo("If an account exists for this email, a reset link has been sent.");
    } catch (err: any) {
      console.error(err.message);
      setError("Could not send reset email. Check the email address.");
    }
  }

  if (loading) return null;

  return (
    <div className="min-w-full min-h-screen flex items-center justify-center bg-red-800 px-4">
      <Card className="w-full max-w-md py-6">
        <CardContent className="space-y-4">
          <div className="w-full flex justify-center">
  <img
    src={asset(asset("/assets/logo_stemxplorer_black.png"))}
    alt="STEMXPLORER Logo Black"
    className="w-56 object-contain"
  />
</div>

          <div className="text-md mb-7 font text-center">Login to your account</div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="email@example.com" className="text-box border-2 border-gray-500" onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Password
                <button type="button" onClick={handleForgotPassword} className="ml-auto font-normal cursor-pointer hover:underline">
                  Forgot Password?
                </button>
              </Label>
              <Input id="password" type="password" placeholder="••••••••" className="text-box border-2 border-gray-500" onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <Button className="w-full cursor-pointer btn-primary mt-8">Sign In</Button>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {info && <p className="text-green-700 text-sm">{info}</p>}
            {IS_DEMO && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-left">
                <div className="text-sm font-semibold text-amber-900 mb-2">✨ Try the demo in one click</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  {DEMO_ACCOUNTS.map((a) => (
                    <Button
                      key={a.email}
                      type="button"
                      variant="outline"
                      className="flex-1 cursor-pointer"
                      onClick={() => demoLogin(a.email)}
                    >
                      {a.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 justify-between items-center">
              <Link to={"/"} className="text-sm text-primary hover:underline flex gap-2 justify-center items-center">
                <MoveLeft strokeWidth={1} />
                Back to Home
              </Link>
              <Link to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"} className="text-sm text-primary">No account? Register here</Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
