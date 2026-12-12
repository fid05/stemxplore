/* eslint-disable @typescript-eslint/no-explicit-any */
// src/demo/seed.ts
// DEMO MODE ONLY. Sample data loaded the first time someone opens the demo
// (and again after "Reset demo"). Paths mirror the real Firestore collections.
import modules from "./modules.json";

export const DEMO_PASSWORD = "demo1234";
export const DEMO_STUDENT = { uid: "demo-student", email: "student@demo.stemxplore", name: "Alex (Demo Student)" };
export const DEMO_TEACHER = { uid: "demo-teacher", email: "teacher@demo.stemxplore", name: "Cikgu Sara (Demo Teacher)" };

const DAY = 24 * 60 * 60 * 1000;
const ago = (days: number) => ({ __ts: Date.now() - days * DAY });

export function buildSeed(): Record<string, any> {
  const db: Record<string, any> = {};

  // Learning content (no video/slide files in the demo).
  // A few modules share the same id in the original data; give repeats a new unique id.
  const used = new Set<number>();
  let nextFree = Math.max(...(modules as any[]).map((m) => Number(m.id) || 0)) + 1;
  for (const m of modules as any[]) {
    let id = Number(m.id);
    if (used.has(id)) id = nextFree++;
    used.add(id);
    db[`modules/${m.docId}`] = {
      id,
      title: m.title,
      description: m.description,
      activities: m.activities,
      quiz: m.quiz,
      docUrl: "",
      slideUrl: "",
      thumbnail: "",
    };
  }

  // Login accounts
  db["__demo/accounts"] = {
    [DEMO_STUDENT.email]: { uid: DEMO_STUDENT.uid, password: DEMO_PASSWORD },
    [DEMO_TEACHER.email]: { uid: DEMO_TEACHER.uid, password: DEMO_PASSWORD },
  };

  // Profiles
  const user = (uid: string, name: string, email: string, role: string, extra: any = {}) => {
    db[`users/${uid}`] = {
      displayName: name,
      email,
      role,
      school: "SK Taman Sains (Demo School)",
      birthdate: role === "teacher" ? "1990-03-21" : "2013-07-09",
      photoUrl: "",
      createdAt: ago(30),
      ...extra,
    };
  };
  user(DEMO_STUDENT.uid, DEMO_STUDENT.name, DEMO_STUDENT.email, "student");
  user(DEMO_TEACHER.uid, DEMO_TEACHER.name, DEMO_TEACHER.email, "teacher", { inviteCode: "DEMO2026" });
  user("demo-aisyah", "Aisyah", "aisyah@demo.stemxplore", "student");
  user("demo-ravi", "Ravi", "ravi@demo.stemxplore", "student");
  user("demo-mei", "Mei Ling", "meiling@demo.stemxplore", "student");

  // Completed modules (a module counts as done when its quiz is passed)
  const complete = (uid: string, moduleIds: number[]) =>
    moduleIds.forEach((id, i) => {
      db[`moduleCompletions/${uid}_${id}`] = { userId: uid, moduleId: String(id), completedAt: ago(20 - i) };
    });
  complete(DEMO_STUDENT.uid, [1, 3, 5]);
  complete("demo-aisyah", [1, 3, 5, 6, 8, 15, 16]);
  complete("demo-ravi", [1, 21]);

  // Aisyah has passed 7 modules, so she has earned her first certificate
  db["certificates/demo-aisyah_m1"] = {
    userId: "demo-aisyah",
    role: "student",
    milestone: 1,
    modulesCompleted: 5,
    threshold: 5,
    issuedAt: ago(9),
  };

  // Teacher–student links
  const link = (studentId: string, studentName: string, status: string) => {
    db[`teacherLinks/${DEMO_TEACHER.uid}_${studentId}`] = {
      studentId,
      teacherId: DEMO_TEACHER.uid,
      studentName,
      teacherEmail: DEMO_TEACHER.email,
      status,
      createdAt: ago(10),
    };
  };
  link(DEMO_STUDENT.uid, DEMO_STUDENT.name, "approved");
  link("demo-aisyah", "Aisyah", "approved");
  link("demo-ravi", "Ravi", "approved");
  link("demo-mei", "Mei Ling", "pending");

  // Past multiplayer games for the demo student
  const game = (id: string, quizTitle: string, won: boolean, score: number, playerCount: number, days: number) => {
    db[`gameHistory/${id}`] = { userId: DEMO_STUDENT.uid, roomId: "demo", quizTitle, won, score, playerCount, playedAt: ago(days) };
  };
  game("demo-g1", "Energy on a Roller Coaster", true, 4210, 4, 2);
  game("demo-g2", "Magnets Act Like Springs + Exoplanets Discovery", false, 3380, 3, 5);
  game("demo-g3", "Color and Temperature of Objects", true, 3975, 4, 8);

  return db;
}
