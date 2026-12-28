export interface Seen_Dictionary_Word { lang: string; category: string; subcategory: string; wordId: string; seenAt: number }
const KEY = "dictionary-seen-words-v1";
function read(): Seen_Dictionary_Word[] {
  if (typeof window === "undefined") return [];
  try { const value = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; }
}
export function Mark_Dictionary_Word_Seen(item: Omit<Seen_Dictionary_Word, "seenAt">): void {
  if (!item.lang || !item.wordId || typeof window === "undefined") return;
  const values = read();
  const key = (v: Seen_Dictionary_Word) => `${v.lang}::${v.category}::${v.subcategory}::${v.wordId}`;
  const next = values.filter(v => key(v) !== key(item));
  next.push({ ...item, seenAt: Date.now() });
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (error) { console.error("[Dictionary] Could not save seen word", error); }
}
export function Get_Seen_Dictionary_Words(lang: string): Seen_Dictionary_Word[] { return read().filter(item => item.lang === lang); }
export function Is_Dictionary_Word_Seen(lang: string, wordId: string, category?: string, subcategory?: string): boolean { return read().some(item => item.lang === lang && item.wordId === wordId && (!category || item.category === category) && (!subcategory || item.subcategory === subcategory)); }
