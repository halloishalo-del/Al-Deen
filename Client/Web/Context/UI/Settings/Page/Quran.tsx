// UI/Settings/Page/Quran.tsx
// Quran-context, types en opslag. Gebedstijden blijven in App.tsx.
import React, { createContext, useContext, useMemo, useState, useEffect, useCallback, type ReactNode } from "react";
import { UI_STORAGE_KEY } from "../../Storage";

export type Quran_Font_Family = "Uthmani" | "Uthmani_V1" | "Uthmani_V2" | "Uthmani_V4" | "IndoPak";
export type Quran_Layout = "Ayah" | "page";

// Transliterator types (includes "None" option) - for TRANSLITERATION only
export type Transliterator_Type = "None" | "Standard" | "Academic" | "Phonetic" | "KingFahd";

// Interface for API Translation objects
export interface Mudkhal_Qaimat_At_Tarjamah {
  id: string;
  name: string;
  Language: string;
  Edition_Name: string;
}

export interface Hifz_Progress {
  Completed_Kalimaat: Set<string>; // keys: `${SurahId}:${Ayah}:${Kalimah_Index}`
  Mark_Kalimah_Completed: (SurahId: number, Ayah: number, Kalimah_Index: number) => void;
  Unmark_Kalimah_Completed: (SurahId: number, Ayah: number, Kalimah_Index: number) => void;
  Is_Kalimah_Completed: (SurahId: number, Ayah: number, Kalimah_Index: number) => boolean;
  Is_Ayah_Completed: (SurahId: number, Ayah: number, Total_Kalimaat: number) => boolean;
  Reset_Kalimah: (SurahId: number, Ayah: number, Kalimah_Index: number) => void;
  Reset_Ayah: (SurahId: number, Ayah: number) => void;
  Reset_Surah: (SurahId: number) => void;
  Reset_All: () => void;
}


// Alles van de Quran-kant, ZONDER de gedeelde velden (theme, High_Contrast, settings-sidebar)
export interface Quran_Context_Type {
  Is_Search_Sidebar_Open: boolean;
  Set_Search_Sidebar_Open: (Open: boolean) => void;
  Is_Quran_Nav_Sidebar_Open: boolean;
  Set_Quran_Nav_Sidebar_Open: (Open: boolean) => void;
  layout: Quran_Layout;
  Set_Layout: (layout: Quran_Layout) => void;
  Current_Language: string;
  Set_Current_Language: (Language: string) => void;
  Quran_Font: Quran_Font_Family;
  Set_Quran_Font: (font: Quran_Font_Family) => void;
  fontSize: number;
  Set_Font_Size: (size: number) => void;
  Translation_Font_Size: number;
  Set_Translation_Font_Size: (size: number) => void;

  Reading_Idle_Timeout: number;
  Set_Reading_Idle_Timeout: (Timeout: number) => void;
  Reading_Save_Interval: number;
  Set_Reading_Save_Interval: (interval: number) => void;
  Reading_Tracking_Enabled: boolean;
  Set_Reading_Tracking_Enabled: (enabled: boolean) => void;


  // Per-Kalimah Settings
  Hover_Translation: string;
  Set_Hover_Translation: (value: string) => void;
  Hover_Translation_Size: number;
  Set_Hover_Translation_Size: (size: number) => void;
  Hover_Transliteration: Transliterator_Type;
  Set_Hover_Transliteration: (value: Transliterator_Type) => void;
  Hover_Transliteration_Size: number;
  Set_Hover_Transliteration_Size: (size: number) => void;
  Hover_Recitation: boolean;
  Set_Hover_Recitation: (enabled: boolean) => void;
  Inline_Translation: string;
  Set_Inline_Translation: (value: string) => void;
  Inline_Translation_Size: number;
  Set_Inline_Translation_Size: (size: number) => void;
  Inline_Transliteration: Transliterator_Type;
  Set_Inline_Transliteration: (value: Transliterator_Type) => void;
  Inline_Transliteration_Size: number;
  Set_Inline_Transliteration_Size: (size: number) => void;

  // Ayah-Level Settings
  Ayah_Translation: boolean;
  Set_Ayah_Translation: (enabled: boolean) => void;
  Auto_Scroll_During_Playback: boolean;
  Set_Auto_Scroll_During_Playback: (enabled: boolean) => void;
  Selected_Translations: string[];
  Set_Selected_Translations: (Translations: string[]) => void;
  Show_Arabic_Text: boolean;
  Set_Show_Arabic_Text: (show: boolean) => void;
  Selected_Reciter: string;
  Set_Selected_Reciter: (Reciter: string) => void;
  Selected_Translator: string;
  Set_Selected_Translator: (translator: string) => void;

  // Translation catalog (from API) + User-managed Active Translation IDs
  Available_Translations: Mudkhal_Qaimat_At_Tarjamah[];
  Set_Available_Translations: React.Dispatch<React.SetStateAction<Mudkhal_Qaimat_At_Tarjamah[]>>;
  Active_Translation_IDs: string[];
  Set_Active_Translation_IDs: React.Dispatch<React.SetStateAction<string[]>>;
  Toggle_Translation: (id: string) => void;

  // Hadith Settings - General
  Show_Hadith_Translation: boolean;
  Set_Show_Hadith_Translation: (enabled: boolean) => void;
  Show_Hadith_Transliteration: boolean;
  Set_Show_Hadith_Transliteration: (enabled: boolean) => void;

