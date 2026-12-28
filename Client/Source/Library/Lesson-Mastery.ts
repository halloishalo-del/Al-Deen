// Persistent lesson mastery. Data is stored inside the existing "App" storage
// object so App state writes do not overwrite lesson progress.
const APP_KEY = "App";
const LEGACY_KEY = "lesson-mastery-v1";
const VISIT_KEY = "lessons-visited-v1";
const SETTINGS_KEY = "lesson-mastery-settings-v1";
const DAY = 86_400_000;

export type Star_Count = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Mastery {
  Stars: Star_Count;                 // highest star result ever achieved
  Attempt_Stars?: Star_Count;        // stars earned in the latest attempt
  Best_Accuracy: number;
  Last_Accuracy: number;
  Attempts: number;
  Completed: boolean;
  Unlocked?: boolean;                 // sticky unlock after reaching 2 stars
  lastReviewedAt: number;
  nextReviewAt: number;
  finalCheckPending: boolean;
  masteredPermanently: boolean;
  paused: boolean;
  pausedRemainingMs?: number;
  postponedUntil?: number;
}

export interface Mastery_Settings {
  starIntervalsDays: Record<number, number>;
  finalCheckDays: number;
  spacedRepetitionPaused: boolean;
}
type Store = Record<string, Record<string, Mastery>>;

const DEFAULT_SETTINGS: Mastery_Settings = {
  starIntervalsDays: { 2: 1, 3: 2, 4: 4, 5: 8, 6: 16, 7: 32 },
  finalCheckDays: 32,
  spacedRepetitionPaused: false,
};
const EMPTY: Mastery = {
  Stars: 0, Best_Accuracy: 0, Last_Accuracy: 0, Attempts: 0,
  Completed: false, Unlocked: false, lastReviewedAt: 0, nextReviewAt: 0,
  finalCheckPending: false, masteredPermanently: false, paused: false,
};

