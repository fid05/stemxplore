import { firestore } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

const THRESHOLDS: Record<string, number> = {
  student: 5,
  teacher: 10,
};

export async function recordModuleCompletionAndCheckCertificate(
  userId: string,
  moduleId: string
): Promise<{
  awarded: boolean;
  newCertificates: number;
  completedCount: number;
  threshold: number;
} | null> {
  // 1. Record completion (upsert - safe to call even if it already exists)
  const completionRef = doc(firestore, "moduleCompletions", `${userId}_${moduleId}`);
  await setDoc(
    completionRef,
    { userId, moduleId, completedAt: serverTimestamp() },
    { merge: true }
  );

  // 2. Get user's role
  const userDoc = await getDoc(doc(firestore, "users", userId));
  if (!userDoc.exists()) return null;
  const role = userDoc.data().role || "student";
  const threshold = THRESHOLDS[role] || THRESHOLDS.student;

  // 3. Count total completed modules for this user
  const completionsQuery = query(
    collection(firestore, "moduleCompletions"),
    where("userId", "==", userId)
  );
  const completionsSnap = await getDocs(completionsQuery);
  const completedCount = completionsSnap.size;

  // 4. How many milestones (multiples of threshold) has this user earned?
  //    e.g. threshold=5, completedCount=12 → achievedMilestones = 2 (crossed 5 and 10)
  const achievedMilestones = Math.floor(completedCount / threshold);

  // 5. Find which milestones already have a certificate.
  //    Legacy certs (issued before this update) have no `milestone` field —
  //    treat those as milestone 1 so we never re-issue a duplicate.
  const certQuery = query(
    collection(firestore, "certificates"),
    where("userId", "==", userId)
  );
  const certSnap = await getDocs(certQuery);
  const existingMilestones = new Set(
    certSnap.docs.map((d) => d.data().milestone ?? 1)
  );

  // 6. Issue a certificate for every newly-crossed milestone
  let newCertificates = 0;
  for (let milestone = 1; milestone <= achievedMilestones; milestone++) {
    if (existingMilestones.has(milestone)) continue;

    const certRef = doc(firestore, "certificates", `${userId}_m${milestone}`);
    await setDoc(certRef, {
      userId,
      role,
      milestone,
      modulesCompleted: milestone * threshold,
      threshold,
      issuedAt: serverTimestamp(),
    });
    newCertificates++;
  }

  return {
    awarded: newCertificates > 0,
    newCertificates,
    completedCount,
    threshold,
  };
}

export async function getUserProgress(userId: string) {
  const userDoc = await getDoc(doc(firestore, "users", userId));
  const role = userDoc.exists() ? userDoc.data().role || "student" : "student";
  const threshold = THRESHOLDS[role] || THRESHOLDS.student;

  const completionsQuery = query(
    collection(firestore, "moduleCompletions"),
    where("userId", "==", userId)
  );
  const completionsSnap = await getDocs(completionsQuery);
  const completedCount = completionsSnap.size;

  const certsQuery = query(
    collection(firestore, "certificates"),
    where("userId", "==", userId)
  );
  const certsSnap = await getDocs(certsQuery);
  const certificateCount = certsSnap.size;

  return { role, completedCount, threshold, certificateCount };
}