  // Hadith Settings - Inline
  Show_Hadith_Inline_Translation: boolean;
  Set_Show_Hadith_Inline_Translation: (enabled: boolean) => void;
  Show_Hadith_Inline_Transliteration: boolean;
  Set_Show_Hadith_Inline_Transliteration: (enabled: boolean) => void;

  // Hadith Settings - Hover
  Show_Hadith_Hover_Translation: boolean;
  Set_Show_Hadith_Hover_Translation: (enabled: boolean) => void;
  Show_Hadith_Hover_Transliteration: boolean;
  Set_Show_Hadith_Hover_Transliteration: (enabled: boolean) => void;

  // Hadith Settings - Selected Editions
  Selected_Hadith_Translation_Edition: string;
  Set_Selected_Hadith_Translation_Edition: (v: string) => void;
  Selected_Hadith_Transliteration_Edition: string;
  Set_Selected_Hadith_Transliteration_Edition: (v: string) => void;
  Selected_Hadith_Inline_Translation_Edition: string;
  Set_Selected_Hadith_Inline_Translation_Edition: (v: string) => void;
  Selected_Hadith_Inline_Transliteration_Edition: string;
  Set_Selected_Hadith_Inline_Transliteration_Edition: (v: string) => void;
  Selected_Hadith_Hover_Translation_Edition: string;
  Set_Selected_Hadith_Hover_Translation_Edition: (v: string) => void;
  Selected_Hadith_Hover_Transliteration_Edition: string;
  Set_Selected_Hadith_Hover_Transliteration_Edition: (v: string) => void;

  // Hadith font sizes
  Hadith_Arabic_Font_Size: number;
  Set_Hadith_Arabic_Font_Size: (size: number) => void;
  Hadith_Translation_Font_Size: number;
  Set_Hadith_Translation_Font_Size: (size: number) => void;
  Hadith_Transliteration_Font_Size: number;
  Set_Hadith_Transliteration_Font_Size: (size: number) => void;
  Hadith_Inline_Translation_Font_Size: number;
  Set_Hadith_Inline_Translation_Font_Size: (size: number) => void;
  Hadith_Inline_Transliteration_Font_Size: number;
  Set_Hadith_Inline_Transliteration_Font_Size: (size: number) => void;

  // Dua Settings - General
  Show_Dua_Translation: boolean;
  Set_Show_Dua_Translation: (enabled: boolean) => void;
  Show_Dua_Transliteration: boolean;
  Set_Show_Dua_Transliteration: (enabled: boolean) => void;

  // Dua Settings - Inline
  Show_Dua_Inline_Translation: boolean;
  Set_Show_Dua_Inline_Translation: (enabled: boolean) => void;
  Show_Dua_Inline_Transliteration: boolean;
  Set_Show_Dua_Inline_Transliteration: (enabled: boolean) => void;

  // Dua Settings - Hover
  Show_Dua_Hover_Translation: boolean;
  Set_Show_Dua_Hover_Translation: (enabled: boolean) => void;
  Show_Dua_Hover_Transliteration: boolean;
  Set_Show_Dua_Hover_Transliteration: (enabled: boolean) => void;

  // Dua font sizes
  Dua_Arabic_Font_Size: number;
  Set_Dua_Arabic_Font_Size: (size: number) => void;
  Dua_Translation_Font_Size: number;
  Set_Dua_Translation_Font_Size: (size: number) => void;
  Dua_Transliteration_Font_Size: number;
  Set_Dua_Transliteration_Font_Size: (size: number) => void;
  Dua_Inline_Translation_Font_Size: number;
  Set_Dua_Inline_Translation_Font_Size: (size: number) => void;
  Dua_Inline_Transliteration_Font_Size: number;
  Set_Dua_Inline_Transliteration_Font_Size: (size: number) => void;

  // Transliteration Settings (Ayah Level)
  Transliteration_Size: number;
  Set_Transliteration_Size: (size: number) => void;
  Selected_Ayah_Transliterator: Transliterator_Type;
  Set_Selected_Ayah_Transliterator: (transliterator: Transliterator_Type) => void;

  // Surah Info Settings
  Surah_Info_Provider: string;
  Set_Surah_Info_Provider: (provider: string) => void;
  Surah_Info_Text_Size: number;
  Set_Surah_Info_Text_Size: (size: number) => void;

  // Tafsir Settings
  Tafsir_Provider: string;
  Set_Tafsir_Provider: (provider: string) => void;
  Tafsir_Text_Size: number;
  Set_Tafsir_Text_Size: (size: number) => void;

  Hide_Ayaat: boolean;
  Set_Hide_Ayaat: (value: boolean) => void;
  Hide_Verse_Markers: boolean;
  Set_Hide_Ayah_Markers: (value: boolean) => void;
  Record_Audio_Enabled: boolean;
  Set_Record_Audio_Enabled: (value: boolean) => void;
  Hifz: Hifz_Progress;
}

/* ============================================================================
   QURAN STORAGE
   ========================================================================== */

// Quran data is stored as a section inside the central UI storage object.
export const Storage_Key = UI_STORAGE_KEY;
const Legacy_Quran_Settings_Key = "app-Settings";
const Legacy_Active_Translations_Key = "quran_active_translation_ids";
const Legacy_Hifz_Key = "hifz_progress";

type Quran_Storage_Data = {
  Settings?: Record<string, unknown>;
  quran_active_translation_ids?: string[];
  hifz_progress?: string[];
};

