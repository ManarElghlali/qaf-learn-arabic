// Single source of truth for what free learners can open, and the signed Premium pass.
// Premium is never read from an editable setting: only a pass signed by the server unlocks content.
import { useEffect, useState } from "react";
import { WORDS, type Word } from "@/lib/words";
import type { LessonId } from "@/lib/lessons";

/** The first 10 words of the approved Fatha list, in their existing order. */
export const FREE_WORDS: Word[] = WORDS.slice(0, 10);
export const FREE_WORD_IDS = new Set(FREE_WORDS.map((w) => w.id));
export const FREE_WORD_TEXTS: readonly string[] = FREE_WORDS.map((w) => w.ar);
export const FREE_LESSON: LessonId = "fatha";
export const FREE_SOUND_SET = "fatha";

export type FreeQuizMode = "listen" | "picture" | "build" | "mixed";
export const FREE_QUIZZES: { n: number; title: string; words: Word[]; mode: FreeQuizMode }[] = [
  { n: 1, title: "Listen and pick", words: FREE_WORDS, mode: "listen" },
  { n: 2, title: "Build the word", words: FREE_WORDS, mode: "build" },
  { n: 3, title: "Mixed review", words: FREE_WORDS, mode: "mixed" },
];
export const FREE_QUIZ_LENGTH = 6;

export const canOpenUnit = (id: LessonId, premium: boolean) => premium || id === FREE_LESSON;
export const canOpenSoundSet = (setId: string, premium: boolean) => premium || setId === FREE_SOUND_SET;

// ---- Free quiz progress (own key; never touches saved lesson progress).
const QKEY = "qaf-free-quizzes-v1";
export function freeQuizzesDone(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(QKEY) || "[]");
    // Legacy quiz 3 was picture matching; it must not count as the new mixed quiz.
    if (Array.isArray(v)) {
      const done = [v.includes(1) && v.includes(2) ? 1 : 0, v.includes(4) ? 2 : 0, v.includes(5) ? 3 : 0].filter(Boolean);
      localStorage.setItem(QKEY, JSON.stringify({ version: 2, done }));
      return done;
    }
    return v?.version === 2 && Array.isArray(v.done) ? [...new Set<number>(v.done.filter((x: unknown) => typeof x === "number" && FREE_QUIZZES.some((q) => q.n === x)))] : [];
  } catch { return []; }
}
export function markFreeQuiz(n: number) {
  const d = freeQuizzesDone(); if (d.includes(n)) return;
  if (!FREE_QUIZZES.some((q) => q.n === n)) return;
  localStorage.setItem(QKEY, JSON.stringify({ version: 2, done: [...d, n] })); emit();
}
export const freeQuizOpen = (n: number, done: number[]) => FREE_QUIZZES.some((q) => q.n === n) && (n === 1 || done.includes(n - 1));

// ---- Signed Premium pass.
const PASS_KEY = "qaf-premium-pass";
const PUBLIC_KEY_X = "9cxaJphJAgCZF33y6RJUVGNowxnekyNdnVYpfV1x44U";
export type PassPayload = { d: string; exp: number; prod?: string };

const fromB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}

/** Returns the payload when the pass is signed by Qaf's server, belongs to this device and hasn't expired. */
export async function checkPass(pass: string | null, device: string, now = Date.now()): Promise<PassPayload | null> {
  if (!pass) return null;
  try {
    const [p, s] = pass.split(".");
    if (!p || !s) return null;
    const key = await crypto.subtle.importKey("jwk", { kty: "OKP", crv: "Ed25519", x: PUBLIC_KEY_X }, { name: "Ed25519" }, false, ["verify"]);
    if (!(await crypto.subtle.verify({ name: "Ed25519" }, key, fromB64u(s), new TextEncoder().encode(p)))) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64u(p))) as PassPayload;
    if (payload.d !== (await sha(device)) || !(payload.exp > now)) return null;
    return payload;
  } catch { return null; }
}

type Access = { loaded: boolean; premium: boolean; billingLive: boolean; exp: number | null };
let state: Access = { loaded: false, premium: false, billingLive: false, exp: null };
const subs = new Set<(a: Access) => void>();
function emit() { subs.forEach((f) => f({ ...state })); }

async function deviceIdLazy() { const { deviceId } = await import("@/lib/api"); return deviceId(); }

export async function refreshAccess(): Promise<Access> {
  if (typeof window === "undefined") return state;
  let pass: string | null = null;
  try { pass = localStorage.getItem(PASS_KEY); } catch { /* ignore */ }
  const ok = await checkPass(pass, await deviceIdLazy());
  state = { ...state, loaded: true, premium: !!ok, exp: ok?.exp ?? null };
  // Lovable preview only: every lesson opens so the owner can review content.
  // The editor preview is either the dev server (DEV) or a `vite build --mode development` bundle;
  // the published site and the iOS/Android apps are built in production mode, where both checks are
  // compile-time `false` and the bundler deletes this branch. Never gate it on anything a real build
  // or a user could switch on (no runtime flag, URL, hostname or remote setting).
  if ((import.meta.env.DEV || import.meta.env.MODE === "development") && import.meta.env.MODE !== "test") {
    console.info("[qaf] preview-only premium unlock");
    state = { ...state, premium: true };
  }
  if (!ok && pass) { try { localStorage.removeItem(PASS_KEY); } catch { /* ignore */ } }
  emit();
  return state;
}

/** Saves a pass from the server (or clears it) and re-checks access. */
export async function savePass(pass: string | null | undefined, billingLive?: boolean) {
  try { if (pass) localStorage.setItem(PASS_KEY, pass); else localStorage.removeItem(PASS_KEY); } catch { /* ignore */ }
  if (billingLive !== undefined) state = { ...state, billingLive };
  return refreshAccess();
}

/** Subscription testing builds (TestFlight / Play internal testing) can buy with sandbox accounts before launch. */
export const STORE_TESTING = import.meta.env["VITE_STORE_TESTING"] === "1";

/** Installed iOS/Android apps always show store purchasing; the server still verifies every receipt. */
export function isNativeApp(): boolean {
  if (typeof window === "undefined") return false;
  const c = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return !!c?.isNativePlatform?.();
}

export function useAccess(): Access & { canBuy: boolean } {
  const [a, setA] = useState<Access>(state);
  useEffect(() => { subs.add(setA); if (!state.loaded) void refreshAccess(); else setA({ ...state }); return () => { subs.delete(setA); }; }, []);
  const [native, setNative] = useState(false);
  useEffect(() => { setNative(isNativeApp()); }, []);
  return { ...a, canBuy: native || a.billingLive || STORE_TESTING };
}

export function useFreeQuizzes() {
  const [d, setD] = useState<number[]>([]);
  useEffect(() => { const f = () => setD(freeQuizzesDone()); f(); subs.add(f); return () => { subs.delete(f); }; }, []);
  return d;
}
