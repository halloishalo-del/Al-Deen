// @/Context/App.tsx
// Algemene functionele applicatiestatus en App Storage.
// Functionele App-state, Auth en Audio worden hier beheerd; UI-voorkeuren blijven in UI_Provider.
import React, {
  createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";
import { Is_Supabase_Configured, supabase } from "@/Integration/supabase/client";
import { useQuery } from "@tanstack/react-query";
import type { Recall_Item, Recall_Scope } from "@/Library/Recall";
import { Browse_Path_To_Url, Same_Browse_Path, URL_To_Browse_Path } from "@/Library/Navigation";

/* ============================================================================
   TYPES — App
   ========================================================================== */

export const ALL_LANGUAGES = ["English", "Dutch", "Arabic", "Pashto"];

export interface Course {
  From_Language: string;
  concept: string;
  To_Language: string;
}

export interface Reading_Progress {
  Last_Surah_ID: number;
  Last_Ayah_ID: number;
  Last_Juz_ID: number | null;
  Last_Page_ID: number | null;
}

export type Audio_Repeat_Mode = "none" | "Surah" | "page" | "Ayah";

// "auto" (Quran-app) is een alias van "system" (taal-app)
export type Text_Size = "sm" | "md" | "lg";
export type Filter_Type = "all" | "Marked" | "favorites" | "custom";

export interface Active_Recall {
  Scope: Recall_Scope;
  Category_ID: string;
  Subcategory_ID: string;
  Word_ID?: string;
  Word_IDs?: string[];
}

/* ============================================================================
   PRAYER TIMES — App-functionaliteit
   ========================================================================== */

type Prayer_Location = { city: string; country: string; lat: number; lng: number };

interface Prayer_Context_Type {
  Prayer_Calculation_Method: number;
  Set_Prayer_Calculation_Method: (method: number) => void;
  Prayer_School: number;
  Set_Prayer_School: (school: number) => void;
  Prayer_Latitude_Method: number;
  Set_Prayer_Latitude_Method: (method: number) => void;
  Prayer_Time_Format: "12h" | "24h";
  Set_Prayer_Time_Format: (format: "12h" | "24h") => void;
  Prayer_Auto_Location: boolean;
  Set_Prayer_Auto_Location: (enabled: boolean) => void;
  Prayer_Saved_Location: Prayer_Location | null;
  Set_Prayer_Saved_Location: (location: Prayer_Location | null) => void;
}

interface Persisted_Prayer_Settings {
  Prayer_Calculation_Method: number;
  Prayer_School: number;
  Prayer_Latitude_Method: number;
  Prayer_Time_Format: "12h" | "24h";
  Prayer_Auto_Location: boolean;
  prayerSavedLocationCity: string;
  prayerSavedLocationCountry: string;
  prayerSavedLocationLat: number;
  prayerSavedLocationLng: number;
}

const App_Storage_Key = "App";
const App_Storage_Version = 1;
const Prayer_Settings_Key = App_Storage_Key;
const Default_Prayer_Settings: Persisted_Prayer_Settings = {
  Prayer_Calculation_Method: 2,
  Prayer_School: 0,
  Prayer_Latitude_Method: 3,
  Prayer_Time_Format: "12h",
  Prayer_Auto_Location: true,
  prayerSavedLocationCity: "",
  prayerSavedLocationCountry: "",
  prayerSavedLocationLat: 0,
  prayerSavedLocationLng: 0,
};

function Parse_Storage_Object(key: string): Record<string, any> {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function Is_Reading_Progress(value: unknown): value is Reading_Progress {
  if (!value || typeof value !== "object") return false;
  const progress = value as Record<string, unknown>;
  return (
    typeof progress.Last_Surah_ID === "number" && Number.isFinite(progress.Last_Surah_ID) &&
    typeof progress.Last_Ayah_ID === "number" && Number.isFinite(progress.Last_Ayah_ID) &&
    (progress.Last_Juz_ID === null || (typeof progress.Last_Juz_ID === "number" && Number.isFinite(progress.Last_Juz_ID))) &&
    (progress.Last_Page_ID === null || (typeof progress.Last_Page_ID === "number" && Number.isFinite(progress.Last_Page_ID)))
  );
}

function Load_Prayer_Settings(): Persisted_Prayer_Settings {
  const current = Parse_Storage_Object(Prayer_Settings_Key);
  const legacy = Parse_Storage_Object("app-Settings");
  return { ...Default_Prayer_Settings, ...legacy, ...current };
}

function Save_Prayer_Settings(settings: Persisted_Prayer_Settings) {
  try {
    const current = Parse_Storage_Object(Prayer_Settings_Key);
    localStorage.setItem(Prayer_Settings_Key, JSON.stringify({ ...current, ...settings }));
  } catch (error) {
    console.error("error saving App prayer settings:", error);
  }
}

interface App_State {
  Is_Authenticated: boolean;
  user: { firstName: string; email: string } | null;
  Interface_Language: string;
  Selected_Concept: string | null;
  Learning_Language: string | null;
  Introduction_Completed: boolean;
  courses: Course[];
  Reading_Progress: Reading_Progress | null;
  Selected_Reciter: string;
  Audio_Playback_Speed: number;
  Audio_Repeat_Mode: Audio_Repeat_Mode;
  Recall_Queue: Recall_Item[];
  Browse_Path: string[];
  Active_Recall: Active_Recall | null;
  Recall_Return_Path: string[] | null;
}

/* ============================================================================
   GECOMBINEERD CONTEXT TYPE
   ========================================================================== */

interface App_Context_Type extends App_State, Prayer_Context_Type {
  // App
  Available_Learning_Languages: string[];
  Active_Languages: string[];
  Inactive_Languages: string[];

  login: (email: string, password: string) => boolean;
  signup: (firstName: string, email: string, password: string) => boolean;
  logout: () => void;
  Set_Interface_Language: (lang: string) => void;
  Set_Selected_Concept: (concept: string) => void;
  Set_Learning_Language: (lang: string) => void;
  Complete_Introduction: () => void;
  Add_Course: (course: Course) => boolean;
  Set_Active_Course: (course: Course) => void;
  Remove_Course: (Course_Name: string) => void;

  // Reading Progress — functionele App-data, opgeslagen onder App Storage
  Set_Reading_Progress: (progress: Reading_Progress | null) => void;
  Set_Selected_Reciter: (reciter: string) => void;
  Set_Audio_Playback_Speed: (speed: number) => void;
  Set_Audio_Repeat_Mode: (mode: Audio_Repeat_Mode) => void;

  // Gedeeld (tijdelijke settings-sidebar state)
  Is_Settings_Sidebar_Open: boolean;
  Set_Settings_Sidebar_Open: (open: boolean) => void;

  Add_Recall_Item: (item: Recall_Item) => void;
  Remove_Recall_Item: (id: string) => void;
  Set_Browse_Path: (path: string[]) => void;
  Push_Browse: (segment: string) => void;
  Pop_Browse: () => void;
  Reset_Browse: () => void;
  Set_Active_Recall: (r: Active_Recall | null) => void;
  Set_Recall_Return_Path: (p: string[] | null) => void;

  Select_Mode: boolean;
  Set_Select_Mode: React.Dispatch<React.SetStateAction<boolean>>;
  selected: Set<string>;
  Set_Selected: React.Dispatch<React.SetStateAction<Set<string>>>;

  Filter_Open: boolean;
  Set_Filter_Open: (open: boolean) => void;
  Selected_Filter: Filter_Type;
  Set_Selected_Filter: (filter: Filter_Type) => void;

  filter: Filter_Type;
  setFilter: (filter: Filter_Type) => void;
}

const AppContext = createContext<App_Context_Type | null>(null);

function Use_App_State() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("Use_App must be inside App_Provider");
  return ctx;
}

/* ============================================================================
   DEFAULTS & STORAGE — App
   ========================================================================== */

const Default_State: App_State = {
  Is_Authenticated: false,
  user: null,
  Interface_Language: "English",
  Selected_Concept: "language",
  Learning_Language: null,
  Introduction_Completed: false,
  courses: [],
  Reading_Progress: null,
  Selected_Reciter: "Alafasy_128kbps",
  Audio_Playback_Speed: 1,
  Audio_Repeat_Mode: "none",
  Recall_Queue: [],
  Browse_Path: [],
  Active_Recall: null,
  Recall_Return_Path: null,
};

/* ============================================================================
   STATE INITIALISATIE — App (+ migratie van bestaande velden)
   ========================================================================== */

function Load_App_State(): App_State {
  const URL_Path = typeof window !== "undefined" ? URL_To_Browse_Path(window.location.pathname) : null;

  const legacy = Parse_Storage_Object("appState");
  const current = Parse_Storage_Object(App_Storage_Key);
  const parsed = { ...legacy, ...current };

  // Migratie van de vroegere losse localStorage-key naar App.Reading_Progress.
  let Legacy_Reading_Progress: Reading_Progress | null = null;
  try {
    const oldProgress = JSON.parse(localStorage.getItem("reading_progress") || "null");
    if (Is_Reading_Progress(oldProgress)) Legacy_Reading_Progress = oldProgress;
  } catch {
    Legacy_Reading_Progress = null;
  }

  if (Object.keys(parsed).length > 0 || Legacy_Reading_Progress !== null) {
    const {
      Version: _storageVersion,
      Prayer_Calculation_Method: _prayerMethod,
      Prayer_School: _prayerSchool,
      Prayer_Latitude_Method: _prayerLatitudeMethod,
      Prayer_Time_Format: _prayerTimeFormat,
      Prayer_Auto_Location: _prayerAutoLocation,
      prayerSavedLocationCity: _prayerCity,
      prayerSavedLocationCountry: _prayerCountry,
      prayerSavedLocationLat: _prayerLat,
      prayerSavedLocationLng: _prayerLng,
      streak, xp, lastPracticeDate,
      practiceScope, pathProgress, exerciseStats,
      Is_Settings_Sidebar_Open: _ignored,
      textSize: _textSize,
      High_Contrast: _highContrast,
      buttonCustomization: _buttons,
      ...clean
    } = parsed;

    const merged: App_State = {
      ...Default_State,
      ...clean,
      Selected_Concept: "language",
    };
    merged.courses = (merged.courses ?? []).filter((c: Course) => c.concept === "language");
    merged.Reading_Progress = Is_Reading_Progress(clean.Reading_Progress)
      ? clean.Reading_Progress
      : Legacy_Reading_Progress;
    merged.Selected_Reciter = typeof merged.Selected_Reciter === "string" && merged.Selected_Reciter.trim()
      ? merged.Selected_Reciter
      : Default_State.Selected_Reciter;
    merged.Audio_Playback_Speed = typeof merged.Audio_Playback_Speed === "number" && Number.isFinite(merged.Audio_Playback_Speed) && merged.Audio_Playback_Speed > 0
      ? merged.Audio_Playback_Speed
      : Default_State.Audio_Playback_Speed;
    merged.Audio_Repeat_Mode = ["none", "Surah", "page", "Ayah"].includes(merged.Audio_Repeat_Mode)
      ? merged.Audio_Repeat_Mode
      : Default_State.Audio_Repeat_Mode;
    merged.Recall_Queue = Array.isArray(merged.Recall_Queue) ? merged.Recall_Queue : [];
    merged.Browse_Path = URL_Path ?? (Array.isArray(merged.Browse_Path) ? merged.Browse_Path : []);
    merged.Active_Recall = merged.Active_Recall ?? null;
    merged.Recall_Return_Path = merged.Recall_Return_Path ?? null;
    return merged;
  }

  return {
    ...Default_State,
    ...(URL_Path ? { Browse_Path: URL_Path } : {}),
    Reading_Progress: Legacy_Reading_Progress,
  };
}

/* ============================================================================
   PROVIDER
   ========================================================================== */

function App_Provider_Content({ children }: { children: ReactNode }) {
  const Initial_Prayer_Settings = useMemo(() => Load_Prayer_Settings(), []);
  const [Prayer_Calculation_Method, Set_Prayer_Calculation_Method] = useState(Initial_Prayer_Settings.Prayer_Calculation_Method);
  const [Prayer_School, Set_Prayer_School] = useState(Initial_Prayer_Settings.Prayer_School);
  const [Prayer_Latitude_Method, Set_Prayer_Latitude_Method] = useState(Initial_Prayer_Settings.Prayer_Latitude_Method);
  const [Prayer_Time_Format, Set_Prayer_Time_Format] = useState<"12h" | "24h">(Initial_Prayer_Settings.Prayer_Time_Format);
  const [Prayer_Auto_Location, Set_Prayer_Auto_Location] = useState(Initial_Prayer_Settings.Prayer_Auto_Location);
  const [Prayer_Saved_Location, Set_Prayer_Saved_Location_State] = useState<Prayer_Location | null>(
    Initial_Prayer_Settings.prayerSavedLocationCity
      ? {
          city: Initial_Prayer_Settings.prayerSavedLocationCity,
          country: Initial_Prayer_Settings.prayerSavedLocationCountry,
          lat: Initial_Prayer_Settings.prayerSavedLocationLat,
          lng: Initial_Prayer_Settings.prayerSavedLocationLng,
        }
      : null
  );
  const Set_Prayer_Saved_Location = useCallback((location: Prayer_Location | null) => {
    Set_Prayer_Saved_Location_State(location);
  }, []);

  useEffect(() => {
    Save_Prayer_Settings({
      Prayer_Calculation_Method,
      Prayer_School,
      Prayer_Latitude_Method,
      Prayer_Time_Format,
      Prayer_Auto_Location,
      prayerSavedLocationCity: Prayer_Saved_Location?.city || "",
      prayerSavedLocationCountry: Prayer_Saved_Location?.country || "",
      prayerSavedLocationLat: Prayer_Saved_Location?.lat || 0,
      prayerSavedLocationLng: Prayer_Saved_Location?.lng || 0,
    });
  }, [Prayer_Calculation_Method, Prayer_School, Prayer_Latitude_Method, Prayer_Time_Format, Prayer_Auto_Location, Prayer_Saved_Location]);

  /* ---------------------------------------------------------------------- */
  /* App state                                                               */
  /* ---------------------------------------------------------------------- */
  const [state, setState] = useState<App_State>(() => Load_App_State());

  // Tijdelijke UI-state blijft in React en wordt niet in App Storage bewaard.
  const [Is_Settings_Sidebar_Open, Set_Settings_Sidebar_Open] = useState(false);

  const Current_Interface = state.Interface_Language;

  const Available_Learning_Languages = ALL_LANGUAGES.filter(
    (lang) => lang.toLowerCase() !== Current_Interface.toLowerCase()
  );

  // Alleen cursussen van de huidige app-taal EN het huidige concept
  // bepalen welke doeltalen al toegevoegd zijn.
  const Active_Languages = ALL_LANGUAGES.filter((lang) =>
    state.courses.some(
      (course) =>
        course.From_Language.toLowerCase() === Current_Interface.toLowerCase() &&
        course.concept === state.Selected_Concept &&
        course.To_Language.toLowerCase() === lang.toLowerCase()
    )
  );

  const Inactive_Languages = ALL_LANGUAGES.filter(
    (lang) =>
      !Active_Languages.some((al) => al.toLowerCase() === lang.toLowerCase()) &&
      lang.toLowerCase() !== Current_Interface.toLowerCase()
  );

  useEffect(() => {
    try {
      const current = Parse_Storage_Object(App_Storage_Key);
      localStorage.setItem(App_Storage_Key, JSON.stringify({ ...current, Version: App_Storage_Version, ...state }));
      // De oude losse key is na migratie niet meer nodig.
      if (localStorage.getItem("reading_progress") !== null) {
        localStorage.removeItem("reading_progress");
      }
    } catch (error) {
      console.error("error saving App state:", error);
    }
  }, [state]);

  useEffect(() => {
    const current = window.location.pathname.toLowerCase();
    const Is_Browse_Route = current === "/" || current.startsWith("/language") || current.startsWith("/chess");
    if (!Is_Browse_Route) return;

    const Next_URL = Browse_Path_To_Url(state.Browse_Path);
    if (window.location.pathname !== Next_URL) {
      window.history.pushState(null, "", Next_URL);
    }
  }, [state.Browse_Path]);

  useEffect(() => {
    const Handle_Pop_State = () => {
      const next = URL_To_Browse_Path(window.location.pathname);
      if (!next) return;
      setState((s) => (Same_Browse_Path(s.Browse_Path, next) ? s : { ...s, Browse_Path: next }));
    };
    window.addEventListener("popstate", Handle_Pop_State);
    return () => window.removeEventListener("popstate", Handle_Pop_State);
  }, []);

  const Set_Reading_Progress = useCallback((Reading_Progress: Reading_Progress | null) => {
    setState((s) => ({ ...s, Reading_Progress }));
  }, []);
  const Set_Selected_Reciter = useCallback((Selected_Reciter: string) => {
    setState((s) => ({ ...s, Selected_Reciter }));
  }, []);
  const Set_Audio_Playback_Speed = useCallback((Audio_Playback_Speed: number) => {
    if (!Number.isFinite(Audio_Playback_Speed) || Audio_Playback_Speed <= 0) return;
    setState((s) => ({ ...s, Audio_Playback_Speed }));
  }, []);
  const Set_Audio_Repeat_Mode = useCallback((Audio_Repeat_Mode: Audio_Repeat_Mode) => {
    setState((s) => ({ ...s, Audio_Repeat_Mode }));
  }, []);

  const Ensure_Course = (s: App_State, From_Language: string): App_State => {
    const To_Language =
      s.Learning_Language && s.Learning_Language.toLowerCase() !== From_Language.toLowerCase()
        ? s.Learning_Language
        : (ALL_LANGUAGES.find((l) => l.toLowerCase() !== From_Language.toLowerCase()) ?? "English");
    const course: Course = { From_Language, concept: "language", To_Language };
    const exists = s.courses.some(
      (c) =>
        c.From_Language.toLowerCase() === From_Language.toLowerCase() &&
        c.concept === "language" &&
        c.To_Language.toLowerCase() === To_Language.toLowerCase()
    );
    return {
      ...s,
      Learning_Language: To_Language,
      courses: exists ? s.courses : [...s.courses, course],
    };
  };

  const login = (email: string, password: string) => {
    if (email === "a@mail.com" && password === "A") {
      setState((s) =>
        Ensure_Course(
          { ...s, Is_Authenticated: true, user: { firstName: "Demo", email } },
          s.Interface_Language ?? "English"
        )
      );
      return true;
    }
    return false;
  };

  const signup = (firstName: string, email: string, _password: string) => {
    setState((s) =>
      Ensure_Course(
        { ...s, Is_Authenticated: true, user: { firstName, email } },
        s.Interface_Language ?? "English"
      )
    );
    return true;
  };

  const logout = () => {
    setState({ ...Default_State });
  };

  const Set_Interface_Language = (lang: string) =>
    setState((s) => {
      let Learning_Language = s.Learning_Language;
      if (Learning_Language?.toLowerCase() === lang.toLowerCase()) {
        const fallback = ALL_LANGUAGES.find((l) => l.toLowerCase() !== lang.toLowerCase()) ?? null;
        Learning_Language = fallback;
      }
      return { ...s, Interface_Language: lang, Learning_Language };
    });

  const Set_Selected_Concept = (concept: string) => setState((s) => ({ ...s, Selected_Concept: concept }));

  const Set_Learning_Language = (lang: string) => {
    setState((s) => {
      const course: Course = { From_Language: s.Interface_Language, concept: s.Selected_Concept!, To_Language: lang };
      const exists = s.courses.some(
        (c) =>
          c.From_Language.toLowerCase() === course.From_Language.toLowerCase() &&
          c.concept === course.concept &&
          c.To_Language.toLowerCase() === course.To_Language.toLowerCase()
      );
      const courses = exists ? s.courses : [...s.courses, course];
      return { ...s, Learning_Language: lang, courses };
    });
  };

  const Complete_Introduction = () => setState((s) => ({ ...s, Introduction_Completed: true }));

  const Add_Course = (course: Course): boolean => {
    const exists = state.courses.some(
      (c) =>
        c.From_Language.toLowerCase() === course.From_Language.toLowerCase() &&
        c.concept === course.concept &&
        c.To_Language.toLowerCase() === course.To_Language.toLowerCase()
    );
    if (exists) return false;
    setState((s) => ({
      ...s,
      courses: [...s.courses, course],
      Interface_Language: course.From_Language,
      Selected_Concept: course.concept,
      Learning_Language: course.To_Language,
    }));
    return true;
  };

  const Set_Active_Course = (course: Course) => {
    setState((s) => ({
      ...s,
      Interface_Language: course.From_Language,
      Selected_Concept: course.concept,
      Learning_Language: course.To_Language,
    }));
  };

  const Remove_Course = (Course_Name: string) => {
    setState((s) => {
      const Updated_Courses = s.courses.filter(
        (c) => c.concept !== "language" || c.To_Language.toLowerCase() !== Course_Name.toLowerCase()
      );

      let Learning_Language = s.Learning_Language;
      if (Learning_Language?.toLowerCase() === Course_Name.toLowerCase()) {
        const remaining = Updated_Courses.find((c) => c.concept === "language");
        Learning_Language = remaining ? remaining.To_Language : null;
      }

      return { ...s, courses: Updated_Courses, Learning_Language };
    });
  };

  const Add_Recall_Item = (item: Recall_Item) =>
    setState((s) => {
      const others = s.Recall_Queue.filter((r) => r.id !== item.id);
      return { ...s, Recall_Queue: [...others, item] };
    });

  const Remove_Recall_Item = (id: string) =>
    setState((s) => ({ ...s, Recall_Queue: s.Recall_Queue.filter((r) => r.id !== id) }));

  const Set_Browse_Path = (Browse_Path: string[]) => setState((s) => ({ ...s, Browse_Path }));
  const Push_Browse = (segment: string) => setState((s) => ({ ...s, Browse_Path: [...s.Browse_Path, segment] }));
  const Pop_Browse = () => setState((s) => ({ ...s, Browse_Path: s.Browse_Path.slice(0, -1) }));
  const Reset_Browse = () => setState((s) => ({ ...s, Browse_Path: [] }));
  const Set_Active_Recall = (Active_Recall: Active_Recall | null) => setState((s) => ({ ...s, Active_Recall }));
  const Set_Recall_Return_Path = (Recall_Return_Path: string[] | null) =>
    setState((s) => ({ ...s, Recall_Return_Path }));

  const [Select_Mode, Set_Select_Mode] = useState<boolean>(false);
  const [selected, Set_Selected] = useState<Set<string>>(new Set());

  const [Filter_Open, Set_Filter_Open] = useState(false);
  const [Selected_Filter, Set_Selected_Filter] = useState<Filter_Type>("all");

  /* ---------------------------------------------------------------------- */
  /* Context value                                                           */
  /* ---------------------------------------------------------------------- */

  return (
    <AppContext.Provider
      value={{
        // App state
        ...state,
        Available_Learning_Languages,
        Active_Languages,
        Inactive_Languages,

        Prayer_Calculation_Method, Set_Prayer_Calculation_Method,
        Prayer_School, Set_Prayer_School,
        Prayer_Latitude_Method, Set_Prayer_Latitude_Method,
        Prayer_Time_Format, Set_Prayer_Time_Format,
        Prayer_Auto_Location, Set_Prayer_Auto_Location,
        Prayer_Saved_Location, Set_Prayer_Saved_Location,

        // Reading Progress en Audio-voorkeuren (App Storage)
        Set_Reading_Progress,
        Set_Selected_Reciter,
        Set_Audio_Playback_Speed,
        Set_Audio_Repeat_Mode,

        // Tijdelijke UI-state
        Is_Settings_Sidebar_Open,
        Set_Settings_Sidebar_Open,

        // App acties
        Select_Mode, Set_Select_Mode,
        selected, Set_Selected,
        login, signup, logout, Set_Interface_Language, Set_Selected_Concept,
        Set_Learning_Language, Complete_Introduction, Add_Course, Set_Active_Course,
        Remove_Course,
        Add_Recall_Item, Remove_Recall_Item,
        Set_Browse_Path, Push_Browse, Pop_Browse, Reset_Browse,
        Set_Active_Recall, Set_Recall_Return_Path,
        Filter_Open, Set_Filter_Open,
        Selected_Filter, Set_Selected_Filter,
        filter: Selected_Filter,
        setFilter: Set_Selected_Filter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function App_Provider({ children }: { children: ReactNode }) {
  return (
    <App_Provider_Content>
      <Auth_Provider>
        <Audio_Provider>{children}</Audio_Provider>
      </Auth_Provider>
    </App_Provider_Content>
  );
}

/* ============================================================================
   AUTH — Auth Provider is in dit bestand gecentraliseerd.
   Authenticatiegegevens blijven door Supabase/Auth beheerd; wachtwoorden komen
   nooit in de centrale App Storage terecht.
   ========================================================================== */

interface Auth_Context_Type {
  User: User | null;
  session: Session | null;
  Is_Loading_Corpus_Data: boolean;
  Sign_In: (Email_Address_Input: string, Password_Val: string) => Promise<{ error: Error | null }>;
  Sign_Up: (
    Email_Address_Input: string,
    Password_Val: string,
    Display_Name: string,
    extra?: { User_Name?: string; first_name?: string; last_name?: string }
  ) => Promise<{ error: Error | null; Needs_Email_Confirmation?: boolean }>;
  Sign_Out: () => Promise<void>;
  Sign_In_As_Dummy: () => Promise<{ error: Error | null }>;
}

const Dummy_User_Key = "dummy-auth-User";
const Local_Signup_User_Key = "local-signup-User";
const Local_Password_Prefix = "local-auth-Password_Val:";

async function Digest_Local_Password(Email_Address_Input: string, Password_Val: string): Promise<string> {
  const input = `${Email_Address_Input.toLowerCase()}::${Password_Val}`;
  const bytes = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const Auth_Context = createContext<Auth_Context_Type | undefined>(undefined);

export function Auth_Provider({ children }: { children: ReactNode }) {
  const [User, Set_User] = useState<User | null>(null);
  const [session, Set_Session] = useState<Session | null>(null);
  const [Is_Loading_Corpus_Data, Set_Is_Loading] = useState(true);

  const Restore_Local_User = useCallback((): User | null => {
    try {
      const Raw_Storage_Data = localStorage.getItem(Local_Signup_User_Key) || localStorage.getItem(Dummy_User_Key);
      if (!Raw_Storage_Data) return null;
      return JSON.parse(Raw_Storage_Data) as User;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!Is_Supabase_Configured) {
      Set_User(Restore_Local_User());
      Set_Session(null);
      Set_Is_Loading(false);
      return;
    }

    let Mounted = true;
    const Release_Loading = window.setTimeout(() => {
      if (Mounted) {
        Set_User((current) => current ?? Restore_Local_User());
        Set_Is_Loading(false);
      }
    }, 2500);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!Mounted) return;
      Set_Session(nextSession);
      if (nextSession?.user) {
        try {
          localStorage.removeItem(Dummy_User_Key);
          localStorage.removeItem(Local_Signup_User_Key);
        } catch { /* ignore storage failures */ }
        Set_User(nextSession.user);
      } else {
        Set_User(Restore_Local_User());
      }
      Set_Is_Loading(false);
    });

    void supabase.auth.getSession().then(({ data: { session: restoredSession } }) => {
      if (!Mounted) return;
      Set_Session(restoredSession);
      Set_User(restoredSession?.user ?? Restore_Local_User());
      Set_Is_Loading(false);
    }).catch(() => {
      if (!Mounted) return;
      Set_User(Restore_Local_User());
      Set_Session(null);
      Set_Is_Loading(false);
    }).finally(() => window.clearTimeout(Release_Loading));

    return () => {
      Mounted = false;
      window.clearTimeout(Release_Loading);
      subscription.unsubscribe();
    };
  }, [Restore_Local_User]);

  const Sign_In_As_Dummy = useCallback(async () => {
    const dummy = {
      id: "dummy-User-0000",
      email: "guest@local.app",
      user_metadata: { display_name: "Guest" },
      app_metadata: { provider: "dummy" },
      aud: "authenticated",
      created_at: new Date().toISOString(),
    } as unknown as User;
    try {
      localStorage.removeItem(Local_Signup_User_Key);
      localStorage.setItem(Dummy_User_Key, JSON.stringify(dummy));
    } catch { /* ignore storage failures */ }
    Set_User(dummy);
    Set_Session(null);
    return { error: null };
  }, []);

  const Sign_In = useCallback(async (Email_Address_Input: string, Password_Val: string) => {
    try {
      if (!Is_Supabase_Configured) {
        const Raw_Storage_Data = localStorage.getItem(Local_Signup_User_Key);
        const Saved_Password = localStorage.getItem(`${Local_Password_Prefix}${Email_Address_Input.toLowerCase()}`);
        const Attempted_Password = await Digest_Local_Password(Email_Address_Input, Password_Val);
        if (!Raw_Storage_Data || Saved_Password !== Attempted_Password) {
          throw new Error("Invalid login credentials");
        }
        const Local_User = JSON.parse(Raw_Storage_Data) as User;
        Set_Session(null);
        Set_User(Local_User);
        return { error: null };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: Email_Address_Input,
        password: Password_Val,
      });
      if (error) throw error;
      try {
        localStorage.removeItem(Dummy_User_Key);
        localStorage.removeItem(Local_Signup_User_Key);
      } catch { /* ignore storage failures */ }
      Set_Session(data.session);
      Set_User(data.user);
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) };
    }
  }, []);

  const Sign_Up = useCallback(async (
    Email_Address_Input: string,
    Password_Val: string,
    Display_Name: string,
    extra?: { User_Name?: string; first_name?: string; last_name?: string }
  ) => {
    try {
      if (!Is_Supabase_Configured) {
        const Local_User = {
          id: `local-${crypto.randomUUID?.() ?? Date.now()}`,
          email: Email_Address_Input,
          user_metadata: {
            display_name: Display_Name || [extra?.first_name, extra?.last_name].filter(Boolean).join(" "),
            User_Name: extra?.User_Name,
            first_name: extra?.first_name,
            last_name: extra?.last_name,
          },
          app_metadata: { provider: "local" },
          aud: "authenticated",
          created_at: new Date().toISOString(),
        } as unknown as User;
        localStorage.setItem(Local_Signup_User_Key, JSON.stringify(Local_User));
        localStorage.setItem(
          `${Local_Password_Prefix}${Email_Address_Input.toLowerCase()}`,
          await Digest_Local_Password(Email_Address_Input, Password_Val)
        );
        Set_Session(null);
        Set_User(Local_User);
        return { error: null, Needs_Email_Confirmation: false };
      }

      const { data, error } = await supabase.auth.signUp({
        email: Email_Address_Input,
        password: Password_Val,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            display_name: Display_Name || [extra?.first_name, extra?.last_name].filter(Boolean).join(" "),
            User_Name: extra?.User_Name,
            first_name: extra?.first_name,
            last_name: extra?.last_name,
          },
        },
      });
      if (error) throw error;

      if (data.session) {
        try {
          localStorage.removeItem(Dummy_User_Key);
          localStorage.removeItem(Local_Signup_User_Key);
        } catch { /* ignore storage failures */ }
        Set_Session(data.session);
        Set_User(data.user);
        return { error: null, Needs_Email_Confirmation: false };
      }

      if (data.user) {
        try {
          localStorage.removeItem(Dummy_User_Key);
          localStorage.setItem(Local_Signup_User_Key, JSON.stringify(data.user));
        } catch { /* ignore storage failures */ }
        Set_Session(null);
        Set_User(data.user);
        return { error: null, Needs_Email_Confirmation: true };
      }

      return { error: new Error("Sign-up completed without returning a user") };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) };
    }
  }, []);

  const Sign_Out = useCallback(async () => {
    try {
      localStorage.removeItem(Dummy_User_Key);
      localStorage.removeItem(Local_Signup_User_Key);
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith(Local_Password_Prefix)) localStorage.removeItem(key);
      });
    } catch { /* ignore storage failures */ }
    if (Is_Supabase_Configured) {
      const { error } = await supabase.auth.signOut();
      if (error) console.error("error signing out:", error);
    }
    Set_User(null);
    Set_Session(null);
  }, []);

  const value = useMemo(() => ({
    User, session, Is_Loading_Corpus_Data, Sign_In, Sign_Up, Sign_Out, Sign_In_As_Dummy,
  }), [User, session, Is_Loading_Corpus_Data, Sign_In, Sign_Up, Sign_Out, Sign_In_As_Dummy]);

  return <Auth_Context.Provider value={value}>{children}</Auth_Context.Provider>;
}

