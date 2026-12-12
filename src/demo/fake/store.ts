/* eslint-disable @typescript-eslint/no-explicit-any */
// src/demo/fake/store.ts
// DEMO MODE ONLY. A tiny document database kept in the visitor's localStorage.
// The fake Firebase modules (firestore.ts, auth.ts, storage.ts) are built on top of it,
// so the real app code runs unchanged without a Firebase project.
import { buildSeed } from "../seed";

const DB_KEY = "stemx-demo-db-v1";

export type DocData = Record<string, any>;
type WriteHook = (path: string, before: DocData | undefined, after: DocData | undefined) => void;

let db: Record<string, DocData> = load();
const listeners = new Set<() => void>();
const writeHooks = new Set<WriteHook>();
let notifyQueued = false;

function load(): Record<string, DocData> {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // storage blocked or corrupted: fall back to fresh demo data
  }
  const seeded = buildSeed();
  persist(seeded);
  return seeded;
}

function persist(data: Record<string, DocData>) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded / private mode: keep working in memory only
  }
}

// Other tabs of the demo stay in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === DB_KEY) {
      db = load();
      notify();
    }
  });
}

function notify() {
  if (notifyQueued) return;
  notifyQueued = true;
  setTimeout(() => {
    notifyQueued = false;
    listeners.forEach((fn) => fn());
  }, 0);
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function onWrite(hook: WriteHook) {
  writeHooks.add(hook);
}

export function readDoc(path: string): DocData | undefined {
  const d = db[path];
  return d ? structuredClone(d) : undefined;
}

/** All documents directly inside a collection path (not sub-collections). */
export function listCollection(collectionPath: string): { path: string; data: DocData }[] {
  const prefix = collectionPath + "/";
  const depth = collectionPath.split("/").length + 1;
  return Object.keys(db)
    .filter((p) => p.startsWith(prefix) && p.split("/").length === depth)
    .map((p) => ({ path: p, data: structuredClone(db[p]) }));
}

export function writeDoc(path: string, data: DocData | undefined) {
  const before = db[path] ? structuredClone(db[path]) : undefined;
  if (data === undefined) delete db[path];
  else db[path] = data;
  persist(db);
  notify();
  const after = data ? structuredClone(data) : undefined;
  writeHooks.forEach((hook) => {
    try {
      hook(path, before, after);
    } catch (err) {
      console.error("[demo] write hook failed", err);
    }
  });
}

/** Wipes all demo data and reloads the page with fresh sample data. */
export function resetDemo() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("stemx-demo-"))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
  window.location.reload();
}

export function autoId(length = 20) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < length; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}