function Read_UI_Storage(): Record<string, unknown> {
  try {
    const Raw = localStorage.getItem(UI_STORAGE_KEY);
    return Raw ? JSON.parse(Raw) : {};
  } catch {
    return {};
  }
}

function Read_Quran_Storage(): Quran_Storage_Data {
  const Root = Read_UI_Storage();
  const Theme = Root.Theme && typeof Root.Theme === "object"
    ? Root.Theme as Record<string, unknown>
    : undefined;

  if (Theme && (Theme.Light || Theme.Dark)) {
    const Light = Theme.Light && typeof Theme.Light === "object"
      ? Theme.Light as Record<string, unknown>
      : {};
    const Dark = Theme.Dark && typeof Theme.Dark === "object"
      ? Theme.Dark as Record<string, unknown>
      : {};
    const Light_Page = Light.Page && typeof Light.Page === "object"
      ? Light.Page as Record<string, unknown>
      : {};
    const Dark_Page = Dark.Page && typeof Dark.Page === "object"
      ? Dark.Page as Record<string, unknown>
      : {};
    const Light_Quran = Light_Page.Quran && typeof Light_Page.Quran === "object"
      ? Light_Page.Quran as Quran_Storage_Data
      : {};
    const Dark_Quran = Dark_Page.Quran && typeof Dark_Page.Quran === "object"
      ? Dark_Page.Quran as Quran_Storage_Data
      : {};
    const Legacy_Quran = Root.Quran && typeof Root.Quran === "object"
      ? Root.Quran as Quran_Storage_Data
      : {};
    return { ...Legacy_Quran, ...Dark_Quran, ...Light_Quran };
  }

  return Root.Quran && typeof Root.Quran === "object"
    ? Root.Quran as Quran_Storage_Data
    : {};
}

function Update_Quran_Storage(Update: Partial<Quran_Storage_Data>) {
  try {
    const Root = Read_UI_Storage();
    const Theme = Root.Theme && typeof Root.Theme === "object"
      ? Root.Theme as Record<string, unknown>
      : undefined;

    // Keep older flat storage compatible until the central storage migration
    // writes the new nested structure. Once nested, Quran data is mirrored in
    // both color modes so the requested Light/Dark Page.Quran branches remain
    // complete while Quran preferences are still shared.
    if (Theme && (Theme.Light || Theme.Dark)) {
      const Updated_Root = { ...Root };
      delete Updated_Root.Quran;

      const Update_Mode = (Value: unknown) => {
        const Mode = Value && typeof Value === "object"
          ? Value as Record<string, unknown>
          : {};
        const Page = Mode.Page && typeof Mode.Page === "object"
          ? Mode.Page as Record<string, unknown>
          : {};
        const Quran = Page.Quran && typeof Page.Quran === "object"
          ? Page.Quran as Quran_Storage_Data
          : {};
        return {
          ...Mode,
          Page: { ...Page, Quran: { ...Quran, ...Update } },
        };
      };

      localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({
        ...Updated_Root,
        Theme: {
          ...Theme,
          Light: Update_Mode(Theme.Light),
          Dark: Update_Mode(Theme.Dark),
        },
      }));
      return;
    }

    const Quran = Root.Quran && typeof Root.Quran === "object"
      ? Root.Quran as Quran_Storage_Data
      : {};
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ ...Root, Quran: { ...Quran, ...Update } }));
  } catch (error) {
    console.error("Could not save Quran data in UI storage:", error);
  }
}

// Let op: theme en High_Contrast zitten niet meer hier, die staan in de gedeelde app-state.
export interface Persisted_Settings {
  Current_Language: string;
  layout: Quran_Layout;
  Quran_Font: Quran_Font_Family;
  fontSize: number;
  Translation_Font_Size: number;
  // Per-Kalimah Settings
  Hover_Translation: string;
  Hover_Translation_Size: number;
  Hover_Transliteration: Transliterator_Type;
  Hover_Transliteration_Size: number;
  Hover_Recitation: boolean;
  Inline_Translation: string;
  Inline_Translation_Size: number;
  Inline_Transliteration: Transliterator_Type;
  Inline_Transliteration_Size: number;
  // Ayah-Level Settings
  Ayah_Translation: boolean;
  Auto_Scroll_During_Playback: boolean;
  Show_Arabic_Text: boolean;
  Selected_Reciter: string;
  Selected_Translator: string;
  // Hadith Settings - Toggles
  Show_Hadith_Translation: boolean;
  Show_Hadith_Transliteration: boolean;
  Show_Hadith_Inline_Translation: boolean;
  Show_Hadith_Inline_Transliteration: boolean;
  Show_Hadith_Hover_Translation: boolean;
  Show_Hadith_Hover_Transliteration: boolean;
  // Hadith Settings - Selected Editions
  Selected_Hadith_Translation_Edition: string;
  Selected_Hadith_Transliteration_Edition: string;
  Selected_Hadith_Inline_Translation_Edition: string;
  Selected_Hadith_Inline_Transliteration_Edition: string;
  Selected_Hadith_Hover_Translation_Edition: string;
  Selected_Hadith_Hover_Transliteration_Edition: string;
  // Hadith font sizes
  Hadith_Arabic_Font_Size: number;
  Hadith_Translation_Font_Size: number;
  Hadith_Transliteration_Font_Size: number;
  Hadith_Inline_Translation_Font_Size: number;
  Hadith_Inline_Transliteration_Font_Size: number;
  // Dua Settings
  Show_Dua_Translation: boolean;
  Show_Dua_Transliteration: boolean;
  Show_Dua_Inline_Translation: boolean;
  Show_Dua_Inline_Transliteration: boolean;
  Show_Dua_Hover_Translation: boolean;
  Show_Dua_Hover_Transliteration: boolean;
  Dua_Arabic_Font_Size: number;
  Dua_Translation_Font_Size: number;
  Dua_Transliteration_Font_Size: number;
  Dua_Inline_Translation_Font_Size: number;
  Dua_Inline_Transliteration_Font_Size: number;
  // Transliteration Settings (Ayah Level)
  Transliteration_Size: number;
  Selected_Ayah_Transliterator: Transliterator_Type;