function Use_Auth_State() {
  const context = useContext(Auth_Context);
  if (!context) throw new Error("Use_App must be used within App_Provider (Auth_Provider)");
  return context;
}


/* ============================================================================
   AUDIO — Audio Provider is gecentraliseerd in dit App-bestand.
   De persistente audiovoorkeuren (reciter/snelheid/herhaling) staan in App Storage.
   ========================================================================== */

type Playback_Mode_Type = 'Surah' | 'page' | 'Ayah';

interface Clip {
  Surah_ID: number;
  Start_Milliseconds: number;
  End_Milliseconds: number;
}

interface Audio_Context_Type {
  Is_Playing: boolean;
  Is_Loading_Corpus_Data: boolean;
  Current_Surah: number | null;
  Current_Page: number | null;
  Current_Ayah: { Surah_ID: number; Ayah_ID: number } | null;
  currentTime: number;
  Duration: number;
  Render_Progress: number;
  Playback_Mode: Playback_Mode_Type;
  Active_Ayah: number | null;
  Active_Kalimah: number | null;
  Play_Full_Surah: (Surah_Number: number) => void;
  Play_Page: (Page_Number: number) => void;
  Play_Ayah_Audio: (Surah_ID: number, Ayah_ID: number) => void;
  Toggle_Play_Pause: () => void;
  stop: () => void;
  seekTo: (Render_Progress: number) => void;
  setVolume: (Volume: number) => void;
  Repeat_Mode: 'none' | 'Surah' | 'page' | 'Ayah';
  Set_Repeat_Mode: (Mode: 'none' | 'Surah' | 'page' | 'Ayah') => void;
  Playback_Speed: number;
  Set_Playback_Speed: (Speed: number) => void;
}

