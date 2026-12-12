/* eslint-disable @typescript-eslint/no-explicit-any */
// src/demo/fake/auth.ts
// DEMO MODE ONLY. Stand-in for "firebase/auth". Accounts live in the demo store;
// the logged-in user is remembered in localStorage. Visitors are signed in as the
// demo student automatically on their first visit.
import { DEMO_STUDENT } from "../seed";
import { autoId, readDoc, writeDoc } from "./store";

const SESSION_KEY = "stemx-demo-session-v1";
const ACCOUNTS_PATH = "__demo/accounts";

interface Account {
  uid: string;
  password: string;
}

class DemoUser {
  uid: string;
  email: string;
  displayName: string | null = null;
  photoURL: string | null = null;
  emailVerified = true;
  isAnonymous = false;
  providerData: unknown[] = [];
  constructor(uid: string, email: string) {
    this.uid = uid;
    this.email = email;
  }
  async getIdToken() {
    return "demo-token";
  }
  toJSON() {
    return { uid: this.uid, email: this.email };
  }
}

function authError(code: string, message: string) {
  return Object.assign(new Error(`Firebase: ${message} (${code}).`), { code });
}

function accounts(): Record<string, Account> {
  return (readDoc(ACCOUNTS_PATH) as Record<string, Account>) ?? {};
}

function loadSession(): DemoUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw === null) {
      // First visit: sign in as the demo student so visitors can explore straight away.
      saveSession(DEMO_STUDENT.uid, DEMO_STUDENT.email);
      return new DemoUser(DEMO_STUDENT.uid, DEMO_STUDENT.email);
    }
    if (raw === "signed-out") return null;
    const { uid, email } = JSON.parse(raw);
    return new DemoUser(uid, email);
  } catch {
    return new DemoUser(DEMO_STUDENT.uid, DEMO_STUDENT.email);
  }
}

function saveSession(uid: string | null, email?: string) {
  try {
    localStorage.setItem(SESSION_KEY, uid ? JSON.stringify({ uid, email }) : "signed-out");
  } catch {
    // ignore
  }
}

let currentUser: DemoUser | null = loadSession();
const authListeners = new Set<(u: DemoUser | null) => void>();

function setUser(user: DemoUser | null) {
  currentUser = user;
  saveSession(user?.uid ?? null, user?.email);
  authListeners.forEach((fn) => fn(user));
}

const auth = {
  get currentUser() {
    return currentUser;
  },
};

export function getAuth(): any {
  return auth;
}

export function onAuthStateChanged(_auth: unknown, callback: (u: any) => void) {
  authListeners.add(callback);
  setTimeout(() => callback(currentUser), 0);
  return () => {
    authListeners.delete(callback);
  };
}

const delay = () => new Promise((r) => setTimeout(r, 250));

export async function signInWithEmailAndPassword(_auth: unknown, email: string, password: string) {
  await delay();
  const key = email.trim().toLowerCase();
  const acc = accounts()[key];
  if (!acc || acc.password !== password) throw authError("auth/invalid-credential", "Invalid credentials");
  const user = new DemoUser(acc.uid, key);
  setUser(user);
  return { user };
}

export async function createUserWithEmailAndPassword(_auth: unknown, email: string, password: string) {
  await delay();
  const key = email.trim().toLowerCase();
  const all = accounts();
  if (all[key]) throw authError("auth/email-already-in-use", "Email already in use");
  if (password.length < 6) throw authError("auth/weak-password", "Password should be at least 6 characters");
  const uid = "demo-" + autoId(10);
  writeDoc(ACCOUNTS_PATH, { ...all, [key]: { uid, password } });
  const user = new DemoUser(uid, key);
  setUser(user);
  return { user };
}

export async function signOut() {
  setUser(null);
}

export async function sendPasswordResetEmail() {
  await delay(); // nothing is actually sent in the demo
}

export async function updatePassword(user: DemoUser, newPassword: string) {
  const all = accounts();
  const entry = Object.entries(all).find(([, a]) => a.uid === user.uid);
  if (entry) writeDoc(ACCOUNTS_PATH, { ...all, [entry[0]]: { ...entry[1], password: newPassword } });
}

// Rarely used helpers, kept so imports don't break.
export const EmailAuthProvider = { credential: (email: string, password: string) => ({ email, password }) };
export async function reauthenticateWithCredential() {
  return { user: currentUser };
}
export async function updateProfile(user: DemoUser, data: { displayName?: string; photoURL?: string }) {
  Object.assign(user, data);
}