function readApp(): Record<string, any> {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(localStorage.getItem(APP_KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function read(): Store {
  const app = readApp();
  if (app.Lesson_Mastery && typeof app.Lesson_Mastery === "object") return app.Lesson_Mastery;
  // One-time migration from the earlier standalone key.
  if (typeof window !== "undefined") {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "{}");
      if (legacy && typeof legacy === "object") return legacy;
    } catch { /* ignore corrupt legacy data */ }
  }
  return {};
}
function write(store: Store) {
  if (typeof window !== "undefined") {
    try {
      const app = readApp();
      localStorage.setItem(APP_KEY, JSON.stringify({ ...app, Lesson_Mastery: store }));
      localStorage.removeItem(LEGACY_KEY);
    } catch (error) { console.error("[Lesson-Mastery] Storage write failed:", error); }
  }
  masteryListeners.forEach((listener) => listener());
}
const masteryListeners = new Set<() => void>();
export function Subscribe_Mastery(cb: () => void) {
  masteryListeners.add(cb);
  return () => { masteryListeners.delete(cb); };
}
export function Get_Mastery_Settings(): Mastery_Settings {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS, starIntervalsDays: { ...DEFAULT_SETTINGS.starIntervalsDays } };
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    return raw ? { ...DEFAULT_SETTINGS, ...raw, starIntervalsDays: { ...DEFAULT_SETTINGS.starIntervalsDays, ...(raw.starIntervalsDays || {}) } } : { ...DEFAULT_SETTINGS, starIntervalsDays: { ...DEFAULT_SETTINGS.starIntervalsDays } };
  } catch { return { ...DEFAULT_SETTINGS, starIntervalsDays: { ...DEFAULT_SETTINGS.starIntervalsDays } }; }
}
export function Save_Mastery_Settings(patch: Partial<Mastery_Settings>): Mastery_Settings {
  const current = Get_Mastery_Settings();
  const next = { ...current, ...patch, starIntervalsDays: { ...current.starIntervalsDays, ...(patch.starIntervalsDays || {}) } };
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch (error) { console.error(error); }
  masteryListeners.forEach((listener) => listener());
  return next;
}
export function Lesson_ID(...segments: string[]) { return segments.filter(Boolean).join("/"); }
export function Accuracy_To_Stars(accuracy: number): Star_Count {
  const percent = Math.max(0, Math.min(100, Number.isFinite(accuracy) ? accuracy * 100 : 0));
  if (percent >= 100) return 7;
  if (percent >= 90) return 6;
  if (percent >= 80) return 5;
  if (percent >= 70) return 4;
  if (percent >= 60) return 3;
  if (percent >= 50) return 2;
  return 1;
}
export function Get_Mastery(lang: string, id: string): Mastery {
  const value = read()[lang]?.[id];
  return value ? { ...EMPTY, ...value } : { ...EMPTY };
}
function retryDays(accuracy: number) {
  return Math.min(7, 1 + Math.round(Math.max(0, Math.min(1, accuracy)) * 4));
}
/** Stores every attempt, while Stars remains the all-time best. */
export function Record_Result(lang: string, id: string, opts: { perfect: boolean; Accuracy: number }): Mastery {
  const store = read();
  if (!store[lang]) store[lang] = {};
  const prev = { ...EMPTY, ...(store[lang][id] || {}) };
  const settings = Get_Mastery_Settings();
  const now = Date.now();
  const accuracy = Math.max(0, Math.min(1, Number.isFinite(opts.Accuracy) ? opts.Accuracy : 0));
  const attemptStars = Accuracy_To_Stars(accuracy);
  const Stars = Math.max(prev.Stars, attemptStars) as Star_Count;
  let nextReviewAt = prev.nextReviewAt;
  let finalCheckPending = prev.finalCheckPending;
  let masteredPermanently = prev.masteredPermanently;

  if (masteredPermanently) {
    nextReviewAt = 0;
  } else if (finalCheckPending && opts.perfect) {
    finalCheckPending = false;
    masteredPermanently = true;
    nextReviewAt = 0;
  } else if (attemptStars === 7 && !prev.finalCheckPending) {
    finalCheckPending = true;
    nextReviewAt = now + Math.max(0, settings.finalCheckDays) * DAY;
  } else if (attemptStars >= 2) {
    const interval = settings.starIntervalsDays[attemptStars] ?? 1;
    nextReviewAt = now + Math.max(0, interval) * DAY;
  } else {
    nextReviewAt = now + retryDays(accuracy) * DAY;
  }

  const next: Mastery = {
    ...prev, Stars, Unlocked: Boolean(prev.Unlocked || attemptStars >= 2), Last_Accuracy: accuracy,
    Best_Accuracy: Math.max(prev.Best_Accuracy, accuracy),
    Attempts: prev.Attempts + 1, Completed: true,
    lastReviewedAt: now, nextReviewAt, finalCheckPending,
    masteredPermanently, paused: false, pausedRemainingMs: undefined,
  };
  store[lang][id] = next;
  write(store);
  return { ...next, Attempt_Stars: attemptStars };
}
export function Postpone_Review(lang: string, id: string, targetTimestampMs: number): Mastery {
  const store = read(); if (!store[lang]) store[lang] = {};
  const prev = Get_Mastery(lang, id);
  const target = Math.max(Date.now(), targetTimestampMs);
  const next = { ...prev, nextReviewAt: target, postponedUntil: target };
  store[lang][id] = next; write(store); return next;
}
export function Set_Spaced_Repetition_Paused(paused: boolean, now = Date.now()): Mastery_Settings {
  const settings = Get_Mastery_Settings();
  if (settings.spacedRepetitionPaused === paused) return settings;
  const store = read();
  for (const lang of Object.keys(store)) for (const id of Object.keys(store[lang])) {
    const item = store[lang][id];
    if (!item || item.masteredPermanently || item.nextReviewAt <= 0) continue;
    if (paused) store[lang][id] = { ...item, paused: true, pausedRemainingMs: Math.max(0, item.nextReviewAt - now) };
    else {
      const remaining = item.pausedRemainingMs ?? Math.max(0, item.nextReviewAt - now);
      store[lang][id] = { ...item, paused: false, pausedRemainingMs: undefined, nextReviewAt: now + remaining };
    }
  }
  write(store);
  return Save_Mastery_Settings({ spacedRepetitionPaused: paused });
}
/** Once a lesson is unlocked, it stays unlocked even if later attempts score lower. */
export function Is_Unlocked(lang: string, id: string, Prev_ID?: string) {
  if (!Prev_ID) return true;
  const current = Get_Mastery(lang, id);
  if (current.Unlocked) return true;
  const previous = Get_Mastery(lang, Prev_ID);
  return previous.Stars >= 2;
}
export function Is_Due_For_Review(lang: string, id: string) {
  const m = Get_Mastery(lang, id);
  return !Get_Mastery_Settings().spacedRepetitionPaused && !m.masteredPermanently && !m.paused && m.Stars > 0 && m.nextReviewAt > 0 && Date.now() >= m.nextReviewAt;
}
export function Has_Visited(lang: string) {
  try { return (JSON.parse(localStorage.getItem(VISIT_KEY) || "[]") as string[]).includes(lang); } catch { return false; }
}
export function Mark_Visited(lang: string) {
  try { const values = JSON.parse(localStorage.getItem(VISIT_KEY) || "[]") as string[]; if (!values.includes(lang)) values.push(lang); localStorage.setItem(VISIT_KEY, JSON.stringify(values)); } catch { /* ignore */ }
}
export type Lesson_Progress_State = { current: number; total: number } | null;
let progressState: Lesson_Progress_State = null;
const progressListeners = new Set<() => void>();
export const Lesson_Progress = {
  set(value: Lesson_Progress_State) { progressState = value; progressListeners.forEach((listener) => listener()); },
  get() { return progressState; },
  subscribe(listener: () => void) { progressListeners.add(listener); return () => { progressListeners.delete(listener); }; },
};
