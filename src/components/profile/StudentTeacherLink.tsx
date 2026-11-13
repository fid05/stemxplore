// src/components/profile/StudentTeacherLink.tsx
// Student-only section on the Profile page: shows the linked teacher, or lets the student request one by email.
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { firestore } from "@/lib/firebase";
import {
  rejectLink,
  requestLinkByEmail,
  subscribeToStudentLink,
  type TeacherLinkData,
} from "@/lib/teacherLinks";
import { doc, getDoc } from "firebase/firestore";
import { Clock, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Link = TeacherLinkData & { id: string };

export default function StudentTeacherLink({
  studentId,
  studentName,
}: {
  studentId: string;
  studentName: string;
}) {
  const [link, setLink] = useState<Link | null | undefined>(undefined);
  const [teacherName, setTeacherName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => subscribeToStudentLink(studentId, setLink), [studentId]);

  const teacherId = link?.teacherId;
  useEffect(() => {
    if (!teacherId) return;
    getDoc(doc(firestore, "users", teacherId))
      .then((snap) => setTeacherName(snap.exists() ? snap.data().displayName : "Your teacher"))
      .catch(() => setTeacherName("Your teacher"));
  }, [teacherId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await requestLinkByEmail(studentId, studentName, email);
      if (result.success) {
        toast.success("Request sent! Your teacher needs to approve it.");
        setEmail("");
      } else {
        toast.error(result.reason || "Could not send request.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancel = async () => {
    if (!link) return;
    try {
      await rejectLink(link.id);
    } catch (err) {
      console.error(err);
      toast.error("Could not cancel the request.");
    }
  };

  if (link === undefined) return null; // still loading

  return (
    <div className="mt-8 flex flex-col">
      <div className="text-left text-xl text-primary font-semibold mb-4">My Teacher</div>
      <div className="w-full bg-gray-100 rounded-2xl p-5 sm:p-6 text-left">
        {link?.status === "approved" ? (
          <div className="flex items-center gap-3">
            <GraduationCap className="w-6 h-6 text-shiraz-500 shrink-0" />
            <span>
              Connected with <strong>{teacherName}</strong>. They can see your progress and certificates.
            </span>
          </div>
        ) : link?.status === "pending" ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-amber-600 shrink-0" />
              <span>
                Waiting for <strong>{teacherName}</strong> to approve your request.
              </span>
            </div>
            <Button variant="outline" size="sm" className="cursor-pointer" onClick={cancel}>
              Cancel request
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <p className="text-sm text-gray-600">
              Ask your teacher for their invite link, or enter their email to send a request.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                type="email"
                required
                placeholder="teacher@school.edu.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white flex-1"
              />
              <Button type="submit" className="cursor-pointer" disabled={submitting}>
                {submitting ? "Sending..." : "Send request"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
