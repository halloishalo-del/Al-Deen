// Layer/Middle/Hook/Use-Nav-History.ts
// Singleton in-memory navigation History for de-duplicated "back" behavior.
//
// We track every distinct path the User lands on (consecutive duplicates are
// collapsed). When the User clicks Back, we pop entries off the Stack until
// we find one that differs from the current path, then return it.
// If nothing remains, the caller can fall back to URL-Segment climbing.
//
// Settings telt als één geheel: wisselen tussen Settings-pagina's vervangt de
// bovenste entry in plaats van er een bij te zetten. Zo herkent push() het
// sluiten van Settings als "terug naar de pagina ervoor".
//
// De lijst wordt ook in sessionStorage bewaard (per tabblad), zodat terug na een
// refresh nog weet waar je vandaan kwam.

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const Storage_Key = "Nav_History_Stack";
const Max_Entries = 100;

function Read_Stack(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const Raw = window.sessionStorage.getItem(Storage_Key);
    if (!Raw) return [];
    const Parsed: unknown = JSON.parse(Raw);
    if (!Array.isArray(Parsed)) return [];
    return Parsed
      .filter((Item): Item is string => typeof Item === "string")
      .slice(-Max_Entries);
  } catch {
    return [];
  }
}

const Stack: string[] = Read_Stack();
let Last_Back_Target: string | null = null;

function Save_Stack() {
  try {
    window.sessionStorage.setItem(Storage_Key, JSON.stringify(Stack));
  } catch {
    // sessionStorage kan geblokkeerd zijn; dan blijft het bij geheugen.
  }
}

function Is_Settings_Path(path: string): boolean {
  const Normalized = path.split("?")[0].replace(/\/+$/, "").toLowerCase();
  return Normalized === "/settings" || Normalized.startsWith("/settings/");
}

/** Climb one URL Segment. Returns "/" when at the root. */
function Climb_One_Segment(path: string): string {
  const Segments = path.replace(/\/$/, "").split("/").filter(Boolean);
  if (Segments.length <= 1) return "/";
  Segments.pop();
  return "/" + Segments.join("/");
}

export const Nav_History = {
  push(path: string) {
    const Top = Stack[Stack.length - 1];
    if (Top === path) return;

    // Settings is één geheel: van de ene Settings-pagina naar de andere
    // vervangt de bovenste entry, zodat er maar één Settings-entry bestaat.
    if (Top !== undefined && Is_Settings_Path(path) && Is_Settings_Path(Top)) {
      Stack[Stack.length - 1] = path;
      Save_Stack();
      return;
    }

    if (Stack.length >= 2 && Stack[Stack.length - 2] === path) {
      Stack.pop();
      Save_Stack();
      return;
    }
    Stack.push(path);
    if (Stack.length > Max_Entries) Stack.splice(0, Stack.length - Max_Entries);
    Save_Stack();
  },
  /**
   * Pop entries equal to Current_Path, then return the next distinct path
   * (also popping it). If the result would ping-pong with the previous back
   * target, climb one URL Segment instead. Returns null if nothing useful.
   */
  Pop_Distinct(Current_Path: string): string | null {
    while (Stack.length && Stack[Stack.length - 1] === Current_Path) Stack.pop();
    while (Stack.length >= 2 && Stack[Stack.length - 1] === Stack[Stack.length - 2]) Stack.pop();
    const next = Stack.pop();
    Save_Stack();
    const Candidate = next && next !== Current_Path ? next : null;

    // Ping-pong detection: if going back would re-target the same path we
    // just back-navigated to, climb one slug instead.
    if (Candidate && Candidate === Last_Back_Target) {
      const Climbed = Climb_One_Segment(Current_Path);
      Last_Back_Target = Climbed;
      return Climbed;
    }
    if (Candidate) {
      Last_Back_Target = Candidate;
      return Candidate;
    }
    // No History → climb one slug as the safe default.
    const Climbed = Climb_One_Segment(Current_Path);
    if (Climbed === Current_Path) return null;
    Last_Back_Target = Climbed;
    return Climbed;
  },
  Reset_Ping_Pong() {
    Last_Back_Target = null;
  },
  size() {
    return Stack.length;
  },
};

/** Mount once near the router root to record visits. */
export function Use_Nav_History_Tracker() {
  const Location_Data = useLocation();
  useEffect(() => {
    Nav_History.push(Location_Data.pathname);
  }, [Location_Data.pathname]);
}