const App_Audio_Context = createContext<Audio_Context_Type | undefined>(undefined);

// ============================================================================
// Network Fetch Client Handlers
// ============================================================================
async function Fetch_Quran_Corpus_From_Backend() {
  const response = await fetch("https://humble-lamp-v6xj65jprx7xc6pqv-8081.app.github.dev/api/Quran-Corpus");
  if (!response.ok) throw new Error("Failed to stream Quran Corpus database over the network");
  return response.json();
}

// ============================================================================
// In-Memory Parsing & Range Helpers
// ============================================================================
function Parse_Range(r: string): { start: number; end: number } {
  const [start, end] = r.split("-").map(Number);
  return { start, end };
}

function Parse_Client_Page_Segments(Page_Map_Entry: string | undefined): Array<{ Surah: number; Start_Ayah: number; End_Surah: number; End_Ayah: number }> | null {
  if (!Page_Map_Entry) return null;
  const Segments = Page_Map_Entry.split('|');
  const result: Array<{ Surah: number; Start_Ayah: number; End_Surah: number; End_Ayah: number }> = [];
  
  for (const Segment of Segments) {
    const [start, end] = Segment.split('-');
    if (!start || !end) continue;
    
    const [Start_Surah_Ayah] = start.split('.');
    const [Start_Surah, Start_Ayah] = Start_Surah_Ayah.split(':').map(Number);
    
    const [End_Surah_Ayah] = end.split('.');
    const [End_Surah, End_Ayah] = End_Surah_Ayah.split(':').map(Number);
    
    result.push({
      Surah: Start_Surah,
      Start_Ayah,
      End_Surah,
      End_Ayah
    });
  }
  return result.length > 0 ? result : null;
}