  Hide_Ayaat: boolean;
  Hide_Verse_Markers: boolean;
  Record_Audio_Enabled: boolean;

  // Tafsir Settings
  Tafsir_Provider: string;
  Tafsir_Text_Size: number;

  // Surah Info
  Surah_Info_Provider: string;
  Surah_Info_Text_Size: number;

  Reading_Idle_Timeout: number;
  Reading_Save_Interval: number;
  Reading_Tracking_Enabled: boolean;
}

export const Defaults: Persisted_Settings = {
  Current_Language: "en",
  layout: "Ayah",
  Quran_Font: "Uthmani",
  fontSize: 5,
  Translation_Font_Size: 3,
  // Per-Kalimah defaults
  Hover_Translation: "Direct",
  Hover_Translation_Size: 3,
  Hover_Transliteration: "None",
  Hover_Transliteration_Size: 3,
  Hover_Recitation: true,
  Inline_Translation: "None",
  Inline_Translation_Size: 3,
  Inline_Transliteration: "None",
  Inline_Transliteration_Size: 3,
  // Ayah-Level defaults
  Ayah_Translation: true,
  Auto_Scroll_During_Playback: true,
  Show_Arabic_Text: true,
  Selected_Reciter: "Mishary_Rashid_Alafasy",
  Selected_Translator: "Direct",
  // Hadith defaults - Toggles
  Show_Hadith_Translation: true,
  Show_Hadith_Transliteration: false,
  Show_Hadith_Inline_Translation: false,
  Show_Hadith_Inline_Transliteration: false,
  Show_Hadith_Hover_Translation: true,
  Show_Hadith_Hover_Transliteration: true,
  // Hadith defaults - Selected Editions
  Selected_Hadith_Translation_Edition: "English",
  Selected_Hadith_Transliteration_Edition: "",
  Selected_Hadith_Inline_Translation_Edition: "",
  Selected_Hadith_Inline_Transliteration_Edition: "",
  Selected_Hadith_Hover_Translation_Edition: "",
  Selected_Hadith_Hover_Transliteration_Edition: "",
  // Hadith font sizes
  Hadith_Arabic_Font_Size: 7,
  Hadith_Translation_Font_Size: 7,
  Hadith_Transliteration_Font_Size: 7,
  Hadith_Inline_Translation_Font_Size: 2,
  Hadith_Inline_Transliteration_Font_Size: 2,
  // Dua defaults
  Show_Dua_Translation: true,
  Show_Dua_Transliteration: false,
  Show_Dua_Inline_Translation: true,
  Show_Dua_Inline_Transliteration: false,
  Show_Dua_Hover_Translation: false,
  Show_Dua_Hover_Transliteration: false,
  Dua_Arabic_Font_Size: 5,
  Dua_Translation_Font_Size: 3,
  Dua_Transliteration_Font_Size: 3,
  Dua_Inline_Translation_Font_Size: 2,
  Dua_Inline_Transliteration_Font_Size: 2,
  // Transliteration defaults
  Transliteration_Size: 3,
  Selected_Ayah_Transliterator: "None",
  // Surah Info
  Surah_Info_Provider: "Ibn-Ashur",
  Surah_Info_Text_Size: 3,
  // Tafsir
  Tafsir_Provider: "Ibn-Kathir",
  Tafsir_Text_Size: 3,

  Hide_Ayaat: false,
  Hide_Verse_Markers: false,
  Record_Audio_Enabled: false,

  Reading_Idle_Timeout: 60, // seconden
  Reading_Save_Interval: 10, // seconden
  Reading_Tracking_Enabled: true,
};


export function Load_Settings(): Persisted_Settings {
  try {
    const Quran = Read_Quran_Storage();
    if (Quran.Settings) return { ...Defaults, ...Quran.Settings };
    // One-time compatibility migration from the old Quran settings key.
    const Legacy = localStorage.getItem(Legacy_Quran_Settings_Key);
    if (Legacy) {
      const Parsed = JSON.parse(Legacy);
      Update_Quran_Storage({ Settings: Parsed });
      return { ...Defaults, ...Parsed };
    }
  } catch {}
  return Defaults;
}

export function Save_Settings(s: Persisted_Settings) {
  try {
    Update_Quran_Storage({ Settings: s as unknown as Record<string, unknown> });
  } catch {}
}

export function Load_Active_Translation_IDs(): string[] {
  try {
    const Current = Read_Quran_Storage().quran_active_translation_ids;
    if (Array.isArray(Current)) return Current;
    // One-time compatibility migration from the former standalone key.
    const Legacy = localStorage.getItem(Legacy_Active_Translations_Key);
    if (!Legacy) return [];
    const Parsed = JSON.parse(Legacy);
    const IDs = Array.isArray(Parsed) ? Parsed : [];
    Update_Quran_Storage({ quran_active_translation_ids: IDs });
    return IDs;
  } catch {
    return [];
  }
}

