import { asset } from "@/lib/env";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import EditProfileModal from "@/components/EditProfileModal";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import UploadProfilePhotoModal from "@/components/UploadProfilePhotoModal";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Award, Download, EditIcon, SquareAsterisk } from "lucide-react";
import { firestore } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import type { UserProfile } from "@/types/UserProfile";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { getUserProgress } from "@/lib/certificates";
import { downloadCertificateAsPDF } from "@/lib/downloadCertificate";
import GameHistory from "@/components/profile/GameHistory";
import TeacherPanel from "@/components/profile/TeacherPanel";
import StudentTeacherLink from "@/components/profile/StudentTeacherLink";

interface CertificateDoc {
  id: string;
  modulesCompleted: number;
  threshold: number;
  issuedAt: any;
}

export default function Profile() {
  const cached = sessionStorage.getItem("userProfile");
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<UserProfile>();
  const [refresh, setRefresh] = useState(false);
  const [open, setOpen] = useState(false);
  const [openPassModal, setOpenPassModal] = useState(false);
  const [openUploadPhotoModal, setOpenUploadPhotoModal] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);

  const [progress, setProgress] = useState<{
    completedCount: number;
    threshold: number;
    certificateCount: number;
  }>();
  const [certificates, setCertificates] = useState<CertificateDoc[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchUser = async () => {
    if (!user?.uid) {
      return;
    }
    const uid = user?.uid;

    try {
      const docRef = doc(firestore, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const prf: UserProfile = {
          email: data.email,
          displayName: data.displayName,
          role: data.role ?? "",
          birthdate: data.birthdate ?? "",
          school: data.school ?? "-",
          photoUrl: data.photoUrl ?? ""
        };

        setProfile(prf);
        setRefresh(false);
        sessionStorage.setItem("userProfile", JSON.stringify(prf));
      }
    } catch (error) {
      console.error(`Unable to fetch user profile: ${error}`);
    }
  };

  const fetchProgressAndCertificates = async () => {
    if (!user?.uid) return;

    try {
      const prog = await getUserProgress(user.uid);
      setProgress(prog);

      const certsQuery = query(
        collection(firestore, "certificates"),
        where("userId", "==", user.uid),
        orderBy("issuedAt", "desc")
      );
      const certsSnap = await getDocs(certsQuery);
      const certs: CertificateDoc[] = certsSnap.docs.map((d) => ({
        id: d.id,
        modulesCompleted: d.data().modulesCompleted,
        threshold: d.data().threshold,
        issuedAt: d.data().issuedAt,
      }));
      setCertificates(certs);
    } catch (error) {
      console.error("Unable to fetch progress/certificates:", error);
    }
  };

  const formatDate = (input: string | undefined) => {
    if (!input) return "-";

    const date = new Date(input);
    return date.toLocaleDateString("ms-MY", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatCertDate = (timestamp: any) => {
    if (!timestamp?.toDate) return "-";
    return timestamp.toDate().toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const handleDownload = async (cert: CertificateDoc) => {
  if (!profile) return;
  setDownloadingId(cert.id);
  try {
    await downloadCertificateAsPDF({
      displayName: profile.displayName,
      school: profile.school || "-",
      role: profile.role || "student",
      // seriesName defaults to "STEMXPLORE LEARNING SERIES" —
      // pass a different value here later if you run future series.
    });
  } catch (error) {
      console.error("Failed to generate certificate:", error);
    } finally {
      setDownloadingId(null);
    }
  };

  useEffect(() => {
    let cachedProfile: UserProfile | null = null;
    try {
      cachedProfile = cached ? JSON.parse(cached) : null;
    } catch {
      sessionStorage.removeItem("userProfile");
    }
    // Only use the cache if it belongs to the account that is logged in now.
    if (cachedProfile && !refresh && cachedProfile.email === user?.email) {
      setProfile(cachedProfile);
    } else {
      fetchUser();
    }
  }, [user?.uid, refresh]);

  useEffect(() => {
    if (user?.uid) {
      fetchProgressAndCertificates();
    }
  }, [user?.uid]);

  if (loading) return;

  // Modules completed toward the NEXT certificate (a new certificate is issued every `threshold` modules).
  // When the user is exactly on a milestone (e.g. 5/5) the bar shows full until they complete another one.
  const progressInCycle = progress
    ? progress.completedCount > 0 && progress.completedCount % progress.threshold === 0
      ? progress.threshold
      : progress.completedCount % progress.threshold
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow px-4 sm:px-8 md:px-12 py-6 sm:py-8 w-full max-w-3xl mx-auto">

        {/* ── Avatar + Name + Buttons ─────────────────────────────────── */}
        <div className="flex mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-start py-2 w-full gap-4 sm:gap-0 text-center sm:text-left">
            {!photoLoaded && (
              <Skeleton className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 rounded-full" />
            )}
            <Avatar className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 sm:mr-6 hover:shadow-xl group relative">
              <AvatarImage
                src={profile?.photoUrl || asset("/user-avatar.webp")}
                className="object-cover"
                onLoad={() => setPhotoLoaded(true)}
              />
              <Dialog open={openUploadPhotoModal} onOpenChange={setOpenUploadPhotoModal}>
                <DialogTrigger>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer flex justify-center items-center">
                    <div className="text-xs text-white hover:underline">
                      <div>Upload photo</div>
                    </div>
                  </div>
                </DialogTrigger>
                {openUploadPhotoModal && (
                  <UploadProfilePhotoModal
                    currentPhoto={profile?.photoUrl}
                    onPhotoUpdated={() => {
                      setRefresh(true);
                    }}
                    onSaveChanges={() => setOpenUploadPhotoModal(false)}
                  />
                )}
              </Dialog>
            </Avatar>
            <div className="text-[#222222] flex flex-col items-center sm:items-start min-w-0">
              <div className="font-bold text-xl sm:text-2xl break-words">
                {profile?.displayName}
              </div>
              <div className="text-sm sm:text-base break-all">{profile?.email}</div>
              <div className="mt-3 sm:mt-auto flex flex-wrap justify-center sm:justify-start gap-2">
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="cursor-pointer w-fit text-sm">
                      <EditIcon className="w-4 h-4" />
                      Edit Profile
                    </Button>
                  </DialogTrigger>
                  {open && (
                    <EditProfileModal
                      currentDisplayName={profile?.displayName ?? ""}
                      currentSchool={profile?.school ?? ""}
                      onProfileUpdated={() => {
                        setRefresh(true);
                      }}
                      onSaveChanges={() => setOpen(false)}
                    />
                  )}
                </Dialog>
                <Dialog open={openPassModal} onOpenChange={setOpenPassModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="cursor-pointer w-fit text-sm">
                      <SquareAsterisk className="w-4 h-4" />
                      Change Password
                    </Button>
                  </DialogTrigger>
                  {openPassModal && (
                    <ChangePasswordModal
                      user={user}
                      onSaveChanges={() => setOpenPassModal(false)}
                    />
                  )}
                </Dialog>
              </div>
            </div>
          </div>
        </div>

        {/* ── Role / Birthdate / School ───────────────────────────────── */}
        <div className="mt-4 text-gray-700">
          <div className="w-full bg-gray-100 rounded-2xl p-5 sm:p-6 flex flex-col text-left">
            <div className="flex flex-col">
              <span className="font-semibold">Role</span>
              <span className="capitalize">{profile?.role || "-"}</span>
            </div>
            <div className="mt-5 flex flex-col">
              <span className="font-semibold">Birthdate</span>
              {formatDate(profile?.birthdate) || "-"}
            </div>
            <div className="mt-5 flex flex-col">
              <span className="font-semibold">School</span>
              {profile?.school}
            </div>
          </div>
        </div>

        {/* ── Your Progress ───────────────────────────────────────────── */}
        {progress && (
          <div className="mt-8 flex flex-col">
            <div className="text-left text-xl text-primary font-semibold mb-4">
              Your Progress
            </div>
            <div className="w-full bg-gray-100 rounded-2xl p-5 sm:p-6 flex flex-col text-left gap-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-[#222222]">
                    Next Certificate
                  </span>
                  <span className="text-gray-600">
                    {progressInCycle}/{progress.threshold}
                  </span>
                </div>
                <Progress value={(progressInCycle / progress.threshold) * 100} />
                <div className="text-xs text-gray-500 mt-2">
                  {progress.completedCount} module{progress.completedCount === 1 ? "" : "s"} completed in total
                  {progressInCycle < progress.threshold &&
                    ` • ${progress.threshold - progressInCycle} more to your next certificate`}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Award className="w-5 h-5 text-shiraz-500 shrink-0" />
                <span>
                  <strong>{progress.certificateCount}</strong> certificate
                  {progress.certificateCount === 1 ? "" : "s"} earned
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── My Certificates ─────────────────────────────────────────── */}
        <div className="mt-8 flex flex-col">
          <div className="text-left text-xl text-primary font-semibold mb-4">
            My Certificates
          </div>
          {certificates.length === 0 ? (
            <div className="w-full bg-gray-100 rounded-2xl p-6 text-left text-gray-500 text-sm">
              No certificates earned yet. Keep completing modules!
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="border rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4"
                >
                  <div className="flex items-center gap-4 text-left min-w-0">
                    <div className="bg-shiraz-50 w-14 h-14 rounded-lg flex items-center justify-center shrink-0">
                      <Award className="w-7 h-7 text-shiraz-500" />
                    </div>
                    <div className="text-[#222222] min-w-0">
                      <div className="font-medium break-words">
                        {cert.modulesCompleted} Modules Completed
                      </div>
                      <div className="font-light text-sm text-gray-500">
                        Issued {formatCertDate(cert.issuedAt)}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    className="cursor-pointer w-full sm:w-fit shrink-0"
                    disabled={downloadingId === cert.id}
                    onClick={() => handleDownload(cert)}
                  >
                    <Download className="w-4 h-4" />
                    {downloadingId === cert.id ? "Generating..." : "Download"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Teacher / Student linking ───────────────────────────────── */}
        {user && profile?.role === "teacher" && <TeacherPanel teacherId={user.uid} />}
        {user && profile && profile.role !== "teacher" && (
          <StudentTeacherLink studentId={user.uid} studentName={profile.displayName} />
        )}

        {/* ── Game History ────────────────────────────────────────────── */}
        {user && <GameHistory userId={user.uid} />}
      </div>
      <Footer />
    </div>
  );
}