function Ayah_MS_Range(data: string[][], Ayah_Index_1: number): { start: number; end: number } | null {
  const Kalimaat = data[Ayah_Index_1 - 1];
  if (!Kalimaat || Kalimaat.length === 0) return null;
  const { start } = Parse_Range(Kalimaat[0]);
  const { end } = Parse_Range(Kalimaat[Kalimaat.length - 1]);
  return { start, end };
}

export function Audio_Provider({ children }: { children: ReactNode }) {
  const {
    Selected_Reciter,
    Audio_Playback_Speed: Playback_Speed,
    Set_Audio_Playback_Speed: Set_Playback_Speed,
    Audio_Repeat_Mode: Repeat_Mode,
    Set_Audio_Repeat_Mode: Set_Repeat_Mode,
  } = Use_App_State();

  // 🌟 Centralized React Query database pipeline
  const { data: Corpus } = useQuery<any>({
    queryKey: ["Quran_Corpus_Backend"],
    queryFn: Fetch_Quran_Corpus_From_Backend,
    staleTime: 1000 * 60 * 30, // 30 Minutes client cache validity
  });

  const [Is_Playing, Set_Is_Playing] = useState(false);
  const [Is_Loading_Corpus_Data, Set_Is_Loading] = useState(false);
  const [Current_Surah, Set_Current_Surah] = useState<number | null>(null);
  const [Current_Page, Set_Current_Page] = useState<number | null>(null);
  const [Current_Ayah, Set_Current_Ayah] = useState<{ Surah_ID: number; Ayah_ID: number } | null>(null);
  const [currentTime, Set_Current_Time] = useState(0);
  const [Duration, Set_Duration] = useState(0);
  const [Render_Progress, Set_Render_Progress] = useState(0);
  const [Playback_Mode, Set_Playback_Mode] = useState<Playback_Mode_Type>('Surah');
  const [Active_Ayah, Set_Active_Ayah] = useState<number | null>(null);
  const [Active_Kalimah, Set_Active_Kalimah] = useState<number | null>(null);

  const Audio_Reference = useRef<HTMLAudioElement | null>(null);
  const Playback_Mode_Reference = useRef<Playback_Mode_Type>('Surah');

  const Timestamps_Reference = useRef<Array<{ Ayah: number; Kalimah: number; start: number; end: number }> | null>(null);
  const Loaded_Surah_For_Timestamps_Reference = useRef<number | null>(null);
  const Ayah_Timestamps_Reference = useRef<string[] | null>(null);

  const Clip_Queue_Reference = useRef<Clip[]>([]);
  const Clip_Index_Reference = useRef<number>(0);
  const Stop_At_Ms_Reference = useRef<number | null>(null);
  const Pending_Seek_Ms_Ref = useRef<number | null>(null);
  const Advance_Or_Finish_Reference = useRef<() => void>(() => undefined);

  // ── Compute dynamic asset parameters directly from in-memory cache metadata ──
  const Get_Audio_File_URL = useCallback((Surah_ID: number, Reciter: string) => {
    return `https://everyayah.com/data/${Reciter}/${String(Surah_ID).padStart(3, '0')}.mp3`;
  }, []);

  const Get_Timestamps_From_Cache = useCallback((Surah_ID: number, Reciter: string) => {
    if (!Corpus?.audioTimestamps?.[Reciter]?.[Surah_ID]) return null;
    return Corpus.audioTimestamps[Reciter][Surah_ID] as string[][];
  }, [Corpus]);

  // ── Load flattened Kalimah timestamps for a Surah's full audio file ───────────
  const Load_Timestamps_For_Surah = useCallback((Surah_ID: number) => {
    Loaded_Surah_For_Timestamps_Reference.current = Surah_ID;
    const data = Get_Timestamps_From_Cache(Surah_ID, Selected_Reciter);
    
    if (Loaded_Surah_For_Timestamps_Reference.current !== Surah_ID) return;
    if (data) {
      const flat: Array<{ Ayah: number; Kalimah: number; start: number; end: number }> = [];
      for (let v = 0; v < data.length; v++) {
        const Kalimaat = data[v];
        for (let w = 0; w < Kalimaat.length; w++) {
          const { start, end } = Parse_Range(Kalimaat[w]);
          flat.push({ Ayah: v + 1, Kalimah: w, start, end });
        }
      }
      Timestamps_Reference.current = flat;
    } else {
      Timestamps_Reference.current = null;
    }
  }, [Selected_Reciter, Get_Timestamps_From_Cache]);

  // ── Main audio element setup ────────────────────────────────────────────────
  useEffect(() => {
    Audio_Reference.current = new Audio();
    Audio_Reference.current.preload = 'auto';

    const audio = Audio_Reference.current;

    const Handle_Time_Update = () => {
      const ct = audio.currentTime;
      Set_Current_Time(ct);
      if (audio.duration) {
        Set_Render_Progress((ct / audio.duration) * 100);
      }

      const ms = ct * 1000;

      if (Stop_At_Ms_Reference.current != null && ms >= Stop_At_Ms_Reference.current) {
        Advance_Or_Finish_Reference.current();
        return;
      }

      const Mode = Playback_Mode_Reference.current;
      if (Mode === 'Surah' || Mode === 'page') {
        const ts = Timestamps_Reference.current;
        if (ts && ts.length > 0) {
          let Found_Ayah: number | null = null;
          let Found_Kalimah: number | null = null;
          for (let i = 0; i < ts.length; i++) {
            const item = ts[i];
            if (ms >= item.start && ms < item.end) {
              Found_Ayah = item.Ayah;
              Found_Kalimah = item.Kalimah;
              break;
            }
          }
          Set_Active_Ayah(Found_Ayah);
          Set_Active_Kalimah(Found_Kalimah);
        }
      } else if (Mode === 'Ayah') {
        const ts = Ayah_Timestamps_Reference.current;
        if (ts && ts.length > 0) {
          let Found_Kalimah: number | null = null;
          for (let i = 0; i < ts.length; i++) {
            const { start, end } = Parse_Range(ts[i]);
            if (ms >= start && ms < end) {
              Found_Kalimah = i;
              break;
            }
          }
          Set_Active_Kalimah(Found_Kalimah);
        }
      } else {
        Set_Active_Ayah(null);
        Set_Active_Kalimah(null);
      }
    };

    const Handle_Loaded_Metadata = () => {
      if (Pending_Seek_Ms_Ref.current != null) {
        audio.currentTime = Pending_Seek_Ms_Ref.current / 1000;
        Pending_Seek_Ms_Ref.current = null;
      }
      Set_Duration(audio.duration);
      Set_Is_Loading(false);
    };

    const Handle_Error = (e: Event) => {
      console.error('Audio error:', e);
      Set_Is_Loading(false);
    };

    audio.addEventListener('timeupdate', Handle_Time_Update);
    audio.addEventListener('loadedmetadata', Handle_Loaded_Metadata);
    audio.addEventListener('error', Handle_Error);

    return () => {
      audio.removeEventListener('timeupdate', Handle_Time_Update);
      audio.removeEventListener('loadedmetadata', Handle_Loaded_Metadata);
      audio.removeEventListener('error', Handle_Error);
      audio.pause();
      audio.src = '';
    };
  }, []);

  // ── Load a Surah's audio file (Raw_Storage_Data, whole file, no clip bounds) ────────────
  const Load_And_Play = useCallback((Surah_ID: number, seekMs?: number, stopMs?: number) => {
    const audio = Audio_Reference.current;
    if (!audio) return;
    Set_Is_Loading(true);
    Set_Active_Ayah(null);
    Set_Active_Kalimah(null);
    Stop_At_Ms_Reference.current = stopMs ?? null;
    Pending_Seek_Ms_Ref.current = seekMs ?? null;

    const url = Get_Audio_File_URL(Surah_ID, Selected_Reciter);
    audio.src = url;
    audio.playbackRate = Playback_Speed;
    
    try {
      audio.play().then(() => {
        Set_Is_Playing(true);
      }).catch((error) => {
        console.error('Audio playback initialization failed:', error);
        Set_Is_Loading(false);
      });
    } catch (error) {
      console.error('Audio asset injection exception:', error);
      Set_Is_Loading(false);
    }
  }, [Selected_Reciter, Playback_Speed, Get_Audio_File_URL]);

  // ── Advance to next clip in queue, or finish (handles repeat) ──────────────
  const Advance_Or_Finish = useCallback(() => {
    const audio = Audio_Reference.current;
    if (!audio) return;

    const queue = Clip_Queue_Reference.current;
    const Next_Index = Clip_Index_Reference.current + 1;

    if (queue.length > 0 && Next_Index < queue.length) {
      Clip_Index_Reference.current = Next_Index;
      const clip = queue[Next_Index];
      if (clip.Surah_ID === Loaded_Surah_For_Timestamps_Reference.current && audio.src.includes(String(clip.Surah_ID))) {
        Stop_At_Ms_Reference.current = clip.End_Milliseconds;
        audio.currentTime = clip.Start_Milliseconds / 1000;
        audio.play().catch(err => console.error("Clip advance play error:", err));
      } else {
        Load_Timestamps_For_Surah(clip.Surah_ID);
        Load_And_Play(clip.Surah_ID, clip.Start_Milliseconds, clip.End_Milliseconds);
      }
      return;
    }

    const Mode = Playback_Mode_Reference.current;
    const Should_Repeat =
      (Mode === 'Surah' && Repeat_Mode === 'Surah') ||
      (Mode === 'page' && Repeat_Mode === 'page') ||
      (Mode === 'Ayah' && Repeat_Mode === 'Ayah');

    if (Should_Repeat && queue.length > 0) {
      Clip_Index_Reference.current = 0;
      const clip = queue[0];
      Stop_At_Ms_Reference.current = clip.End_Milliseconds;
      audio.currentTime = clip.Start_Milliseconds / 1000;
      audio.play().catch(err => console.error("Clip repeat play error:", err));
    } else if (Should_Repeat) {
      audio.currentTime = 0;
      audio.play().catch(err => console.error("Whole Loop play error:", err));
    } else {
      audio.pause();
      Set_Is_Playing(false);
      Set_Render_Progress(0);
      Set_Current_Time(0);
      Set_Active_Ayah(null);
      Set_Active_Kalimah(null);
    }
  }, [Load_And_Play, Load_Timestamps_For_Surah, Repeat_Mode]);

  useEffect(() => {
    Advance_Or_Finish_Reference.current = Advance_Or_Finish;
  }, [Advance_Or_Finish]);

  useEffect(() => {
    const audio = Audio_Reference.current;
    if (!audio) return;
    const Handle_Ended = () => Advance_Or_Finish();
    audio.addEventListener('ended', Handle_Ended);
    return () => audio.removeEventListener('ended', Handle_Ended);
  }, [Advance_Or_Finish]);

  // ── Play Full Surah ─────────────────────────────────────────────────────────
  const Play_Full_Surah = useCallback(async (Surah_Number: number) => {
    Playback_Mode_Reference.current = 'Surah';
    Set_Playback_Mode('Surah');
    Set_Current_Page(null);
    Set_Current_Ayah(null);
    Set_Current_Surah(Surah_Number);
    Clip_Queue_Reference.current = [];
    Clip_Index_Reference.current = 0;

    Load_Timestamps_For_Surah(Surah_Number);

    const Needs_Basmallah = Surah_Number !== 1 && Surah_Number !== 9;
    if (Needs_Basmallah) {
      try {
        const Basmallah_URL = Get_Audio_File_URL(1, Selected_Reciter);
        const Basmallah_Timestamps = Get_Timestamps_From_Cache(1, Selected_Reciter);
        const Range = Basmallah_Timestamps ? Ayah_MS_Range(Basmallah_Timestamps, 1) : null;
        if (Basmallah_URL && Range) {
          Set_Is_Loading(true);
          await new Promise<void>((resolve) => {
            const pre = new Audio(Basmallah_URL);
            pre.currentTime = Range.start / 1000;
            pre.playbackRate = Playback_Speed;
            const done = () => {
              pre.removeEventListener('timeupdate', onTime);
              pre.removeEventListener('ended', done);
              pre.removeEventListener('error', done);
              pre.pause();
              resolve();
            };
            const onTime = () => {
              if (pre.currentTime * 1000 >= Range.end) done();
            };
            pre.addEventListener('timeupdate', onTime);
            pre.addEventListener('ended', done);
            pre.addEventListener('error', done);
            pre.play().catch(done);
          });
        }
      } catch (e) {
        console.warn('Basmallah template audio exception skipped', e);
      }
    }

    Load_And_Play(Surah_Number);
  }, [Load_And_Play, Load_Timestamps_For_Surah, Selected_Reciter, Playback_Speed, Get_Audio_File_URL, Get_Timestamps_From_Cache]);

  // ── Play Page ──────────────────────────────────────────────────────────────
  const Play_Page = useCallback((Page_Number: number) => {
    Playback_Mode_Reference.current = 'page';
    Set_Playback_Mode('page');
    Set_Current_Surah(null);
    Set_Current_Ayah(null);
    Set_Current_Page(Page_Number);

    if (!Corpus?.pageMap) return;
    const Raw_Page_Data = Corpus.pageMap[Page_Number - 1];
    const Segments = Parse_Client_Page_Segments(Raw_Page_Data);
    
    if (!Segments || Segments.length === 0) {
      console.error(`No Segment array indices resolved for page ${Page_Number}`);
      Set_Is_Loading(false);
      return;
    }

    Set_Is_Loading(true);
    const clips: Clip[] = [];
    for (const seg of Segments) {
      const data = Get_Timestamps_From_Cache(seg.Surah, Selected_Reciter);
      if (!data) continue;
      const Start_Range = Ayah_MS_Range(data, seg.Start_Ayah);
      const End_Range = Ayah_MS_Range(data, seg.End_Ayah);
      if (!Start_Range || !End_Range) continue;
      clips.push({ Surah_ID: seg.Surah, Start_Milliseconds: Start_Range.start, End_Milliseconds: End_Range.end });
    }

    if (clips.length === 0) {
      console.error(`Could not match runtime geometry boundaries on page ${Page_Number}`);
      Set_Is_Loading(false);
      return;
    }

    Clip_Queue_Reference.current = clips;
    Clip_Index_Reference.current = 0;
    Load_Timestamps_For_Surah(clips[0].Surah_ID);
    Load_And_Play(clips[0].Surah_ID, clips[0].Start_Milliseconds, clips[0].End_Milliseconds);
  }, [Load_And_Play, Load_Timestamps_For_Surah, Selected_Reciter, Corpus, Get_Timestamps_From_Cache]);

  // ── Play a single Ayah ──────────────────────────────────────────────────────
  const Play_Ayah_Audio = useCallback((Surah_ID: number, Ayah_ID: number) => {
    Playback_Mode_Reference.current = 'Ayah';
    Set_Playback_Mode('Ayah');
    Set_Current_Surah(null);
    Set_Current_Page(null);
    Set_Current_Ayah({ Surah_ID, Ayah_ID });

    const data = Get_Timestamps_From_Cache(Surah_ID, Selected_Reciter);
    const Kalimaat = data?.[Ayah_ID - 1];
    Ayah_Timestamps_Reference.current = Kalimaat || null;

    if (!Kalimaat || Kalimaat.length === 0) {
      console.error(`Missing Segment coordinate maps for target Ayah ${Surah_ID}:${Ayah_ID}`);
      Set_Is_Loading(false);
      return;
    }

    const { start } = Parse_Range(Kalimaat[0]);
    const { end } = Parse_Range(Kalimaat[Kalimaat.length - 1]);

    Clip_Queue_Reference.current = [{ Surah_ID, Start_Milliseconds: start, End_Milliseconds: end }];
    Clip_Index_Reference.current = 0;
    Set_Active_Ayah(Ayah_ID);

    Load_And_Play(Surah_ID, start, end);
  }, [Load_And_Play, Selected_Reciter, Get_Timestamps_From_Cache]);

  const Toggle_Play_Pause = useCallback(() => {
    const audio = Audio_Reference.current;
    if (!audio) return;
    if (Is_Playing) {
      audio.pause();
      Set_Is_Playing(false);
    } else {
      audio.play().catch(err => console.error("Toggle play error:", err));
      Set_Is_Playing(true);
    }
  }, [Is_Playing]);

  const stop = useCallback(() => {
    const audio = Audio_Reference.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    }
    Set_Is_Playing(false);
    Set_Current_Surah(null);
    Set_Current_Page(null);
    Set_Current_Ayah(null);
    Set_Render_Progress(0);
    Set_Current_Time(0);
    Set_Duration(0);
    Set_Active_Ayah(null);
    Set_Active_Kalimah(null);
    Timestamps_Reference.current = null;
    Ayah_Timestamps_Reference.current = null;
    Loaded_Surah_For_Timestamps_Reference.current = null;
    Clip_Queue_Reference.current = [];
    Clip_Index_Reference.current = 0;
    Stop_At_Ms_Reference.current = null;
    Pending_Seek_Ms_Ref.current = null;
  }, []);

  const seekTo = useCallback((New_Progress: number) => {
    const audio = Audio_Reference.current;
    if (!audio || !audio.duration) return;

    const clip = Clip_Queue_Reference.current[Clip_Index_Reference.current];
    if (clip) {
      const span = clip.End_Milliseconds - clip.Start_Milliseconds;
      const Target_MS = clip.Start_Milliseconds + (New_Progress / 100) * span;
      audio.currentTime = Target_MS / 1000;
    } else {
      audio.currentTime = (New_Progress / 100) * audio.duration;
    }
    Set_Render_Progress(New_Progress);
  }, []);

  const setVolume = useCallback((Volume: number) => {
    if (Audio_Reference.current) {
      Audio_Reference.current.volume = Math.max(0, Math.min(1, Volume / 100));
    }
  }, []);

  useEffect(() => {
    if (Audio_Reference.current) {
      Audio_Reference.current.playbackRate = Playback_Speed;
    }
  }, [Playback_Speed]);

  const Context_Value = useMemo(() => ({
    Is_Playing,
    Is_Loading_Corpus_Data,
    Current_Surah,
    Current_Page,
    Current_Ayah,
    currentTime,
    Duration,
    Render_Progress,
    Playback_Mode,
    Active_Ayah,
    Active_Kalimah,
    Play_Full_Surah,
    Play_Page,
    Play_Ayah_Audio,
    Toggle_Play_Pause,
    stop,
    seekTo,
    setVolume,
    Repeat_Mode,
    Set_Repeat_Mode,
    Playback_Speed,
    Set_Playback_Speed,
  }), [
    Is_Playing, Is_Loading_Corpus_Data, Current_Surah, Current_Page, Current_Ayah,
    currentTime, Duration, Render_Progress, Playback_Mode,
    Active_Ayah, Active_Kalimah,
    Play_Full_Surah, Play_Page, Play_Ayah_Audio, Toggle_Play_Pause, stop,
    seekTo, setVolume, Repeat_Mode, Playback_Speed,
  ]);

  return (
    <App_Audio_Context.Provider value={Context_Value}>
      {children}
    </App_Audio_Context.Provider>
  );
}

function Use_Audio_State() {
  const context = useContext(App_Audio_Context);
  if (context === undefined) {
    throw new Error('Use_App must be used within App_Provider (Audio_Provider)');
  }
  return context;
}

/**
 * Publieke gecombineerde hook voor App-, Auth- en Audio-functionaliteit.
 * Alle drie de providers worden centraal door App_Provider gemount.
 */
export function Use_App() {
  const App = Use_App_State();
  const Auth = Use_Auth_State();
  const Audio = Use_Audio_State();

  // Audio's Is_Loading_Corpus_Data krijgt bewust voorrang op Auth's gelijknamige
  // statusveld; beide oorspronkelijke contexten blijven intern ongewijzigd.
  return {
    ...App,
    ...Auth,
    ...Audio,
  };
}
