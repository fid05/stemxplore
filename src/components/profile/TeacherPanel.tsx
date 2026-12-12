// src/components/profile/TeacherPanel.tsx
// Teacher-only section on the Profile page: invite link, pending requests, and students' progress.
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getUserProgress } from "@/lib/certificates";
import {
  approveLink,
  getOrCreateInviteCode,
  rejectLink,
  subscribeToTeacherLinks,
  type TeacherLinkData,
} from "@/lib/teacherLinks";
import { Award, Check, Copy, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Link = TeacherLinkData & { id: string };
type StudentProgress = Awaited<ReturnType<typeof getUserProgress>>;

export default function TeacherPanel({ teacherId }: { teacherId: string }) {
  const [inviteCode, setInviteCode] = useState<string>("");
  const [links, setLinks] = useState<Link[]>([]);
  const [progressById, setProgressById] = useState<Record<string, StudentProgress>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    getOrCreateInviteCode(teacherId)
      .then(setInviteCode)
      .catch((err) => console.error("Unable to get invite code:", err));
    return subscribeToTeacherLinks(teacherId, setLinks);
  }, [teacherId]);

  const pending = links.filter((l) => l.status === "pending");
  const approved = links.filter((l) => l.status === "approved");

  // Load progress for each approved student (only ones we haven't loaded yet).
  useEffect(() => {
    approved.forEach((l) => {
      if (progressById[l.studentId]) return;
      getUserProgress(l.studentId)
        .then((p) => setProgressById((prev) => ({ ...prev, [l.studentId]: p })))
        .catch((err) => console.error("Unable to load student progress:", err));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links]);

  // BASE_URL keeps the link correct when the site lives in a sub-folder (GitHub Pages demo)
  const inviteUrl = inviteCode ? `${window.location.origin}${import.meta.env.BASE_URL}invite/${inviteCode}` : "";

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Invite link copied!");
    } catch {
      toast.error("Could not copy. Select the link and copy it manually.");
    }
  };

  const handle = async (id: string, action: "approve" | "reject") => {
    setBusyId(id);
    try {
      if (action === "approve") await approveLink(id);
      else await rejectLink(id);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      {/* Invite link */}
      <div className="mt-8 flex flex-col">
        <div className="text-left text-xl text-primary font-semibold mb-4">Invite Students</div>
        <div className="w-full bg-gray-100 rounded-2xl p-5 sm:p-6 text-left">
          <p className="text-sm text-gray-600 mb-3">
            Share this link with your students. When they open it while logged in, they're connected to you
            automatically.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              readOnly
              value={inviteUrl || "Generating..."}
              onFocus={(e) => e.target.select()}
              className="flex-1 min-w-0 rounded-md border bg-white px-3 py-2 text-sm"
            />
            <Button variant="outline" className="cursor-pointer" onClick={copyInvite} disabled={!inviteUrl}>
              <Copy className="w-4 h-4" /> Copy
            </Button>
          </div>
        </div>
      </div>

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="mt-8 flex flex-col">
          <div className="text-left text-xl text-primary font-semibold mb-4">
            Pending Requests ({pending.length})
          </div>
          <div className="flex flex-col gap-3">
            {pending.map((l) => (
              <div
                key={l.id}
                className="border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left"
              >
                <div className="font-medium text-[#222222] break-words">{l.studentName}</div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="cursor-pointer flex-1 sm:flex-none"
                    disabled={busyId === l.id}
                    onClick={() => handle(l.id, "approve")}
                  >
                    <Check className="w-4 h-4" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="cursor-pointer flex-1 sm:flex-none"
                    disabled={busyId === l.id}
                    onClick={() => handle(l.id, "reject")}
                  >
                    <X className="w-4 h-4" /> Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My students */}
      <div className="mt-8 flex flex-col">
        <div className="text-left text-xl text-primary font-semibold mb-4">My Students ({approved.length})</div>
        {approved.length === 0 ? (
          <div className="w-full bg-gray-100 rounded-2xl p-6 text-left text-gray-500 text-sm">
            No students linked yet. Share your invite link above.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {approved.map((l) => {
              const p = progressById[l.studentId];
              // Same rule as the student's Profile: exactly on a milestone (e.g. 5) shows a full bar
              const inCycle = !p ? 0 : p.completedCount > 0 && p.completedCount % p.threshold === 0 ? p.threshold : p.completedCount % p.threshold;
              return (
                <div key={l.id} className="border rounded-2xl p-4 text-left">
                  <div className="flex justify-between items-baseline gap-2 mb-2">
                    <span className="font-medium text-[#222222] break-words min-w-0">{l.studentName}</span>
                    {p && (
                      <span className="flex items-center gap-1 text-sm text-gray-600 shrink-0">
                        <Award className="w-4 h-4 text-shiraz-500" />
                        {p.certificateCount}
                      </span>
                    )}
                  </div>
                  {p ? (
                    <>
                      <Progress value={(inCycle / p.threshold) * 100} />
                      <div className="text-xs text-gray-500 mt-1">
                        {p.completedCount} module{p.completedCount === 1 ? "" : "s"} completed • {inCycle}/
                        {p.threshold} toward next certificate
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-gray-400">Loading progress...</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
