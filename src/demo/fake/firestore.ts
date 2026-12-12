/* eslint-disable @typescript-eslint/no-explicit-any */
// src/demo/fake/firestore.ts
// DEMO MODE ONLY. Stand-in for "firebase/firestore" (only the functions this app uses),
// backed by the localStorage store. Swapped in by vite.config.ts when building with --mode demo.
import { autoId, listCollection, readDoc, subscribe, writeDoc, type DocData } from "./store";

// ---------------------------------------------------------------------------
// Timestamps
// ---------------------------------------------------------------------------
export class Timestamp {
  readonly seconds: number;
  readonly nanoseconds: number;
  constructor(seconds: number, nanoseconds: number) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  static now() {
    return Timestamp.fromMillis(Date.now());
  }
  static fromMillis(ms: number) {
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6);
  }
  static fromDate(d: Date) {
    return Timestamp.fromMillis(d.getTime());
  }
  toMillis() {
    return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6);
  }
  toDate() {
    return new Date(this.toMillis());
  }
}

const SERVER_TIMESTAMP = { __serverTimestamp: true };
export function serverTimestamp(): any {
  return SERVER_TIMESTAMP;
}

/** Converts values before saving: server timestamps / Timestamps -> {__ts: millis}. */
function encode(value: any): any {
  if (value === SERVER_TIMESTAMP || value?.__serverTimestamp) return { __ts: Date.now() };
  if (value instanceof Timestamp) return { __ts: value.toMillis() };
  if (value instanceof Date) return { __ts: value.getTime() };
  if (Array.isArray(value)) return value.map(encode);
  if (value && typeof value === "object") {
    const out: DocData = {};
    for (const [k, v] of Object.entries(value)) if (v !== undefined) out[k] = encode(v);
    return out;
  }
  return value;
}

/** Converts saved values back: {__ts: millis} -> Timestamp. */
function decode(value: any): any {
  if (Array.isArray(value)) return value.map(decode);
  if (value && typeof value === "object") {
    if (typeof value.__ts === "number" && Object.keys(value).length === 1) return Timestamp.fromMillis(value.__ts);
    const out: DocData = {};
    for (const [k, v] of Object.entries(value)) out[k] = decode(v);
    return out;
  }
  return value;
}

// ---------------------------------------------------------------------------
// References & queries
// ---------------------------------------------------------------------------
interface Ref {
  type: "doc" | "collection";
  path: string;
  id: string;
}
interface Constraint {
  kind: "where" | "orderBy" | "limit";
  field?: string;
  op?: string;
  value?: any;
  dir?: "asc" | "desc";
  n?: number;
}
interface Query {
  type: "query";
  path: string;
  constraints: Constraint[];
}

const lastSegment = (path: string) => path.split("/").pop() || "";

export function getFirestore(): any {
  return { type: "firestore" };
}

export function collection(parent: any, ...segments: string[]): any {
  const base = parent?.path ?? "";
  const path = [base, ...segments].filter(Boolean).join("/");
  return { type: "collection", path, id: lastSegment(path) } satisfies Ref;
}

export function doc(parent: any, ...segments: string[]): any {
  if (parent?.type === "collection" && segments.length === 0) segments = [autoId()];
  const base = parent?.path ?? "";
  const path = [base, ...segments].filter(Boolean).join("/");
  return { type: "doc", path, id: lastSegment(path) } satisfies Ref;
}

export function query(ref: Ref, ...constraints: Constraint[]): any {
  return { type: "query", path: ref.path, constraints } satisfies Query;
}
export function where(field: string, op: string, value: any): any {
  return { kind: "where", field, op, value };
}
export function orderBy(field: string, dir: "asc" | "desc" = "asc"): any {
  return { kind: "orderBy", field, dir };
}
export function limit(n: number): any {
  return { kind: "limit", n };
}

function getField(data: DocData, field: string) {
  return field.split(".").reduce((o, k) => (o == null ? undefined : o[k]), data as any);
}

