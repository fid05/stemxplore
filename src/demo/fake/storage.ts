/* eslint-disable @typescript-eslint/no-explicit-any */
// src/demo/fake/storage.ts
// DEMO MODE ONLY. Stand-in for "firebase/storage": uploaded files are kept as data URLs.
import { readDoc, writeDoc } from "./store";

export function getStorage(): any {
  return { type: "storage" };
}

export function ref(_storage: unknown, path: string): any {
  return { fullPath: path };
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function uploadBytes(fileRef: { fullPath: string }, data: Blob) {
  const url = await toDataUrl(data);
  writeDoc(`__demo_files/${encodeURIComponent(fileRef.fullPath)}`, { url });
  return { ref: fileRef };
}

export async function getDownloadURL(fileRef: { fullPath: string }) {
  const file = readDoc(`__demo_files/${encodeURIComponent(fileRef.fullPath)}`);
  if (!file) throw Object.assign(new Error("File not found"), { code: "storage/object-not-found" });
  return file.url as string;
}