/* ============================================================================
   QURAN CONTEXT / PROVIDER
   ========================================================================== */

const Quran_Context = createContext<Quran_Context_Type | null>(null);

export function Use_Quran() {
  const context = useContext(Quran_Context);
  if (!context) throw new Error("Use_Quran must be used inside Quran_Provider");
  return context;
}

export function Quran_Provider({ children }: { children: ReactNode }) {
  /* ---------------------------------------------------------------------- */
  /* Quran-app state                                                         */
  /* ---------------------------------------------------------------------- */
  const initial = useMemo(() => Load_Settings(), []);

  const [Is_Search_Sidebar_Open, Set_Search_Sidebar_Open] = useState(false);
  const [Is_Quran_Nav_Sidebar_Open, Set_Quran_Nav_Sidebar_Open] = useState(false);

  const [layout, Set_Layout] = useState<Quran_Layout>(initial.layout);
  const [Current_Language, Set_Current_Language] = useState(initial.Current_Language);
  const [Quran_Font, Set_Quran_Font] = useState<Quran_Font_Family>(initial.Quran_Font);
  const [fontSize, Set_Font_Size] = useState(initial.fontSize);
  const [Translation_Font_Size, Set_Translation_Font_Size] = useState(initial.Translation_Font_Size);


  // Per-Kalimah Settings
  const [Hover_Translation, Set_Hover_Translation] = useState<string>(initial.Hover_Translation);
  const [Hover_Translation_Size, Set_Hover_Translation_Size] = useState(initial.Hover_Translation_Size);
  const [Hover_Transliteration, Set_Hover_Transliteration] = useState<Transliterator_Type>(initial.Hover_Transliteration);
  const [Hover_Transliteration_Size, Set_Hover_Transliteration_Size] = useState(initial.Hover_Transliteration_Size);
  const [Hover_Recitation, Set_Hover_Recitation] = useState(initial.Hover_Recitation);
  const [Inline_Translation, Set_Inline_Translation] = useState<string>(initial.Inline_Translation);
  const [Inline_Translation_Size, Set_Inline_Translation_Size] = useState(initial.Inline_Translation_Size);
  const [Inline_Transliteration, Set_Inline_Transliteration] = useState<Transliterator_Type>(initial.Inline_Transliteration);
  const [Inline_Transliteration_Size, Set_Inline_Transliteration_Size] = useState(initial.Inline_Transliteration_Size);

  // Ayah-Level Settings
  const [Ayah_Translation, Set_Ayah_Translation] = useState(initial.Ayah_Translation);
  const [Auto_Scroll_During_Playback, Set_Auto_Scroll_During_Playback] = useState(initial.Auto_Scroll_During_Playback);
  const [Selected_Translations, Set_Selected_Translations] = useState<string[]>(["Translation"]);
  const [Show_Arabic_Text, Set_Show_Arabic_Text] = useState(initial.Show_Arabic_Text);
  const [Selected_Reciter, Set_Selected_Reciter] = useState(initial.Selected_Reciter);
  const [Selected_Translator, Set_Selected_Translator] = useState(initial.Selected_Translator);

  // Translation catalog (from API) + Active Translation IDs
  const [Available_Translations, Set_Available_Translations] = useState<Mudkhal_Qaimat_At_Tarjamah[]>([]);
  const [Active_Translation_IDs, Set_Active_Translation_IDs] = useState<string[]>(() => Load_Active_Translation_IDs());

  useEffect(() => {
    try {
      Update_Quran_Storage({ quran_active_translation_ids: Active_Translation_IDs });
    } catch (error) {
      console.error("Failed to save Active Translation IDs:", error);
    }
  }, [Active_Translation_IDs]);

  const Toggle_Translation = useCallback((id: string) => {
    Set_Active_Translation_IDs((Prev_IDs) =>
      Prev_IDs.includes(id) ? Prev_IDs.filter((item) => item !== id) : [...Prev_IDs, id]
    );
  }, []);

  // Hadith Settings
  const [Show_Hadith_Translation, Set_Show_Hadith_Translation] = useState(initial.Show_Hadith_Translation);
  const [Show_Hadith_Transliteration, Set_Show_Hadith_Transliteration] = useState(initial.Show_Hadith_Transliteration);
  const [Show_Hadith_Inline_Translation, Set_Show_Hadith_Inline_Translation] = useState(initial.Show_Hadith_Inline_Translation);
  const [Show_Hadith_Inline_Transliteration, Set_Show_Hadith_Inline_Transliteration] = useState(initial.Show_Hadith_Inline_Transliteration);
  const [Show_Hadith_Hover_Translation, Set_Show_Hadith_Hover_Translation] = useState(initial.Show_Hadith_Hover_Translation);
  const [Show_Hadith_Hover_Transliteration, Set_Show_Hadith_Hover_Transliteration] = useState(initial.Show_Hadith_Hover_Transliteration);

  // Hadith Edition selections
  const [Selected_Hadith_Translation_Edition, Set_Selected_Hadith_Translation_Edition] = useState(initial.Selected_Hadith_Translation_Edition);
  const [Selected_Hadith_Transliteration_Edition, Set_Selected_Hadith_Transliteration_Edition] = useState(initial.Selected_Hadith_Transliteration_Edition);
  const [Selected_Hadith_Inline_Translation_Edition, Set_Selected_Hadith_Inline_Translation_Edition] = useState(initial.Selected_Hadith_Inline_Translation_Edition);
  const [Selected_Hadith_Inline_Transliteration_Edition, Set_Selected_Hadith_Inline_Transliteration_Edition] = useState(initial.Selected_Hadith_Inline_Transliteration_Edition);
  const [Selected_Hadith_Hover_Translation_Edition, Set_Selected_Hadith_Hover_Translation_Edition] = useState(initial.Selected_Hadith_Hover_Translation_Edition);
  const [Selected_Hadith_Hover_Transliteration_Edition, Set_Selected_Hadith_Hover_Transliteration_Edition] = useState(initial.Selected_Hadith_Hover_Transliteration_Edition);

  // Hadith font sizes
  const [Hadith_Arabic_Font_Size, Set_Hadith_Arabic_Font_Size] = useState(initial.Hadith_Arabic_Font_Size);
  const [Hadith_Translation_Font_Size, Set_Hadith_Translation_Font_Size] = useState(initial.Hadith_Translation_Font_Size);
  const [Hadith_Transliteration_Font_Size, Set_Hadith_Transliteration_Font_Size] = useState(initial.Hadith_Transliteration_Font_Size);
  const [Hadith_Inline_Translation_Font_Size, Set_Hadith_Inline_Translation_Font_Size] = useState(initial.Hadith_Inline_Translation_Font_Size);
  const [Hadith_Inline_Transliteration_Font_Size, Set_Hadith_Inline_Transliteration_Font_Size] = useState(initial.Hadith_Inline_Transliteration_Font_Size);

  // Dua Settings
  const [Show_Dua_Translation, Set_Show_Dua_Translation] = useState(initial.Show_Dua_Translation);
  const [Show_Dua_Transliteration, Set_Show_Dua_Transliteration] = useState(initial.Show_Dua_Transliteration);
  const [Show_Dua_Inline_Translation, Set_Show_Dua_Inline_Translation] = useState(initial.Show_Dua_Inline_Translation);
  const [Show_Dua_Inline_Transliteration, Set_Show_Dua_Inline_Transliteration] = useState(initial.Show_Dua_Inline_Transliteration);
  const [Show_Dua_Hover_Translation, Set_Show_Dua_Hover_Translation] = useState(initial.Show_Dua_Hover_Translation);
  const [Show_Dua_Hover_Transliteration, Set_Show_Dua_Hover_Transliteration] = useState(initial.Show_Dua_Hover_Transliteration);
  const [Dua_Arabic_Font_Size, Set_Dua_Arabic_Font_Size] = useState(initial.Dua_Arabic_Font_Size);
  const [Dua_Translation_Font_Size, Set_Dua_Translation_Font_Size] = useState(initial.Dua_Translation_Font_Size);
  const [Dua_Transliteration_Font_Size, Set_Dua_Transliteration_Font_Size] = useState(initial.Dua_Transliteration_Font_Size);
  const [Dua_Inline_Translation_Font_Size, Set_Dua_Inline_Translation_Font_Size] = useState(initial.Dua_Inline_Translation_Font_Size);
  const [Dua_Inline_Transliteration_Font_Size, Set_Dua_Inline_Transliteration_Font_Size] = useState(initial.Dua_Inline_Transliteration_Font_Size);

  // Transliteration Settings
  const [Transliteration_Size, Set_Transliteration_Size] = useState(initial.Transliteration_Size);
  const [Selected_Ayah_Transliterator, Set_Selected_Ayah_Transliterator] = useState<Transliterator_Type>(initial.Selected_Ayah_Transliterator);

  // Surah Info
  const [Surah_Info_Provider, Set_Surah_Info_Provider] = useState(initial.Surah_Info_Provider);
  const [Surah_Info_Text_Size, Set_Surah_Info_Text_Size] = useState(initial.Surah_Info_Text_Size);

  // Tafsir Settings
  const [Tafsir_Provider, Set_Tafsir_Provider] = useState(initial.Tafsir_Provider);
  const [Tafsir_Text_Size, Set_Tafsir_Text_Size] = useState(initial.Tafsir_Text_Size);

  const [Reading_Idle_Timeout, Set_Reading_Idle_Timeout] = useState(initial.Reading_Idle_Timeout);
  const [Reading_Save_Interval, Set_Reading_Save_Interval] = useState(initial.Reading_Save_Interval);
  const [Reading_Tracking_Enabled, Set_Reading_Tracking_Enabled] = useState(initial.Reading_Tracking_Enabled);

  const [Hide_Ayaat, Set_Hide_Ayaat] = useState(initial.Hide_Ayaat);
  const [Hide_Verse_Markers, Set_Hide_Ayah_Markers] = useState(initial.Hide_Verse_Markers);
  const [Record_Audio_Enabled, Set_Record_Audio_Enabled] = useState(initial.Record_Audio_Enabled);

  /* ---------------------------------------------------------------------- */
  /* Hifz (Memorization) progress                                            */
  /* ---------------------------------------------------------------------- */
  const [Completed_Kalimaat, Set_Completed_Kalimaat] = useState<Set<string>>(() => {
    try {
      const Current = Read_Quran_Storage().hifz_progress;
      const Legacy = localStorage.getItem(Legacy_Hifz_Key);
      const Values = Array.isArray(Current) ? Current : Legacy ? JSON.parse(Legacy) : [];
      if (!Array.isArray(Current) && Legacy && Array.isArray(Values)) {
        Update_Quran_Storage({ hifz_progress: Values });
      }
      return new Set(Array.isArray(Values) ? Values : []);
    } catch (e) {
      console.error("Failed to load Hifz progress", e);
      return new Set<string>();
    }
  });

  // Hifz progress shares the central UI storage object; no separate key/provider.
  useEffect(() => {
    Update_Quran_Storage({ hifz_progress: Array.from(Completed_Kalimaat) });
  }, [Completed_Kalimaat]);

  const Mark_Kalimah_Completed = useCallback((SurahId: number, Ayah: number, Kalimah_Index: number) => {
    const key = `${SurahId}:${Ayah}:${Kalimah_Index}`;
    Set_Completed_Kalimaat((prev) => new Set(prev).add(key));
  }, []);

  const Unmark_Kalimah_Completed = useCallback((SurahId: number, Ayah: number, Kalimah_Index: number) => {
    const key = `${SurahId}:${Ayah}:${Kalimah_Index}`;
    Set_Completed_Kalimaat((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const Is_Kalimah_Completed = useCallback(
    (SurahId: number, Ayah: number, Kalimah_Index: number) =>
      Completed_Kalimaat.has(`${SurahId}:${Ayah}:${Kalimah_Index}`),
    [Completed_Kalimaat]
  );

  const Is_Ayah_Completed = useCallback(
    (SurahId: number, Ayah: number, Total_Kalimaat: number) => {
      // Total_Kalimaat includes the Ayah marker; ignore the last Kalimah (Ayah marker)
      for (let i = 0; i < Total_Kalimaat - 1; i++) {
        if (!Is_Kalimah_Completed(SurahId, Ayah, i)) return false;
      }
      return true;
    },
    [Is_Kalimah_Completed]
  );

  const Reset_Kalimah = useCallback((SurahId: number, Ayah: number, Kalimah_Index: number) => {
    const key = `${SurahId}:${Ayah}:${Kalimah_Index}`;
    Set_Completed_Kalimaat((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const Reset_Ayah = useCallback((SurahId: number, Ayah: number) => {
    Set_Completed_Kalimaat((prev) => {
      const next = new Set(prev);
      const prefix = `${SurahId}:${Ayah}:`;
      for (const key of next) {
        if (key.startsWith(prefix)) next.delete(key);
      }
      return next;
    });
  }, []);

  const Reset_Surah = useCallback((SurahId: number) => {
    Set_Completed_Kalimaat((prev) => {
      const next = new Set(prev);
      const prefix = `${SurahId}:`;
      for (const key of next) {
        if (key.startsWith(prefix)) next.delete(key);
      }
      return next;
    });
  }, []);

  const Reset_All = useCallback(() => {
    Set_Completed_Kalimaat(new Set());
  }, []);

  const Hifz: Hifz_Progress = useMemo(
    () => ({
      Completed_Kalimaat,
      Mark_Kalimah_Completed,
      Unmark_Kalimah_Completed,
      Is_Kalimah_Completed,
      Is_Ayah_Completed,
      Reset_Kalimah,
      Reset_Ayah,
      Reset_Surah,
      Reset_All,
    }),
    [
      Completed_Kalimaat, Mark_Kalimah_Completed, Unmark_Kalimah_Completed,
      Is_Kalimah_Completed, Is_Ayah_Completed, Reset_Kalimah, Reset_Ayah, Reset_Surah, Reset_All,
    ]
  );

  /* ---------------------------------------------------------------------- */
  /* Persist Quran-instellingen                                              */
  /* ---------------------------------------------------------------------- */
  const Persisted: Persisted_Settings = {
    Current_Language, layout, Quran_Font, fontSize, Translation_Font_Size,
    Hover_Translation, Hover_Translation_Size,
    Hover_Transliteration, Hover_Transliteration_Size,
    Hover_Recitation,
    Inline_Translation, Inline_Translation_Size,
    Inline_Transliteration, Inline_Transliteration_Size,
    Ayah_Translation, Auto_Scroll_During_Playback, Show_Arabic_Text,
    Selected_Reciter, Selected_Translator,
    Show_Hadith_Translation, Show_Hadith_Transliteration,
    Show_Hadith_Inline_Translation, Show_Hadith_Inline_Transliteration,
    Show_Hadith_Hover_Translation, Show_Hadith_Hover_Transliteration,
    Selected_Hadith_Translation_Edition, Selected_Hadith_Transliteration_Edition,
    Selected_Hadith_Inline_Translation_Edition, Selected_Hadith_Inline_Transliteration_Edition,
    Selected_Hadith_Hover_Translation_Edition, Selected_Hadith_Hover_Transliteration_Edition,
    Hadith_Arabic_Font_Size, Hadith_Translation_Font_Size, Hadith_Transliteration_Font_Size,
    Hadith_Inline_Translation_Font_Size, Hadith_Inline_Transliteration_Font_Size,
    Show_Dua_Translation, Show_Dua_Transliteration,
    Show_Dua_Inline_Translation, Show_Dua_Inline_Transliteration,
    Show_Dua_Hover_Translation, Show_Dua_Hover_Transliteration,
    Dua_Arabic_Font_Size, Dua_Translation_Font_Size, Dua_Transliteration_Font_Size,
    Dua_Inline_Translation_Font_Size, Dua_Inline_Transliteration_Font_Size,
    Transliteration_Size, Selected_Ayah_Transliterator,
    Surah_Info_Provider, Surah_Info_Text_Size,
    Tafsir_Provider, Tafsir_Text_Size,
    Reading_Idle_Timeout, Reading_Save_Interval, Reading_Tracking_Enabled,
    Hide_Ayaat, Hide_Verse_Markers, Record_Audio_Enabled,
  };

  const Quran_Value: Quran_Context_Type = {
    Is_Search_Sidebar_Open, Set_Search_Sidebar_Open,
    Is_Quran_Nav_Sidebar_Open, Set_Quran_Nav_Sidebar_Open,
    layout, Set_Layout,
    Current_Language, Set_Current_Language,
    Quran_Font, Set_Quran_Font,
    fontSize, Set_Font_Size,
    Translation_Font_Size, Set_Translation_Font_Size,
    Reading_Idle_Timeout, Set_Reading_Idle_Timeout,
    Reading_Save_Interval, Set_Reading_Save_Interval,
    Reading_Tracking_Enabled, Set_Reading_Tracking_Enabled,
    Hover_Translation, Set_Hover_Translation,
    Hover_Translation_Size, Set_Hover_Translation_Size,
    Hover_Transliteration, Set_Hover_Transliteration,
    Hover_Transliteration_Size, Set_Hover_Transliteration_Size,
    Hover_Recitation, Set_Hover_Recitation,
    Inline_Translation, Set_Inline_Translation,
    Inline_Translation_Size, Set_Inline_Translation_Size,
    Inline_Transliteration, Set_Inline_Transliteration,
    Inline_Transliteration_Size, Set_Inline_Transliteration_Size,
    Ayah_Translation, Set_Ayah_Translation,
    Auto_Scroll_During_Playback, Set_Auto_Scroll_During_Playback,
    Selected_Translations, Set_Selected_Translations,
    Show_Arabic_Text, Set_Show_Arabic_Text,
    Selected_Reciter, Set_Selected_Reciter,
    Selected_Translator, Set_Selected_Translator,
    Available_Translations, Set_Available_Translations,
    Active_Translation_IDs, Set_Active_Translation_IDs,
    Toggle_Translation,
    Show_Hadith_Translation, Set_Show_Hadith_Translation,
    Show_Hadith_Transliteration, Set_Show_Hadith_Transliteration,
    Show_Hadith_Inline_Translation, Set_Show_Hadith_Inline_Translation,
    Show_Hadith_Inline_Transliteration, Set_Show_Hadith_Inline_Transliteration,
    Show_Hadith_Hover_Translation, Set_Show_Hadith_Hover_Translation,
    Show_Hadith_Hover_Transliteration, Set_Show_Hadith_Hover_Transliteration,
    Selected_Hadith_Translation_Edition, Set_Selected_Hadith_Translation_Edition,
    Selected_Hadith_Transliteration_Edition, Set_Selected_Hadith_Transliteration_Edition,
    Selected_Hadith_Inline_Translation_Edition, Set_Selected_Hadith_Inline_Translation_Edition,
    Selected_Hadith_Inline_Transliteration_Edition, Set_Selected_Hadith_Inline_Transliteration_Edition,
    Selected_Hadith_Hover_Translation_Edition, Set_Selected_Hadith_Hover_Translation_Edition,
    Selected_Hadith_Hover_Transliteration_Edition, Set_Selected_Hadith_Hover_Transliteration_Edition,
    Hadith_Arabic_Font_Size, Set_Hadith_Arabic_Font_Size,
    Hadith_Translation_Font_Size, Set_Hadith_Translation_Font_Size,
    Hadith_Transliteration_Font_Size, Set_Hadith_Transliteration_Font_Size,
    Hadith_Inline_Translation_Font_Size, Set_Hadith_Inline_Translation_Font_Size,
    Hadith_Inline_Transliteration_Font_Size, Set_Hadith_Inline_Transliteration_Font_Size,
    Show_Dua_Translation, Set_Show_Dua_Translation,
    Show_Dua_Transliteration, Set_Show_Dua_Transliteration,
    Show_Dua_Inline_Translation, Set_Show_Dua_Inline_Translation,
    Show_Dua_Inline_Transliteration, Set_Show_Dua_Inline_Transliteration,
    Show_Dua_Hover_Translation, Set_Show_Dua_Hover_Translation,
    Show_Dua_Hover_Transliteration, Set_Show_Dua_Hover_Transliteration,
    Dua_Arabic_Font_Size, Set_Dua_Arabic_Font_Size,
    Dua_Translation_Font_Size, Set_Dua_Translation_Font_Size,
    Dua_Transliteration_Font_Size, Set_Dua_Transliteration_Font_Size,
    Dua_Inline_Translation_Font_Size, Set_Dua_Inline_Translation_Font_Size,
    Dua_Inline_Transliteration_Font_Size, Set_Dua_Inline_Transliteration_Font_Size,
    Transliteration_Size, Set_Transliteration_Size,
    Selected_Ayah_Transliterator, Set_Selected_Ayah_Transliterator,
    Surah_Info_Provider, Set_Surah_Info_Provider,
    Surah_Info_Text_Size, Set_Surah_Info_Text_Size,
    Tafsir_Provider, Set_Tafsir_Provider,
    Tafsir_Text_Size, Set_Tafsir_Text_Size,
    Hide_Ayaat, Set_Hide_Ayaat,
    Hide_Verse_Markers, Set_Hide_Ayah_Markers,
    Record_Audio_Enabled, Set_Record_Audio_Enabled,
    Hifz,
  };

  const Persisted_Json = JSON.stringify(Persisted);
  useEffect(() => {
    Save_Settings(JSON.parse(Persisted_Json));
  }, [Persisted_Json]);

  return <Quran_Context.Provider value={Quran_Value}>{children}</Quran_Context.Provider>;
}
