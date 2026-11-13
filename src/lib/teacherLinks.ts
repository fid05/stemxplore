import { firestore } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";

export interface TeacherLinkData {
  studentId: string;
  teacherId: string;
  studentName: string;
  teacherEmail: string;
  status: "pending" | "approved";
  createdAt: unknown;
}

function linkDocId(teacherId: string, studentId: string): string {
  return `${teacherId}_${studentId}`;
}

/**
 * Generates (or returns existing) a short invite code for a teacher,
 * stored directly on their user doc.
 */
export async function getOrCreateInviteCode(teacherId: string): Promise<string> {
  const userRef = doc(firestore, "users", teacherId);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists() && userSnap.data().inviteCode) {
    return userSnap.data().inviteCode;
  }

  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  await updateDoc(userRef, { inviteCode: code });
  return code;
}

/**
 * Finds a teacher's user doc by their invite code.
 */
export async function findTeacherByInviteCode(
  code: string
): Promise<{ id: string; displayName: string } | null> {
  const q = query(
    collection(firestore, "users"),
    where("inviteCode", "==", code.toUpperCase()),
    where("role", "==", "teacher")
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const teacherDoc = snap.docs[0];
  return { id: teacherDoc.id, displayName: teacherDoc.data().displayName };
}

/**
 * Student clicks a teacher's invite link — auto-approved immediately.
 */
export async function autoLinkViaInviteCode(
  code: string,
  studentId: string,
  studentName: string,
  studentEmail: string
): Promise<{ success: boolean; teacherName?: string }> {
  const teacher = await findTeacherByInviteCode(code);
  if (!teacher) return { success: false };

  const linkRef = doc(firestore, "teacherLinks", linkDocId(teacher.id, studentId));
  await setDoc(linkRef, {
    studentId,
    teacherId: teacher.id,
    studentName,
    teacherEmail: studentEmail, // kept for reference of who requested
    status: "approved",
    createdAt: serverTimestamp(),
  });

  return { success: true, teacherName: teacher.displayName };
}

/**
 * Finds a teacher's user doc by their email.
 */
export async function findTeacherByEmail(
  email: string
): Promise<{ id: string; displayName: string } | null> {
  const q = query(
    collection(firestore, "users"),
    where("email", "==", email.trim().toLowerCase()),
    where("role", "==", "teacher")
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const teacherDoc = snap.docs[0];
  return { id: teacherDoc.id, displayName: teacherDoc.data().displayName };
}

/**
 * Student manually enters a teacher's email — creates a PENDING request
 * that the teacher must approve.
 */
export async function requestLinkByEmail(
  studentId: string,
  studentName: string,
  teacherEmail: string
): Promise<{ success: boolean; reason?: string }> {
  const teacher = await findTeacherByEmail(teacherEmail);
  if (!teacher) {
    return { success: false, reason: "No teacher found with that email." };
  }

  const linkRef = doc(firestore, "teacherLinks", linkDocId(teacher.id, studentId));
  const existing = await getDoc(linkRef);
  if (existing.exists()) {
    return { success: false, reason: "You already have a request or link with this teacher." };
  }

  await setDoc(linkRef, {
    studentId,
    teacherId: teacher.id,
    studentName,
    teacherEmail: teacherEmail.trim().toLowerCase(),
    status: "pending",
    createdAt: serverTimestamp(),
  });

  return { success: true };
}

export async function approveLink(linkId: string): Promise<void> {
  await updateDoc(doc(firestore, "teacherLinks", linkId), { status: "approved" });
}

export async function rejectLink(linkId: string): Promise<void> {
  await deleteDoc(doc(firestore, "teacherLinks", linkId));
}

/**
 * Live subscription: all links (pending + approved) for a given teacher.
 */
export function subscribeToTeacherLinks(
  teacherId: string,
  callback: (links: (TeacherLinkData & { id: string })[]) => void
) {
  const q = query(
    collection(firestore, "teacherLinks"),
    where("teacherId", "==", teacherId)
  );
  return onSnapshot(q, (snap) => {
    const links = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as TeacherLinkData),
    }));
    callback(links);
  });
}

/**
 * Live subscription: a student's own link status (if any).
 */
export function subscribeToStudentLink(
  studentId: string,
  callback: (link: (TeacherLinkData & { id: string }) | null) => void
) {
  const q = query(
    collection(firestore, "teacherLinks"),
    where("studentId", "==", studentId)
  );
  return onSnapshot(q, (snap) => {
    if (snap.empty) {
      callback(null);
    } else {
      const d = snap.docs[0];
      callback({ id: d.id, ...(d.data() as TeacherLinkData) });
    }
  });
}