function comparable(v: any) {
  if (v && typeof v === "object" && typeof v.__ts === "number") return v.__ts;
  if (v instanceof Timestamp) return v.toMillis();
  return v;
}

function matches(data: DocData, c: Constraint) {
  const a = comparable(getField(data, c.field!));
  const b = comparable(c.value);
  switch (c.op) {
    case "==": return a === b;
    case "!=": return a !== b;
    case "<": return a < b;
    case "<=": return a <= b;
    case ">": return a > b;
    case ">=": return a >= b;
    case "in": return Array.isArray(b) && b.includes(a);
    case "array-contains": return Array.isArray(a) && a.includes(b);
    default: return false;
  }
}

// ---------------------------------------------------------------------------
// Snapshots
// ---------------------------------------------------------------------------
function docSnapshot(path: string) {
  const raw = readDoc(path);
  const ref = { type: "doc", path, id: lastSegment(path) };
  return {
    id: ref.id,
    ref,
    exists: () => raw !== undefined,
    data: () => (raw === undefined ? undefined : decode(raw)),
    get: (field: string) => (raw === undefined ? undefined : decode(getField(raw, field))),
  };
}

function runQuery(target: Ref | Query) {
  let rows = listCollection(target.path);
  const constraints = target.type === "query" ? target.constraints : [];
  for (const c of constraints) if (c.kind === "where") rows = rows.filter((r) => matches(r.data, c));
  for (const c of constraints) {
    if (c.kind === "orderBy") {
      const dir = c.dir === "desc" ? -1 : 1;
      rows.sort((x, y) => {
        const a = comparable(getField(x.data, c.field!));
        const b = comparable(getField(y.data, c.field!));
        return a === b ? 0 : a > b ? dir : -dir;
      });
    }
  }
  const lim = constraints.find((c) => c.kind === "limit");
  if (lim?.n !== undefined) rows = rows.slice(0, lim.n);

  const docs = rows.map((r) => docSnapshot(r.path));
  return { docs, size: docs.length, empty: docs.length === 0, forEach: (fn: (d: any) => void) => docs.forEach(fn) };
}

// Small delay so loading states and animations behave like a real network.
const tick = () => new Promise((r) => setTimeout(r, 60));

// ---------------------------------------------------------------------------
// Reads & writes
// ---------------------------------------------------------------------------
export async function getDoc(ref: Ref): Promise<any> {
  await tick();
  return docSnapshot(ref.path);
}

export async function getDocs(target: Ref | Query): Promise<any> {
  await tick();
  return runQuery(target);
}

export async function setDoc(ref: Ref, data: DocData, options?: { merge?: boolean }) {
  const existing = options?.merge ? readDoc(ref.path) ?? {} : {};
  writeDoc(ref.path, { ...existing, ...encode(data) });
}

export async function addDoc(colRef: Ref, data: DocData) {
  const ref = doc(colRef);
  await setDoc(ref, data);
  return ref;
}

export async function updateDoc(ref: Ref, data: DocData) {
  const existing = readDoc(ref.path);
  if (!existing) throw Object.assign(new Error("No document to update"), { code: "not-found" });
  const updated = { ...existing };
  for (const [key, value] of Object.entries(encode(data))) {
    // support "a.b.c" field paths
    const parts = key.split(".");
    let target: any = updated;
    for (const p of parts.slice(0, -1)) target = target[p] = { ...(target[p] ?? {}) };
    target[parts[parts.length - 1]] = value;
  }
  writeDoc(ref.path, updated);
}

export async function deleteDoc(ref: Ref) {
  writeDoc(ref.path, undefined);
}

export function onSnapshot(target: Ref | Query, onNext: (snap: any) => void, onError?: (e: any) => void) {
  const fire = () => {
    try {
      onNext(target.type === "doc" ? docSnapshot(target.path) : runQuery(target));
    } catch (e) {
      onError?.(e);
    }
  };
  setTimeout(fire, 0);
  return subscribe(fire);
}
