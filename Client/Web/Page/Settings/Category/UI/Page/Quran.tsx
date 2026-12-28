import { BookOpen, Type, Languages, AlignLeft, AudioLines, Info, BookText, LayoutGrid, ArrowLeft, Check, Search, Download, ChevronDown, ChevronRight, Loader2, Trash2, AlignJustify, Minus, Plus } from "lucide-react";
import { Card } from "@Web/Component/UI/Card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@Web/Component/UI/Select";
import { Use_UI } from "@Web/Context/UI/Index";
import React, { useState, useEffect, useCallback, useMemo, type ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@Web/Component/UI/Button";
import { Container } from "@Web/Component/UI/Container";
import { Slider } from "@Web/Component/UI/Slider";
import { Input } from "@Web/Component/UI/Input";
import { Use_Is_Mobile } from "@/Hook/Use-Mobile";
import { Fetch_Transliteration_List, Fetch_Surah_Transliteration, type Transliteration_List_Entry, Fetch_Word_Translation_List, Fetch_Word_Transliteration_List, Fetch_Surah_Translation, type Translation_List_Entry, Fetch_Translation_List } from "@Web/../Source/Library/Quran-API";
import { Get_Saved_Kalimaat, Save_Kalimaat_Locally, Delete_Saved_Kalimaat } from "@Web/../Source/Library/Service-Worker-Cache-Store";
import { Switch } from "@Web/Component/UI/Switch";
import { Class_Names } from "@/Library/Utility";
import { Dropdown_Menu, Dropdown_Menu_Content, Dropdown_Menu_Item, Dropdown_Menu_Trigger } from "@Web/Component/UI/Dropdown-Menu";
import { Tooltip, Tooltip_Content, Tooltip_Trigger, Tooltip_Provider } from "@Web/Component/UI/Tooltip/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Mobile_Settings_Store } from "../../../Layout/Mobile";

type Preview_Word_Properties = { Arabic: string; Translation?: string; Show_Translation: boolean; Show_Tooltip: boolean; Show_Inline: boolean; Recitation_Enabled: boolean; Font_Class: string; fontSize: string | number; };
type Selector_Bar_Properties<T extends string> = { label: string; value: T; options: { id: T; label: string }[]; onSelect: (value: T) => void; };
type Size_Control_Properties = { value: number; On_Increase: () => void; On_Decrease: () => void; min?: number; max?: number; };


// ===== Inlined from Quran/Constants.tsx =====
// Component/Settings/Content/Quran/Constant.tsx
// Subcategories for Quran (tabs)
export const Quran_Subcategories = [
  { id: "Arabic",          label: "Arabic",          icon: <Type className="h-4 w-4" /> },
  { id: "Translation",     label: "Translation",     icon: <Languages className="h-4 w-4" /> },
  { id: "Transliteration", label: "Transliteration", icon: <BookOpen className="h-4 w-4" /> },
  { id: "per-Kalimah",        label: "WBW",        icon: <AlignLeft className="h-4 w-4" /> },
  { id: "audio",           label: "Audio",           icon: <AudioLines className="h-4 w-4" /> },
  { id: "Hifz",            label: "Hifz",            icon: <AudioLines className="h-4 w-4" /> },
  { id: "Surah-info",      label: "Surah Info",      icon: <Info className="h-4 w-4" /> },
  { id: "tafsir",          label: "Tafsir",          icon: <BookText className="h-4 w-4" /> },
  { id: "layout",          label: "Layout",          icon: <LayoutGrid className="h-4 w-4" /> },
];

// KFGQPC font variants
export const KFGQPC_Variants = [
  { id: "Uthmani" as const,    label: "QPC Uthmani Hafs" },
  { id: "Uthmani_V1" as const, label: "King Fahad Complex V1" },
  { id: "Uthmani_V2" as const, label: "King Fahad Complex V2" },
  { id: "Uthmani_V4" as const, label: "King Fahad Complex V4" },
];

// Reciters
export const Reciters = [
  { id: "Mishary_Rashid_Alafasy",                    label: "Mishari Rashid al-Afasy" },
  { id: "Abdul-Basit-Abdus-Samad-Murattal",          label: "Abdul Basit Abdus-Samad (Murattal)" },
  { id: "Abdul-Basit-Abdus-Samad-Mujawwad",          label: "Abdul Basit Abdus-Samad (Mujawwad)" },
];

// Translators
export const Translators = [
  { id: "None",                 label: "None" },
  { id: "Direct",               label: "Direct" },
  { id: "Saheeh-International", label: "Saheeh International" },
];

// Transliterators
export const Transliterators = [
  { id: "None",     label: "None" },
  { id: "Standard", label: "Standard" },
  { id: "WBW",      label: "WBW" },
];

// Layout options
export const Layouts = [
  { id: "standard", label: "Standard" },
  { id: "wide",     label: "Wide" },
];

// Preview Kalimaat (optional, kept for potential use)
export const Preview_Words = [
  { Arabic: "بِسْمِ",       Translation: "In the name of"    },
  { Arabic: "اللَّهِ",      Translation: "Allah"             },
  { Arabic: "الرَّحْمَٰنِ", Translation: "the Most Gracious" },
  { Arabic: "الرَّحِيمِ",   Translation: "the Most Merciful" },
];

// ===== Inlined from Quran/Utility.tsx =====
// ============= Helper Functions =============

export const Resolve_Font_Family_Class_Name = (Quran_Font: string) => {
  switch (Quran_Font) {
    case "IndoPak":    return "Font-IndoPak";
    case "Uthmani_V1": return "Font-Uthmani_V1";
    case "Uthmani_V2": return "Font-Uthmani_V2";
    case "Uthmani_V4": return "Font-Uthmani_V4";
    default:           return "Font-Uthmani";
  }
};

export const Get_Preview_Font_Size = (fontSize: number) => `${(1.5 * fontSize) / 5}rem`;

// ============= Mobile Navigator Component =============

interface Mobile_Navigator_Properties {
  Is_Open: boolean;
  On_Close: () => void;
  title: string;
  options: { id: string; label: string }[];
  Selected_ID: string;
  onSelect: (id: string) => void;
  children?: React.ReactNode;
}

export function Mobile_Navigator({
  Is_Open,
  On_Close,
  title,
  options,
  Selected_ID,
  onSelect,
  children,
}: Mobile_Navigator_Properties) {
  if (!Is_Open) return null;

  const Option_List = () => (
    <div className="space-y-1">
      {options.map((option) => (
        <Button
          key={option.id}
          onClick={() => {
            onSelect(option.id);
            On_Close();
          }}
          className="w-full flex items-center justify-between px-4 py-3 h-auto group"
          variant="secondary"
          fullWidth
        >
          <span className="text-sm text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            {option.label}
          </span>
          {Selected_ID === option.id && (
            <Check className="h-4 w-4 text-primary [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black" />
          )}
        </Button>
      ))}
    </div>
  );

  // Only the content – Top bar is managed externally (via store)
  return (
    <div>
      {children || <Option_List />}
    </div>
  );
}

// ============= Reusable Components =============

export function Selector_Bar<T extends string>({
  label, value, options, onSelect,
}: Selector_Bar_Properties<T>) {
  const Current_Label = options.find(o => o.id === value)?.label || options[0].label;
  return (
    <Container className="!py-2.5 !px-3 flex items-center justify-between">
      <span className="font-medium text-sm text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">{label}</span>
      <Dropdown_Menu>
        <Dropdown_Menu_Trigger asChild>
          <Button
            size="sm"
            variant="secondary"
            className="gap-1.5 px-2.5 py-1 h-auto text-xs font-medium"
          >
            {Current_Label}
            <ChevronDown className="h-3 w-3" />
          </Button>
        </Dropdown_Menu_Trigger>
        <Dropdown_Menu_Content align="end" className="w-52">
          {options.map((opt) => (
            <Dropdown_Menu_Item
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className="flex items-center justify-between cursor-pointer"
            >
              <span>{opt.label}</span>
              {value === opt.id && <Check className="h-3.5 w-3.5 text-primary" />}
            </Dropdown_Menu_Item>
          ))}
        </Dropdown_Menu_Content>
      </Dropdown_Menu>
    </Container>
  );
}

export function Preview_Word({
  Arabic, Translation,
  Show_Translation, Show_Tooltip, Show_Inline,
  Recitation_Enabled, Font_Class, fontSize,
}: Preview_Word_Properties) {
  const [isHovered, setIsHovered] = useState(false);
  const [Is_Playing, Set_Is_Playing] = useState(false);

  const Handle_Click = () => {
    if (!Recitation_Enabled) return;
    Set_Is_Playing(true);
    setTimeout(() => Set_Is_Playing(false), 600);
  };

  return (
    <div className="flex flex-col items-center group">
      <Tooltip_Provider>
        <Tooltip Open={isHovered && Show_Tooltip && Show_Translation}>
          <Tooltip_Trigger asChild>
            <button
              className={Class_Names(
                "transition-all Duration-200 cursor-pointer relative",
                Font_Class,
                isHovered && !Is_Playing ? "text-primary scale-105" : "",
                Is_Playing ? "text-primary" : "text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black"
              )}
              style={{ fontSize }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onClick={Handle_Click}
            >
              <span>{Arabic}</span>
              {Is_Playing && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary Kalimah-playing" />
              )}
            </button>
          </Tooltip_Trigger>
          <Tooltip_Content side="Top" className="max-w-xs bg-white dark:bg-black border-2 border-black dark:border-white rounded-[40px]">
            {Show_Translation && <p className="text-sm font-medium text-center">{Translation}</p>}
          </Tooltip_Content>
        </Tooltip>
      </Tooltip_Provider>
      {Show_Inline && Show_Translation && (
        <p className="text-[10px] text-muted-foreground [.high-contrast_&]:group-hover:text-white/70 [.high-contrast_&]:dark:group-hover:text-black/70 mt-1">{Translation}</p>
      )}
    </div>
  );
}

export function Size_Control({ value, On_Increase, On_Decrease, min = 1, max = 10 }: Size_Control_Properties) {
  return (
    <Container className="!py-2.5 !px-3 flex items-center justify-between">
      <span className="text-sm text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">Size</span>
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          className="w-8 h-8 p-0 rounded-full"
          onClick={On_Decrease}
          disabled={value <= min}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <span className="w-8 text-center font-semibold text-sm text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">{value}</span>
        <Button
          size="sm"
          className="w-8 h-8 p-0 rounded-full"
          onClick={On_Increase}
          disabled={value >= max}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Container>
  );
}

// ===== Inlined from Quran/Surah-Info.tsx =====
// Component/Settings/Content/Quran/Section/Surah_Info.tsx
const Providers = [
  { value: "Ibn-Ashur", label: "Ibn Ashur" },
  { value: "Sayyid-Abul-Ala-Maududi", label: "Sayyid Abul Ala Maududi" },
];

const Surah_Info_Text_Sizes = [
  { value: 2, label: "Small" },
  { value: 3, label: "Normal" },
  { value: 4, label: "Large" },
  { value: 5, label: "Extra Large" },
];

export function Surah_Info() {
  const {
    Surah_Info_Text_Size,
    Set_Surah_Info_Text_Size,
    Surah_Info_Provider,
    Set_Surah_Info_Provider,
  } = Use_UI();

  return (
    <div className="space-y-3">
      <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Surah Info</h3>
        </div>
      </div>

      {/* Provider Selection */}
      <div className="space-y-1.5">
        <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <p className="text-xs font-medium text-foreground">Tafsir Provider</p>
        </div>
        <Card className="py-2.5 px-4 transition-all group">
          <Select 
            value={Surah_Info_Provider} 
            onValueChange={Set_Surah_Info_Provider}
          >
            <SelectTrigger className="bg-transparent border-0 p-0 h-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Providers.map((provider) => (
                <SelectItem key={provider.value} value={provider.value}>
                  {provider.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>
      </div>

      {/* text Size */}
      <div className="space-y-1.5">
        <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <div className="flex items-center gap-2">
            <Type className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs font-medium text-foreground">text Size</p>
          </div>
        </div>
        <div className="flex gap-2">
          {Surah_Info_Text_Sizes.map((size) => (
            <Card
              key={size.value}
              onClick={() => Set_Surah_Info_Text_Size(size.value)}
              className={`
                flex-1 py-2.5 px-4 text-center cursor-pointer transition-all group
                ${Surah_Info_Text_Size === size.value ? "bg-black dark:bg-white text-white dark:text-black" : ""}
              `}
            >
              <span className={`text-sm font-medium ${Surah_Info_Text_Size === size.value ? "text-white dark:text-black" : "text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black"}`}>
                {size.label}
              </span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== Inlined from Quran/Tafsir.tsx =====
// Component/Settings/Content/Quran/Section/Tafsir.tsx
const Tafsir_Providers = [
  { value: "Ibn-Kathir", label: "Ibn Kathir" },
  { value: "Maurif-Quran", label: "Mau'if Al-Qu'ran"}
  // Add more tafsir providers as you add them
];

const Tafsir_Text_Sizes = [
  { value: 2, label: "Small" },
  { value: 3, label: "Normal" },
  { value: 4, label: "Large" },
  { value: 5, label: "Extra Large" },
];

export function Tafsir() {
  const {
    Tafsir_Text_Size,
    Set_Tafsir_Text_Size,
    Tafsir_Provider,
    Set_Tafsir_Provider,
  } = Use_UI();

  return (
    <div className="space-y-3">
      <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Tafsir</h3>
        </div>
      </div>

      {/* Provider Selection */}
      <div className="space-y-1.5">
        <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <p className="text-xs font-medium text-foreground">Tafsir Provider</p>
        </div>
        <Card className="py-2.5 px-4 transition-all group">
          <Select 
            value={Tafsir_Provider} 
            onValueChange={Set_Tafsir_Provider}
          >
            <SelectTrigger className="bg-transparent border-0 p-0 h-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Tafsir_Providers.map((provider) => (
                <SelectItem key={provider.value} value={provider.value}>
                  {provider.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>
      </div>

      {/* text Size */}
      <div className="space-y-1.5">
        <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <div className="flex items-center gap-2">
            <Type className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs font-medium text-foreground">text Size</p>
          </div>
        </div>
        <div className="flex gap-2">
          {Tafsir_Text_Sizes.map((size) => (
            <Card
              key={size.value}
              onClick={() => Set_Tafsir_Text_Size(size.value)}
              className={`
                flex-1 py-2.5 px-4 text-center cursor-pointer transition-all group
                ${Tafsir_Text_Size === size.value ? "bg-black dark:bg-white text-white dark:text-black" : ""}
              `}
            >
              <span className={`text-sm font-medium ${Tafsir_Text_Size === size.value ? "text-white dark:text-black" : "text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black"}`}>
                {size.label}
              </span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== Inlined from Quran/Hifz.tsx =====
const Backend_Base_URL = "https://humble-lamp-v6xj65jprx7xc6pqv-8081.app.github.dev";

// Dynamic types matching the updated network layout schema
export interface Surah_Metadatadata {
  id: number;
  English_Name: string;
  English_Name_Translation: string;
  Number_Of_Ayaat: number;
  Revelation_Type: string;
  Surah_Font_Name: string;
}

export interface UnifiedCorpusResponse {
  Suwar: Surah_Metadatadata[];
}

export interface VerseData {
  Ayah_ID: number;
  Kalimaat: string[];
}

export interface SurahDetailsResponse {
  id: number;
  Ayaat: VerseData[];
}

// Client-safe async fetch implementations
async function fetchQuranCorpus(): Promise<UnifiedCorpusResponse> {
  const response = await fetch(`${Backend_Base_URL}/api/Quran-Corpus`);
  if (!response.ok) throw new Error("Failed to pull unified Surah list metadata");
  return response.json();
}

async function fetchSurahVerses(Surah_ID: number): Promise<SurahDetailsResponse> {
  const response = await fetch(`${Backend_Base_URL}/api/Surah/${Surah_ID}?Font_Type=Standard`);
  if (!response.ok) throw new Error(`Failed to pull Ayaat for Surah: ${Surah_ID}`);
  return response.json();
}

// Get stroke color based on Render_Progress
const Get_Stroke_Color = (Render_Progress: number, completed: boolean): string => {
  if (completed) return "#10b981";
  if (Render_Progress >= 0.75) return "#10b981";
  if (Render_Progress >= 0.5) return "#3b82f6";
  if (Render_Progress >= 0.25) return "#eab308";
  return "#ef4444";
};

// Get text color for percentage (same ranges)
const Get_Text_Color = (Render_Progress: number, completed: boolean): string => {
  if (completed) return "#10b981";
  if (Render_Progress >= 0.75) return "#10b981";
  if (Render_Progress >= 0.5) return "#3b82f6";
  if (Render_Progress >= 0.25) return "#eab308";
  return "#ef4444";
};

// Progress Circle Component
const Progress_Circle = ({
  Render_Progress,
  size = 40,
  strokeWidth = 4,
  onClick,
  completed = false,
}: {
  Render_Progress: number;
  size?: number;
  strokeWidth?: number;
  onClick?: () => void;
  completed?: boolean;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Render_Progress);
  const Show_Percentage = Render_Progress > 0 && Render_Progress < 1;
  const Percent_Value = Math.round(Render_Progress * 100);
  const Stroke_Color = Get_Stroke_Color(Render_Progress, completed);
  const Text_Color = Get_Text_Color(Render_Progress, completed);

  return (
    <div
      className="relative inline-flex items-center justify-center cursor-pointer group/circle"
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Inner filled circle – white default, black on hover */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="white"
          className="group-hover/circle:fill-black transition-colors"
        />
        {/* Background stroke (unfilled) – black default, white on hover */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none"
          stroke="black"
          strokeWidth={strokeWidth}
          className="group-hover/circle:stroke-white transition-colors"
        />
        {/* Progress stroke – dynamic color, NO hover change */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none"
          stroke={Stroke_Color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      {completed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Check
            size={size * 0.5}
            stroke="black"
            strokeWidth={3}
            className="group-hover/circle:stroke-white transition-colors"
          />
        </div>
      )}
      {Show_Percentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold" style={{ color: Text_Color }}>
            {Percent_Value}%
          </span>
        </div>
      )}
    </div>
  );
};

function Get_Non_Marker_Kalimah_Count(Ayah: any): number {
  if (!Ayah?.Kalimaat) return 0;
  return Ayah.Kalimaat.length - 1;
}

type View = "Suwar" | "Ayaat" | "Kalimaat";

export function Hifz() {
  const { Hifz } = Use_UI();
  const [Current_View, Set_Current_View] = useState<View>("Suwar");
  const [Selected_Surah_ID, Set_Selected_Surah_ID] = useState<number | null>(null);
  const [Selected_Ayah_Number, Set_Selected_Ayah_Number] = useState<number | null>(null);

  // Unified global Corpus query Loop substitution
  const { data: Corpus_Data } = useQuery({
    queryKey: ["quranCorpusMetadata"],
    queryFn: fetchQuranCorpus,
    staleTime: 1000 * 60 * 60,
  });

  const Surah_List = useMemo(() => Corpus_Data?.Suwar || [], [Corpus_Data]);

  // Lazy load Ayaat details conditionally based on current structural layer depth
  const { data: Details_Data, Is_Loading_Corpus_Data } = useQuery({
    queryKey: ["surahVersesData", Selected_Surah_ID],
    queryFn: () => fetchSurahVerses(Selected_Surah_ID!),
    enabled: !!Selected_Surah_ID,
    staleTime: 1000 * 60 * 15,
  });

  const [Surah_Cache, Set_Surah_Cache] = useState<Record<number, any>>({});
  
  useEffect(() => {
    if (Selected_Surah_ID && Details_Data && !Is_Loading_Corpus_Data) {
      Set_Surah_Cache(prev => ({ ...prev, [Selected_Surah_ID]: Details_Data }));
    }
  }, [Selected_Surah_ID, Details_Data, Is_Loading_Corpus_Data]);

  const Get_Ayah_Progress = useCallback((Surah_ID: number, Ayah_ID: number, Ayah: any): number => {
    const Total_Kalimaat = Get_Non_Marker_Kalimah_Count(Ayah);
    if (Total_Kalimaat === 0) return 1;
    let completed = 0;
    for (let i = 0; i < Total_Kalimaat; i++) {
      if (Hifz.Is_Kalimah_Completed(Surah_ID, Ayah_ID, i)) completed++;
    }
    return completed / Total_Kalimaat;
  }, [Hifz]);

  const Get_Surah_Progress = useCallback((Surah_ID: number): { Render_Progress: number; completed: boolean } => {
    const data = Surah_Cache[Surah_ID];
    if (!data?.Ayaat) return { Render_Progress: 0, completed: false };
    let Completed_Ayaat = 0;
    for (let i = 0; i < data.Ayaat.length; i++) {
      const Ayah_ID = i + 1;
      const prog = Get_Ayah_Progress(Surah_ID, Ayah_ID, data.Ayaat[i]);
      if (prog === 1) Completed_Ayaat++;
    }
    const prog = data.Ayaat.length === 0 ? 0 : Completed_Ayaat / data.Ayaat.length;
    return { Render_Progress: prog, completed: prog === 1 };
  }, [Surah_Cache, Get_Ayah_Progress]);

  // Helper: mark all Kalimaat in a Ayah as completed
  const Mark_All_Kalimaat_In_Ayah = (Surah_ID: number, Ayah_ID: number, Ayah: any) => {
    const Total_Kalimaat = Get_Non_Marker_Kalimah_Count(Ayah);
    for (let i = 0; i < Total_Kalimaat; i++) {
      if (!Hifz.Is_Kalimah_Completed(Surah_ID, Ayah_ID, i)) {
        Hifz.Mark_Kalimah_Completed(Surah_ID, Ayah_ID, i);
      }
    }
  };

  // Helper: mark all Ayaat in a Surah as completed
  const Mark_All_Ayaat_In_Surah = (Surah_ID: number) => {
    const data = Surah_Cache[Surah_ID];
    if (!data?.Ayaat) return;
    for (let i = 0; i < data.Ayaat.length; i++) {
      const Ayah_ID = i + 1;
      Mark_All_Kalimaat_In_Ayah(Surah_ID, Ayah_ID, data.Ayaat[i]);
    }
  };

  // Surah circle click: if completed -> reset, else mark all Kalimaat
  const Handle_Surah_Click = (Surah_ID: number, Surah_Name: string) => {
    const { completed } = Get_Surah_Progress(Surah_ID);
    if (completed) {
      if (window.confirm(`Reset ALL memorization for ${Surah_Name}?`)) {
        Hifz.Reset_Surah(Surah_ID);
        Set_Surah_Cache(prev => ({ ...prev }));
      }
    } else {
      if (window.confirm(`Mark all Ayaat of ${Surah_Name} as memorized?`)) {
        Mark_All_Ayaat_In_Surah(Surah_ID);
        Set_Surah_Cache(prev => ({ ...prev }));
      }
    }
  };

  // Ayah circle click: if completed -> reset, else mark all Kalimaat in that Ayah
  const Handle_Ayah_Click = (Surah_ID: number, Ayah_ID: number, Surah_Name: string, Ayah: any) => {
    const Render_Progress = Get_Ayah_Progress(Surah_ID, Ayah_ID, Ayah);
    const completed = Render_Progress === 1;
    if (completed) {
      if (window.confirm(`Reset memorization for Ayah ${Ayah_ID} of ${Surah_Name}?`)) {
        Hifz.Reset_Ayah(Surah_ID, Ayah_ID);
        Set_Surah_Cache(prev => ({ ...prev }));
      }
    } else {
      if (window.confirm(`Mark Ayah ${Ayah_ID} of ${Surah_Name} as memorized?`)) {
        Mark_All_Kalimaat_In_Ayah(Surah_ID, Ayah_ID, Ayah);
        Set_Surah_Cache(prev => ({ ...prev }));
      }
    }
  };

  const Handle_Toggle_Word = (Surah_ID: number, Ayah_ID: number, Kalimah_Index: number, Is_Completed: boolean) => {
    if (Is_Completed) Hifz.Unmark_Kalimah_Completed(Surah_ID, Ayah_ID, Kalimah_Index);
    else Hifz.Mark_Kalimah_Completed(Surah_ID, Ayah_ID, Kalimah_Index);
  };

  const Go_To_Suwar = () => { Set_Current_View("Suwar"); Set_Selected_Surah_ID(null); Set_Selected_Ayah_Number(null); };
  
  const Go_To_Ayaat = async (Surah_ID: number) => {
    Set_Selected_Surah_ID(Surah_ID);
    Set_Current_View("Ayaat");
    Set_Selected_Ayah_Number(null);
  };
  
  const Go_To_Kalimaat = (Surah_ID: number, Ayah_ID: number) => { 
    Set_Selected_Surah_ID(Surah_ID); 
    Set_Selected_Ayah_Number(Ayah_ID); 
    Set_Current_View("Kalimaat"); 
  };

  // Render Surah list
  const Render_Suwar = () => (
    <div className="space-y-3">
      {Surah_List.map((Surah: Surah_Metadatadata) => {
        const { Render_Progress, completed } = Get_Surah_Progress(Surah.id);
        return (
          <Card
            key={Surah.id}
            className="cursor-pointer transition-all Duration-200 group bg-card"
            onClick={() => Go_To_Ayaat(Surah.id)}
          >
            <div className="flex items-center gap-4 p-4">
              <Progress_Circle Render_Progress={Render_Progress} size={50} strokeWidth={5} completed={completed}
                onClick={(e) => { e.stopPropagation(); Handle_Surah_Click(Surah.id, Surah.English_Name); }} />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base sm:text-lg text-foreground [.high-contrast_&]:group-hover:text-white transition-colors">
                  {Surah.English_Name}
                </h3>
                <p className="text-sm text-foreground [.high-contrast_&]:group-hover:text-white transition-colors">
                  {Surah.English_Name_Translation} <span className="text-muted-foreground [.high-contrast_&]:group-hover:text-white/70">#{Surah.id}</span>
                </p>
                <p className="text-xs text-muted-foreground [.high-contrast_&]:group-hover:text-white/70 transition-colors mt-0.5">
                  {Surah.Revelation_Type === "Meccan" ? "Meccan" : "Medinan"}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-Surah text-lg sm:text-xl text-foreground [.high-contrast_&]:group-hover:text-white transition-colors" dir="rtl">
                  {Surah.Surah_Font_Name}
                </p>
                <p className="text-xs text-muted-foreground [.high-contrast_&]:group-hover:text-white/70 transition-colors">
                  {Surah.Number_Of_Ayaat} Ayah
                </p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );

  // Render Verses – Arabic name above Ayah Count
  const Render_Ayaat = () => {
    const data = Surah_Cache[Selected_Surah_ID!];
    const Surah = Surah_List.find((s: Surah_Metadatadata) => s.id === Selected_Surah_ID);
    if (!data?.Ayaat) return <div className="text-center py-8 text-foreground">Loading Ayaat...</div>;
    return (
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" onClick={Go_To_Suwar} className="gap-1">
              <ArrowLeft size={16} /> Back to Surahs
            </Button>
            <span className="font-bold text-xl text-foreground">{Surah?.English_Name}</span>
          </div>
          <div className="text-right">
            <p className="font-Surah text-xl text-foreground transition-colors" dir="rtl">
              {Surah?.Surah_Font_Name}
            </p>
            <p className="text-xs text-muted-foreground">{Surah?.Number_Of_Ayaat} Ayah</p>
          </div>
        </div>
        <div className="space-y-3">
          {data.Ayaat.map((Ayah: any, Index: number) => {
            const Ayah_ID = Index + 1;
            const Render_Progress = Get_Ayah_Progress(Selected_Surah_ID!, Ayah_ID, Ayah);
            const completed = Render_Progress === 1;
            return (
              <Card
                key={Ayah_ID}
                className="cursor-pointer transition-all Duration-200 group bg-card"
                onClick={() => Go_To_Kalimaat(Selected_Surah_ID!, Ayah_ID)}
              >
                <div className="flex items-center gap-4 p-4">
                  <Progress_Circle Render_Progress={Render_Progress} size={40} strokeWidth={4} completed={completed}
                    onClick={(e) => { e.stopPropagation(); Handle_Ayah_Click(Selected_Surah_ID!, Ayah_ID, Surah?.English_Name || '', Ayah); }} />
                  <div className="flex-1">
                    <div className="font-medium text-foreground [.high-contrast_&]:group-hover:text-white transition-colors">
                      {Ayah_ID}
                    </div>
                    <div className="text-right text-lg font-Arabic mt-1 text-foreground [.high-contrast_&]:group-hover:text-white transition-colors" dir="rtl">
                      {Ayah.Kalimaat?.slice(0, -1).join(' ') || ''}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Words
  const Render_Kalimaat = () => {
    const data = Surah_Cache[Selected_Surah_ID!];
    const Surah = Surah_List.find((s: Surah_Metadatadata) => s.id === Selected_Surah_ID);
    const Ayah = data?.Ayaat?.[Selected_Ayah_Number! - 1];
    if (!Ayah) return <div className="text-center py-8 text-foreground">Loading Kalimaat...</div>;
    const Kalimaat = Ayah.Kalimaat?.slice(0, -1) || [];
    return (
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Button variant="default" size="sm" onClick={() => Go_To_Ayaat(Selected_Surah_ID!)} className="gap-1">
            <ArrowLeft size={16} /> Back to Verses
          </Button>
          <span className="font-bold text-xl text-foreground">{Surah?.English_Name} - {Selected_Ayah_Number}</span>
        </div>
        <div className="space-y-2">
          {Kalimaat.map((Kalimah: string, Index: number) => {
            const Is_Completed = Hifz.Is_Kalimah_Completed(Selected_Surah_ID!, Selected_Ayah_Number!, Index);
            const Kalimah_Progress = Is_Completed ? 1 : 0;
            return (
              <Card key={Index} className="p-4 flex items-center gap-4 transition-all Duration-200 group bg-card">
                <Progress_Circle Render_Progress={Kalimah_Progress} size={32} strokeWidth={3} completed={Is_Completed}
                  onClick={() => Handle_Toggle_Word(Selected_Surah_ID!, Selected_Ayah_Number!, Index, Is_Completed)} />
                <div className="flex-1 text-right text-xl font-Arabic text-foreground [.high-contrast_&]:group-hover:text-white transition-colors" dir="rtl">
                  {Kalimah}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {Current_View === "Suwar" && Render_Suwar()}
      {Current_View === "Ayaat" && Render_Ayaat()}
      {Current_View === "Kalimaat" && Render_Kalimaat()}
    </div>
  );
}

// ===== Inlined from Quran/Transliteration.tsx =====
// Component/Settings/Content/Quran/Section/Transliteration.tsx
// FIX: the previous import used camelCase names (`fetchTransliterationList`,
// `TransliterationListEntry`) that don't exist in Quran-API.ts. The real
// exports are `Fetch_Transliteration_List` and `Transliteration_List_Entry`,
// and the entry shape is capitalized: { ID, Name, Language }.
// FIX: Offline-DB.ts (buildTransliterationPath / isAvailableOffline /
// downloadForOfflineUse) isn't a real module — there's no standalone
// offline-file abstraction. Service-Worker-Cache-Store.ts is what actually
// persists data, and it only exposes namespaced get/save/delete helpers
// (Suwar-Metadata, Surah, Ayaat, Kalimaat), keyed via Build_Surah_Key.
//
// "Downloading" a transliterator Now means: fetch that Edition_Name's Ayah
// text for every Surah (which Fetch_Surah_Transliteration already caches
// into the "Ayaat" namespace via Save_Ayaat_Locally internally), then
// record a completion marker under the "Kalimaat" namespace since that's
// the only generic write-a-value-under-a-key primitive that's exported.
//
// NOTE: there is no Delete_Saved_Ayaat export, so deleting a download can
// only remove the completion marker below — it can't purge the underlying
// per-Surah Ayah cache entries. That's a real gap in Service-Worker-Cache-Store,
// not an oversight here.
const NONE_ID = "None";
const TRANSLITERATION_TOTAL_SURAH_COUNT = 114;

const Build_Transliteration_Download_Marker_Key = (Edition_ID: string) => `Transliteration-Download::${Edition_ID}`;

const Is_Transliterator_Downloaded = async (Edition_ID: string): Promise<boolean> => {
  const Marker = await Get_Saved_Kalimaat<boolean>(Build_Transliteration_Download_Marker_Key(Edition_ID));
  return Marker === true;
};

const Download_Transliterator = async (Edition_ID: string): Promise<void> => {
  const Surah_Numbers = Array.from({ length: TRANSLITERATION_TOTAL_SURAH_COUNT }, (_, Idx) => Idx + 1);

  const Results = await Promise.allSettled(
    Surah_Numbers.map((Surah_Number) =>
      Fetch_Surah_Transliteration(Surah_Number, Edition_ID, /* Need_Ayah */ true, /* Need_Word */ false)
    )
  );

  const Failed = Results.filter((R) => R.status === "rejected");
  if (Failed.length > 0) {
    throw new Error(`Failed to cache ${Failed.length}/${TRANSLITERATION_TOTAL_SURAH_COUNT} Surahs for "${Edition_ID}".`);
  }

  await Save_Kalimaat_Locally(Build_Transliteration_Download_Marker_Key(Edition_ID), true);
};

const Remove_Transliterator_Download = (Edition_ID: string): Promise<void> =>
  Delete_Saved_Kalimaat(Build_Transliteration_Download_Marker_Key(Edition_ID));

export function Transliteration() {
  const Is_Mobile = Use_Is_Mobile();
  const [Is_Loading_Corpus_Data, Set_Is_Loading] = useState(true);
  const [Show_Transliterator_List, Set_Show_Transliterator_List] = useState(false);
  const [Search_Query, Set_Search_Query] = useState("");

  const [Available_Transliterators, Set_Available_Transliterators] = useState<Transliteration_List_Entry[]>([]);

  const [Downloaded_IDs, Set_Downloaded_IDs] = useState<string[]>([]);
  const [Downloading_IDs, Set_Downloading_IDs] = useState<string[]>([]);

  const [Expanded_Active_Langs, Set_Expanded_Active_Langs] = useState<string[]>([]);
  const [Expanded_Inactive_Langs, Set_Expanded_Inactive_Langs] = useState<string[]>([]);

  const {
    Selected_Ayah_Transliterator,
    Set_Selected_Ayah_Transliterator,
    Transliteration_Size,
    Set_Transliteration_Size,
  } = Use_UI();

  useEffect(() => {
    async function Load_Transliterators() {
      try {
        const list = await Fetch_Transliteration_List();
        Set_Available_Transliterators(list);

        if (list.length > 0) {
          Set_Expanded_Inactive_Langs([list[0].Language]);
        }
      } catch (err) {
        console.error("error fetching transliterator list:", err);
      } finally {
        Set_Is_Loading(false);
      }
    }

    if (Available_Transliterators.length === 0) {
      Load_Transliterators();
    } else {
      Set_Is_Loading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FIX: check the real completion marker in Service-Worker-Cache-Store
  // instead of assuming everything starts "not Downloaded" after remount.
  useEffect(() => {
    let Cancelled = false;

    async function Check_Existing_Downloads() {
      if (Available_Transliterators.length === 0) return;

      const Checks = await Promise.all(
        Available_Transliterators.map(async (item) => {
          const Downloaded = await Is_Transliterator_Downloaded(item.ID);
          return Downloaded ? item.ID : null;
        })
      );

      if (!Cancelled) {
        Set_Downloaded_IDs(Checks.filter((id): id is string => id !== null));
      }
    }

    Check_Existing_Downloads();
    return () => {
      Cancelled = true;
    };
  }, [Available_Transliterators]);

  const Toggle_Active_Lang = (Language: string) => {
    Set_Expanded_Active_Langs((prev) =>
      prev.includes(Language) ? prev.filter((l) => l !== Language) : [...prev, Language]
    );
  };

  const Toggle_Inactive_Lang = (Language: string) => {
    Set_Expanded_Inactive_Langs((prev) =>
      prev.includes(Language) ? prev.filter((l) => l !== Language) : [...prev, Language]
    );
  };

  // FIX: real download — pulls every Surah's Ayah text through
  // Fetch_Surah_Transliteration (which caches via Save_Ayaat_Locally),
  // then writes a completion marker, instead of faking a delay.
  const Handle_Download = async (item: Transliteration_List_Entry) => {
    Set_Downloading_IDs((prev) => [...prev, item.ID]);

    try {
      await Download_Transliterator(item.ID);
      Set_Downloaded_IDs((prev) => [...prev, item.ID]);
    } catch (err) {
      console.error(`Failed to download transliterator "${item.ID}":`, err);
    } finally {
      Set_Downloading_IDs((prev) => prev.filter((i) => i !== item.ID));
    }
  };

  // FIX: clears the real completion marker via Delete_Saved_Kalimaat.
  // (Underlying per-Surah Ayaat cache entries aren't purged — see the
  // Note above on the missing Delete_Saved_Ayaat export.)
  const Handle_Delete_Download = async (id: string) => {
    try {
      await Remove_Transliterator_Download(id);
    } catch (err) {
      console.error(`Failed to remove download marker for "${id}":`, err);
    } finally {
      Set_Downloaded_IDs((prev) => prev.filter((item) => item !== id));
    }
  };

  const Filtered_Items = Available_Transliterators.filter(
    (item) =>
      item.Name.toLowerCase().includes(Search_Query.toLowerCase()) ||
      item.Language.toLowerCase().includes(Search_Query.toLowerCase())
  );

  // Single-select: "Active" is just the one currently selected transliterator.
  const Active_List = Filtered_Items.filter((item) => item.ID === Selected_Ayah_Transliterator);
  const Inactive_List = Filtered_Items.filter((item) => item.ID !== Selected_Ayah_Transliterator);

  const Active_By_Language = Active_List.reduce<Record<string, Transliteration_List_Entry[]>>(
    (acc, item) => {
      acc[item.Language] = acc[item.Language] || [];
      acc[item.Language].push(item);
      return acc;
    },
    {}
  );

  const Inactive_By_Language = Inactive_List.reduce<Record<string, Transliteration_List_Entry[]>>(
    (acc, item) => {
      acc[item.Language] = acc[item.Language] || [];
      acc[item.Language].push(item);
      return acc;
    },
    {}
  );

  if (Is_Loading_Corpus_Data) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading transliterators...</span>
      </div>
    );
  }

  if (Is_Mobile && Show_Transliterator_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Transliterator_List}
        On_Close={() => Set_Show_Transliterator_List(false)}
        title="Select Transliterator"
        options={Available_Transliterators.map((t) => ({
          id: t.ID,
          label: `${t.Language} - ${t.Name}`,
        }))}
        Selected_ID={Selected_Ayah_Transliterator}
        onSelect={Set_Selected_Ayah_Transliterator}
      />
    );
  }

  const Has_Active = Active_List.length > 0 && Selected_Ayah_Transliterator !== NONE_ID;

  return (
    <div className="space-y-4">
      {/* font Size Slider */}
      {Selected_Ayah_Transliterator !== NONE_ID && (
        <Card className="py-2.5 px-4 bg-card">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-sm whitespace-nowrap">
              font Size: {Transliteration_Size}
            </span>
            <Slider
              value={[Transliteration_Size]}
              onValueChange={(value) => Set_Transliteration_Size(value[0])}
              min={1}
              max={10}
              Step={1}
              className="flex-1"
            />
          </div>
        </Card>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 Top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search Languages or transliterators..."
          value={Search_Query}
          On_Change={(e) => Set_Search_Query(e.target.value)}
          className="pl-10 bg-card border-2 border-black dark:border-white rounded-full focus:border-primary transition-colors"
        />
      </div>

      {/* Active Container */}
      {Has_Active && (
        <Container className="p-4 space-y-3 bg-card">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Active
          </h3>

          <div className="space-y-3">
            {Object.entries(Active_By_Language).map(([Language, items]) => {
              const Is_Expanded = Expanded_Active_Langs.includes(Language);

              return (
                <div
                  key={Language}
                  className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                    Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                  }`}
                >
                  <button
                    onClick={() => Toggle_Active_Lang(Language)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Language}</span>
                      <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                        {items.length}
                      </span>
                    </div>
                    {Is_Expanded ? (
                      <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                    ) : (
                      <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                    )}
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                      Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-3 pb-3 pt-1 space-y-2">
                        {items.map((item) => {
                          const Is_Downloaded = Downloaded_IDs.includes(item.ID);
                          const Is_Downloading = Downloading_IDs.includes(item.ID);

                          return (
                            <div
                              key={item.ID}
                              onClick={() =>
                                Set_Selected_Ayah_Transliterator(
                                  item.ID === Selected_Ayah_Transliterator ? NONE_ID : item.ID
                                )
                              }
                              className="flex items-center justify-between px-4 py-2.5 rounded-full border-2 border-primary bg-card hover:bg-muted cursor-pointer transition-all"
                            >
                              <div className="flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-primary" />
                                <span className="text-sm font-medium">{item.Name}</span>
                              </div>

                              <div onClick={(e) => e.stopPropagation()}>
                                {Is_Downloading ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                  >
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Downloading...</span>
                                  </Button>
                                ) : Is_Downloaded ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => Handle_Delete_Download(item.ID)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    onClick={() => Handle_Download(item)}
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Download</span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      )}

      {/* Inactive Container */}
      <Container className="p-4 space-y-3 bg-card">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Inactive
        </h3>

        {Object.keys(Inactive_By_Language).length === 0 ? (
          <div className="text-sm text-muted-foreground italic text-center py-2">
            No other transliterators available.
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(Inactive_By_Language).map(([Language, items]) => {
              const Is_Expanded = Expanded_Inactive_Langs.includes(Language);

              return (
                <div
                  key={Language}
                  className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                    Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                  }`}
                >
                  <button
                    onClick={() => Toggle_Inactive_Lang(Language)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Language}</span>
                      <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                        {items.length}
                      </span>
                    </div>
                    {Is_Expanded ? (
                      <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                    ) : (
                      <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                    )}
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                      Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-3 pb-3 pt-1 space-y-2">
                        {items.map((item) => {
                          const Is_Downloaded = Downloaded_IDs.includes(item.ID);
                          const Is_Downloading = Downloading_IDs.includes(item.ID);

                          return (
                            <div
                              key={item.ID}
                              onClick={() => Set_Selected_Ayah_Transliterator(item.ID)}
                              className="flex items-center justify-between px-4 py-2 rounded-full border border-border bg-card hover:bg-muted cursor-pointer transition-all"
                            >
                              <span className="text-sm font-medium">{item.Name}</span>

                              <div onClick={(e) => e.stopPropagation()}>
                                {Is_Downloading ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                  >
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Downloading...</span>
                                  </Button>
                                ) : Is_Downloaded ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => Handle_Delete_Download(item.ID)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    onClick={() => Handle_Download(item)}
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Download</span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

// ===== Inlined from Quran/Layout.tsx =====
// Component/Settings/Content/Quran/Section/Layout.tsx
export function Layout() {
  const { 
    layout, 
    Set_Layout,
    Hide_Ayaat,           // add to Use_App
    Set_Hide_Ayaat,        // add to Use_App
    Hide_Verse_Markers,     // add to Use_App
    Set_Hide_Ayah_Markers,  // add to Use_App
  } = Use_UI();

  const options = [
    { id: "Ayah" as const, label: "Ayah", icon: <AlignJustify className="h-3.5 w-3.5" /> },
    { id: "page" as const, label: "Page", icon: <BookOpen className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-3">
      {/* Layout Selection */}
      <Container className="!py-2.5 !px-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlignJustify className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">Layout</h3>
        </div>
        <div className="flex items-center gap-1">
          {options.map((opt) => (
            <Button
              key={opt.id}
              onClick={() => Set_Layout(opt.id)}
              className={Class_Names(
                "flex items-center gap-1.5 px-3 py-1.5 h-auto text-xs font-medium",
                layout === opt.id
                  ? "bg-primary text-primary-foreground"
                  : ""
              )}
            >
              {opt.icon}
              {opt.label}
            </Button>
          ))}
        </div>
      </Container>

      {/* Hide Verses toggle */}
      <div className="cursor-pointer">
        <Card 
          onClick={() => Set_Hide_Ayaat(!Hide_Ayaat)}
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Hide Verses
          </span>
          <Switch 
            id="hide-Ayaat" 
            checked={Hide_Ayaat} 
            onCheckedChange={Set_Hide_Ayaat} 
            size="md"
          />
        </Card>
      </div>

      {/* Hide Ayah Markers toggle */}
      <div className="cursor-pointer">
        <Card 
          onClick={() => Set_Hide_Ayah_Markers(!Hide_Verse_Markers)}
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Hide Ayah Markers
          </span>
          <Switch 
            id="hide-Ayah-markers" 
            checked={Hide_Verse_Markers} 
            onCheckedChange={Set_Hide_Ayah_Markers} 
            size="md"
          />
        </Card>
      </div>
    </div>
  );
}

// ===== Inlined from Quran/WBW.tsx =====
// Component/Settings/Content/Quran/Section/Kalimah-Bi-Kalimah.tsx
type Display_Mode = "hover" | "inline" | "both";
type WBW_Translation_Item = Translation_List_Entry;

const WBW_TOTAL_SURAH_COUNT = 114;

const Build_Word_By_Word_Translation_Marker_Key = (Edition_ID: string) => `WBW-Translation-Download::${Edition_ID}`;
const Build_Word_By_Word_Transliteration_Marker_Key = (Edition_ID: string) => `WBW-Transliteration-Download::${Edition_ID}`;

const Is_WBW_Downloaded = async (Marker_Key: string): Promise<boolean> => {
  const Marker = await Get_Saved_Kalimaat<boolean>(Marker_Key);
  return Marker === true;
};

const Download_Word_By_Word_Translation = async (Edition_ID: string): Promise<void> => {
  const Surah_Numbers = Array.from({ length: WBW_TOTAL_SURAH_COUNT }, (_, Idx) => Idx + 1);

  const Results = await Promise.allSettled(
    Surah_Numbers.map((Surah_Number) =>
      Fetch_Surah_Translation(Surah_Number, Edition_ID, false, true)
    )
  );

  const Failed = Results.filter((R) => R.status === "rejected");
  if (Failed.length > 0) {
    throw new Error(`Failed to cache ${Failed.length}/${WBW_TOTAL_SURAH_COUNT} Surahs for "${Edition_ID}".`);
  }

  await Save_Kalimaat_Locally(Build_Word_By_Word_Translation_Marker_Key(Edition_ID), true);
};

const Download_Word_By_Word_Transliteration = async (Edition_ID: string): Promise<void> => {
  const Surah_Numbers = Array.from({ length: WBW_TOTAL_SURAH_COUNT }, (_, Idx) => Idx + 1);

  const Results = await Promise.allSettled(
    Surah_Numbers.map((Surah_Number) =>
      Fetch_Surah_Transliteration(Surah_Number, Edition_ID, false, true)
    )
  );

  const Failed = Results.filter((R) => R.status === "rejected");
  if (Failed.length > 0) {
    throw new Error(`Failed to cache ${Failed.length}/${WBW_TOTAL_SURAH_COUNT} Surahs for "${Edition_ID}".`);
  }

  await Save_Kalimaat_Locally(Build_Word_By_Word_Transliteration_Marker_Key(Edition_ID), true);
};

export function WBW() {
  const Is_Mobile = Use_Is_Mobile();

  const {
    Hover_Transliteration,
    Set_Hover_Transliteration,
    Inline_Transliteration,
    Set_Inline_Transliteration,
    Inline_Transliteration_Size,
    Set_Inline_Transliteration_Size,

    Hover_Translation,
    Set_Hover_Translation,
    Inline_Translation,
    Set_Inline_Translation,
    Inline_Translation_Size,
    Set_Inline_Translation_Size,
  } = Use_UI();

  const [WBW_Translations, Set_WBW_Translations] = useState<WBW_Translation_Item[]>([]);
  const [Available_Transliterations, Set_Available_Transliterations] = useState<
  { id: string; label: string }[]
>([{ id: "None", label: "None" }]);
  const [Is_Loading_List, Set_Is_Loading_List] = useState<boolean>(true);

  const [Search_Query, Set_Search_Query] = useState("");
  const [Downloaded_IDs, Set_Downloaded_IDs] = useState<string[]>([]);
  const [Downloading_IDs, Set_Downloading_IDs] = useState<string[]>([]);

  const [Expanded_Active_Langs, Set_Expanded_Active_Langs] = useState<string[]>(["English"]);
  const [Expanded_Inactive_Langs, Set_Expanded_Inactive_Langs] = useState<string[]>(["English"]);

  const [Show_Hover_Transliteration_List, Set_Show_Hover_Transliteration_List] = useState(false);
  const [Show_Inline_Transliteration_List, Set_Show_Inline_Transliteration_List] = useState(false);

  const Active_IDs = Array.from(
    new Set(
      [Hover_Translation, Inline_Translation].filter(
        (id): id is string => Boolean(id) && id !== "None"
      )
    )
  );

  const Get_Display_Mode = (id: string): Display_Mode => {
    const isHover = Hover_Translation === id;
    const isInline = Inline_Translation === id;

    if (isHover && isInline) return "both";
    if (isHover) return "hover";
    if (isInline) return "inline";
    return "both";
  };

  const Has_Inline_Translation = Inline_Translation && Inline_Translation !== "None";

  const Handle_Set_Mode = (id: string, Mode: Display_Mode) => {
    if (Mode === "hover") {
      Set_Hover_Translation(id);
      if (Inline_Translation === id) {
        Set_Inline_Translation("None");
      }
    } else if (Mode === "inline") {
      Set_Inline_Translation(id);
      if (Hover_Translation === id) {
        Set_Hover_Translation("None");
      }
    } else if (Mode === "both") {
      Set_Hover_Translation(id);
      Set_Inline_Translation(id);
    }
  };

  const Toggle_Active = (id: string) => {
    if (Active_IDs.includes(id)) {
      if (Hover_Translation === id) Set_Hover_Translation("None");
      if (Inline_Translation === id) Set_Inline_Translation("None");
    } else {
      Set_Hover_Translation(id);
      Set_Inline_Translation(id);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function Load_Options() {
      Set_Is_Loading_List(true);
      try {
        const [Translations, Transliterations] = await Promise.all([
          Fetch_Word_Translation_List(),
          Fetch_Word_Transliteration_List(),
        ]);

        if (isMounted) {
          if (Translations && Array.isArray(Translations) && Translations.length > 0) {
            Set_WBW_Translations(Translations);
          }

          if (Transliterations && Array.isArray(Transliterations) && Transliterations.length > 0) {
            const Mapped_Transliterations = Transliterations.map(
              (n: Transliteration_List_Entry) => ({
                id: n.ID,
                label: n.Name,
              })
            );

            Set_Available_Transliterations([
              { id: "None", label: "None" },
              ...Mapped_Transliterations,
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch WBW metadata:", err);
      } finally {
        if (isMounted) Set_Is_Loading_List(false);
      }
    }

    Load_Options();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let Cancelled = false;

    async function Check_Existing_Downloads() {
      if (WBW_Translations.length === 0) return;

      const Checks = await Promise.all(
        WBW_Translations.map(async (item) => {
          const Downloaded = await Is_WBW_Downloaded(Build_Word_By_Word_Translation_Marker_Key(item.ID));
          return Downloaded ? item.ID : null;
        })
      );

      if (!Cancelled) {
        Set_Downloaded_IDs((prev) => Array.from(new Set([...prev, ...Checks.filter((id): id is string => id !== null)])));
      }
    }

    Check_Existing_Downloads();
    return () => {
      Cancelled = true;
    };
  }, [WBW_Translations]);

  const Toggle_Active_Lang = (Language: string) => {
    Set_Expanded_Active_Langs((prev) =>
      prev.includes(Language) ? prev.filter((l) => l !== Language) : [...prev, Language]
    );
  };

  const Toggle_Inactive_Lang = (Language: string) => {
    Set_Expanded_Inactive_Langs((prev) =>
      prev.includes(Language) ? prev.filter((l) => l !== Language) : [...prev, Language]
    );
  };

  const Handle_Download = async (id: string) => {
    Set_Downloading_IDs((prev) => [...prev, id]);

    try {
      await Download_Word_By_Word_Translation(id);
      Set_Downloaded_IDs((prev) => [...prev, id]);
    } catch (err) {
      console.error(`Failed to download WBW Translation "${id}":`, err);
    } finally {
      Set_Downloading_IDs((prev) => prev.filter((item) => item !== id));
    }
  };

  const Handle_Delete_Download = async (id: string) => {
    try {
      await Delete_Saved_Kalimaat(Build_Word_By_Word_Translation_Marker_Key(id));
      Set_Downloaded_IDs((prev) => prev.filter((item) => item !== id));
    } catch (err) {
      console.error(`Failed to delete WBW Translation "${id}":`, err);
    }
  };

  const Filtered_Items = WBW_Translations.filter(
    (item) =>
      item.Name.toLowerCase().includes(Search_Query.toLowerCase()) ||
      item.Language.toLowerCase().includes(Search_Query.toLowerCase())
  );

  const Active_List = Filtered_Items.filter((item) => Active_IDs.includes(item.ID));
  const Inactive_List = Filtered_Items.filter((item) => !Active_IDs.includes(item.ID));

  const Active_By_Language = Active_List.reduce<Record<string, WBW_Translation_Item[]>>((acc, item) => {
    acc[item.Language] = acc[item.Language] || [];
    acc[item.Language].push(item);
    return acc;
  }, {});

  const Inactive_By_Language = Inactive_List.reduce<Record<string, WBW_Translation_Item[]>>((acc, item) => {
    acc[item.Language] = acc[item.Language] || [];
    acc[item.Language].push(item);
    return acc;
  }, {});

  const Render_Dropdown = (
    items: { id: string; label: string }[],
    Current_Value: string,
    Current_Label: string,
    On_Change: (value: string) => void,
    label: string
  ) => (
    <Dropdown_Menu>
      <Dropdown_Menu_Trigger asChild>
        <Button
          variant="secondary"
          className="w-full flex items-center justify-between px-4 py-2 h-auto group bg-card hover:bg-muted"
          fullWidth
        >
          <span className="text-sm font-medium">{label}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">{Current_Label}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </Button>
      </Dropdown_Menu_Trigger>
      <Dropdown_Menu_Content align="end" className="w-56 bg-card">
        {items.map((item) => (
          <Dropdown_Menu_Item
            key={item.id}
            onClick={() => On_Change(item.id)}
            className="flex items-center justify-between cursor-pointer hover:bg-muted"
          >
            <span>{item.label}</span>
            {Current_Value === item.id && <Check className="h-4 w-4 text-primary" />}
          </Dropdown_Menu_Item>
        ))}
      </Dropdown_Menu_Content>
    </Dropdown_Menu>
  );

  const Render_Mobile_Button = (onClick: () => void, Current_Label: string, label: string) => (
    <Button
      onClick={onClick}
      variant="secondary"
      className="w-full flex items-center justify-between px-4 py-2 h-auto group bg-card hover:bg-muted"
      fullWidth
    >
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{Current_Label}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </div>
    </Button>
  );

  const Current_Hover_Transliteration_Label =
    Available_Transliterations.find((t) => t.id === Hover_Transliteration)?.label || "None";
  const Current_Inline_Transliteration_Label =
    Available_Transliterations.find((t) => t.id === Inline_Transliteration)?.label || "None";

  if (Is_Mobile && Show_Hover_Transliteration_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Hover_Transliteration_List}
        On_Close={() => Set_Show_Hover_Transliteration_List(false)}
        title="Select Hover Transliteration"
        options={Available_Transliterations}
        Selected_ID={Hover_Transliteration}
        onSelect={(id) => Set_Hover_Transliteration(id)}
      />
    );
  }

  if (Is_Mobile && Show_Inline_Transliteration_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Inline_Transliteration_List}
        On_Close={() => Set_Show_Inline_Transliteration_List(false)}
        title="Select Inline Transliteration"
        options={Available_Transliterations}
        Selected_ID={Inline_Transliteration}
        onSelect={(id) => Set_Inline_Transliteration(id)}
      />
    );
  }

  const Has_Active = Active_List.length > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="relative rounded-[40px] bg-card border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <p className="text-xs font-medium text-foreground">WBW Translation</p>
        </div>

        {Has_Inline_Translation && (
          <Card className="py-2.5 px-4 bg-card">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-sm whitespace-nowrap">
                Inline Translation Size: {Inline_Translation_Size || 5}
              </span>
              <Slider
                value={[Inline_Translation_Size || 5]}
                onValueChange={(value) => Set_Inline_Translation_Size(value[0])}
                min={1}
                max={10}
                Step={1}
                className="flex-1"
              />
            </div>
          </Card>
        )}

        <div className="relative">
          <Search className="absolute left-4 Top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search Languages or WBW translators..."
            value={Search_Query}
            On_Change={(e) => Set_Search_Query(e.target.value)}
            className="pl-10 bg-card border-2 border-black dark:border-white rounded-full focus:border-primary transition-colors"
          />
        </div>

        {Has_Active && (
          <Container className="p-4 space-y-3 bg-card">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Active
            </h3>

            <div className="space-y-3">
              {Object.entries(Active_By_Language).map(([Language, items]) => {
                const Is_Expanded = Expanded_Active_Langs.includes(Language);

                return (
                  <div
                    key={Language}
                    className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                      Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                    }`}
                  >
                    <button
                      onClick={() => Toggle_Active_Lang(Language)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{Language}</span>
                        <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                          {items.length}
                        </span>
                      </div>
                      {Is_Expanded ? (
                        <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                      ) : (
                        <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                      )}
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                        Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-3 pb-3 pt-1 space-y-2">
                          {items.map((item) => {
                            const Is_Downloaded = Downloaded_IDs.includes(item.ID);
                            const Is_Downloading = Downloading_IDs.includes(item.ID);
                            const Current_Mode = Get_Display_Mode(item.ID);

                            return (
                              <div
                                key={item.ID}
                                onClick={() => Toggle_Active(item.ID)}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 rounded-[20px] sm:rounded-full border-2 border-primary bg-card hover:bg-muted cursor-pointer transition-all"
                              >
                                <span className="text-sm font-medium">{item.Name}</span>

                                <div
                                  className="flex items-center gap-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="flex items-center bg-muted p-1 rounded-full text-xs border border-border">
                                    <button
                                      type="button"
                                      onClick={() => Handle_Set_Mode(item.ID, "hover")}
                                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-all ${
                                        Current_Mode === "hover"
                                          ? "bg-card text-foreground font-semibold shadow-xs"
                                          : "text-muted-foreground hover:text-foreground"
                                      }`}
                                    >
                                      Hover
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => Handle_Set_Mode(item.ID, "inline")}
                                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-all ${
                                        Current_Mode === "inline"
                                          ? "bg-card text-foreground font-semibold shadow-xs"
                                          : "text-muted-foreground hover:text-foreground"
                                      }`}
                                    >
                                      Inline
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => Handle_Set_Mode(item.ID, "both")}
                                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-all ${
                                        Current_Mode === "both"
                                          ? "bg-card text-foreground font-semibold shadow-xs"
                                          : "text-muted-foreground hover:text-foreground"
                                      }`}
                                    >
                                      Both
                                    </button>
                                  </div>

                                  {Is_Downloading ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      disabled
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    >
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      <span>Downloading...</span>
                                    </Button>
                                  ) : Is_Downloaded ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                      onClick={() => Handle_Delete_Download(item.ID)}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      <span>Delete</span>
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                      onClick={() => Handle_Download(item.ID)}
                                    >
                                      <Download className="h-3.5 w-3.5" />
                                      <span>Download</span>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Container>
        )}

        <Container className="p-4 space-y-3 bg-card">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Inactive
          </h3>

          {Is_Loading_List ? (
            <div className="flex items-center justify-center py-4 text-muted-foreground gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Loading available Translations...</span>
            </div>
          ) : Object.keys(Inactive_By_Language).length === 0 ? (
            <div className="text-sm text-muted-foreground italic text-center py-2">
              All available WBW Translations are Active.
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(Inactive_By_Language).map(([Language, items]) => {
                const Is_Expanded = Expanded_Inactive_Langs.includes(Language);

                return (
                  <div
                    key={Language}
                    className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                      Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                    }`}
                  >
                    <button
                      onClick={() => Toggle_Inactive_Lang(Language)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{Language}</span>
                        <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                          {items.length}
                        </span>
                      </div>
                      {Is_Expanded ? (
                        <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                      ) : (
                        <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                      )}
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                        Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-3 pb-3 pt-1 space-y-2">
                          {items.map((item) => {
                            const Is_Downloaded = Downloaded_IDs.includes(item.ID);
                            const Is_Downloading = Downloading_IDs.includes(item.ID);

                            return (
                              <div
                                key={item.ID}
                                onClick={() => Toggle_Active(item.ID)}
                                className="flex items-center justify-between px-4 py-2 rounded-full border border-border bg-card hover:bg-muted cursor-pointer transition-all"
                              >
                                <span className="text-sm font-medium">{item.Name}</span>

                                <div onClick={(e) => e.stopPropagation()}>
                                  {Is_Downloading ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      disabled
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    >
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      <span>Downloading...</span>
                                    </Button>
                                  ) : Is_Downloaded ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                      onClick={() => Handle_Delete_Download(item.ID)}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      <span>Delete</span>
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                      onClick={() => Handle_Download(item.ID)}
                                    >
                                      <Download className="h-3.5 w-3.5" />
                                      <span>Download</span>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Container>
      </div>

      <div className="space-y-3">
        <div className="relative rounded-[40px] bg-card border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
          <p className="text-xs font-medium text-foreground">WBW Transliteration</p>
        </div>

        {Is_Mobile
          ? Render_Mobile_Button(
              () => Set_Show_Hover_Transliteration_List(true),
              Current_Hover_Transliteration_Label,
              "Hover Transliteration"
            )
          : Render_Dropdown(
              Available_Transliterations,
              Hover_Transliteration,
              Current_Hover_Transliteration_Label,
              (id) => Set_Hover_Transliteration(id),
              "Hover Transliteration"
            )}

        {Is_Mobile
          ? Render_Mobile_Button(
              () => Set_Show_Inline_Transliteration_List(true),
              Current_Inline_Transliteration_Label,
              "Inline Transliteration"
            )
          : Render_Dropdown(
              Available_Transliterations,
              Inline_Transliteration,
              Current_Inline_Transliteration_Label,
              (id) => Set_Inline_Transliteration(id),
              "Inline Transliteration"
            )}

        {Inline_Transliteration !== "None" && (
          <Card className="py-2.5 px-4 bg-card">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-sm whitespace-nowrap">
                Transliteration Size: {Inline_Transliteration_Size || 5}
              </span>
              <Slider
                value={[Inline_Transliteration_Size || 5]}
                onValueChange={(val) => Set_Inline_Transliteration_Size(val[0])}
                min={1}
                max={10}
                Step={1}
                className="flex-1"
              />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ===== Inlined from Quran/Audio.tsx =====
export function Audio() {
  const Is_Mobile = Use_Is_Mobile();
  const [Show_Reciter_List, Set_Show_Reciter_List] = useState(false);
  const [Search_Query, Set_Search_Query] = useState("");

  const {
    Selected_Reciter,
    Set_Selected_Reciter,
    Auto_Scroll_During_Playback,
    Set_Auto_Scroll_During_Playback,
    Hover_Recitation,
    Set_Hover_Recitation,
    Record_Audio_Enabled,
    Set_Record_Audio_Enabled,
  } = Use_UI();

  const Filtered_Reciters = Reciters.filter((Reciter) =>
    Reciter.label.toLowerCase().includes(Search_Query.toLowerCase())
  );

  if (Is_Mobile && Show_Reciter_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Reciter_List}
        On_Close={() => Set_Show_Reciter_List(false)}
        title="Select Reciter"
        options={Reciters}
        Selected_ID={Selected_Reciter}
        onSelect={Set_Selected_Reciter}
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Record Toggle */}
      <div className="cursor-pointer">
        <Card
          onClick={() => Set_Record_Audio_Enabled(!Record_Audio_Enabled)}
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Record Recitation
          </span>
          <Switch
            id="record-Mode"
            checked={Record_Audio_Enabled}
            onCheckedChange={Set_Record_Audio_Enabled}
            size="md"
          />
        </Card>
      </div>

      {/* Play recitation on Kalimah click */}
      <div className="cursor-pointer">
        <Card
          onClick={() => Set_Hover_Recitation(!Hover_Recitation)}
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Recitation on Kalimah Click
          </span>
          <Switch
            id="Kalimah-click-recitation"
            checked={Hover_Recitation}
            onCheckedChange={Set_Hover_Recitation}
            size="md"
          />
        </Card>
      </div>

      {/* Auto-scroll Toggle */}
      <div className="cursor-pointer">
        <Card
          onClick={() =>
            Set_Auto_Scroll_During_Playback(!Auto_Scroll_During_Playback)
          }
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Auto-scroll
          </span>
          <Switch
            id="auto-scroll"
            checked={Auto_Scroll_During_Playback}
            onCheckedChange={Set_Auto_Scroll_During_Playback}
            size="md"
          />
        </Card>
      </div>

      {/* Reciter Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search reciters..."
          value={Search_Query}
          onChange={(e) => Set_Search_Query(e.target.value)}
          className="pl-10 bg-muted/30 border-2 border-black dark:border-white rounded-[40px] focus:border-primary transition-colors"
        />
      </div>

      {/* Reciter List */}
      <div className="space-y-2">
        {Filtered_Reciters.map((Reciter) => {
          const Is_Selected = Selected_Reciter === Reciter.id;
          return (
            <Button
              key={Reciter.id}
              On_Click={() => Set_Selected_Reciter(Reciter.id)}
              fullWidth
              Active={Is_Selected}
              className="justify-between"
            >
              <span className="text-sm font-medium">{Reciter.label}</span>
              {Is_Selected && <Check className="h-4 w-4" />}
            </Button>
          );
        })}
        {Filtered_Reciters.length === 0 && (
          <div className="text-center py-4 text-muted-foreground text-sm">
            No reciters found
          </div>
        )}
      </div>
    </div>
  );
}

// ===== Inlined from Quran/Arabic.tsx =====
// Component/Settings/Content/Quran/Section/Arabic.tsx
export function Arabic() {
  const Is_Mobile = Use_Is_Mobile();
  const [Show_Font_List, Set_Show_Font_List] = useState(false);
  
  const {
    Show_Arabic_Text,
    Set_Show_Arabic_Text,
    Quran_Font,
    Set_Quran_Font,
    fontSize,
    Set_Font_Size,
  } = Use_UI();
  
  const Current_Font_Label = (() => {
    if (Quran_Font === "IndoPak") return "IndoPak";
    return KFGQPC_Variants.find(o => o.id === Quran_Font)?.label || "Uthmani Hafs";
  })();

  const Font_Options = [
    { id: "Uthmani", label: "QPC Uthmani Hafs" },
    { id: "Uthmani_V1", label: "King Fahad Complex V1" },
    { id: "Uthmani_V2", label: "King Fahad Complex V2" },
    { id: "Uthmani_V4", label: "King Fahad Complex V4" },
    { id: "IndoPak", label: "IndoPak" },
  ];

  const Open_Font_Picker = () => {
    // Push modal onto Stack – saves current state and sets new Top bar
    Mobile_Settings_Store.Push_Modal(
      "Select font",
      true,
      () => Close_Font_Picker(),  // back button closes picker
      () => Close_Font_Picker()   // close button also closes picker
    );
    Set_Show_Font_List(true);
  };

  const Close_Font_Picker = () => {
    Set_Show_Font_List(false);
    // Pop modal – restores previous store state
    Mobile_Settings_Store.Pop_Modal();
  };

  if (Is_Mobile && Show_Font_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Font_List}
        On_Close={Close_Font_Picker}
        title="Select font"
        options={Font_Options}
        Selected_ID={Quran_Font}
        onSelect={(id) => {
          Set_Quran_Font(id);
          Close_Font_Picker();
        }}
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="relative rounded-[40px] bg-white dark:bg-black border-2 border-black dark:border-white transition-all Duration-200 py-1 px-3 inline-flex">
        <div className="flex items-center gap-2">
          <Type className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground">Arabic text</h3>
        </div>
      </div>

      {/* Show Arabic Toggle */}
      <div className="cursor-pointer">
        <Card 
          onClick={() => Set_Show_Arabic_Text(!Show_Arabic_Text)}
          className="py-2.5 px-4 flex items-center justify-between transition-all group"
        >
          <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
            Show Arabic
          </span>
          <Switch 
            id="show-Arabic" 
            checked={Show_Arabic_Text} 
            onCheckedChange={Set_Show_Arabic_Text} 
            size="md"
          />
        </Card>
      </div>

      {/* font Selection */}
      {Is_Mobile ? (
        <Button
          onClick={Open_Font_Picker}
          variant="secondary"
          className="w-full flex items-center justify-between px-4 py-2 h-auto group"
          fullWidth
        >
          <span className="text-sm font-medium [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">font</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
              {Current_Font_Label}
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black" />
          </div>
        </Button>
      ) : (
        <Dropdown_Menu>
          <Dropdown_Menu_Trigger asChild>
            <Button
              variant="secondary"
              className="w-full flex items-center justify-between px-4 py-2 h-auto group"
              fullWidth
            >
              <span className="text-sm font-medium [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">font</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black">
                  {Current_Font_Label}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black" />
              </div>
            </Button>
          </Dropdown_Menu_Trigger>
          <Dropdown_Menu_Content align="end" className="w-56">
            {Font_Options.map((opt) => (
              <Dropdown_Menu_Item
                key={opt.id}
                onClick={() => Set_Quran_Font(opt.id)}
                className="flex items-center justify-between cursor-pointer"
              >
                <span>{opt.label}</span>
                {Quran_Font === opt.id && <Check className="h-4 w-4 text-primary" />}
              </Dropdown_Menu_Item>
            ))}
          </Dropdown_Menu_Content>
        </Dropdown_Menu>
      )}

      {/* font Size Slider */}
      <div className="cursor-pointer">
        <Card className="py-2.5 px-4 transition-all group">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-sm [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black whitespace-nowrap">
              font Size: {fontSize}
            </span>
            <Slider
              value={[fontSize]}
              onValueChange={(value) => Set_Font_Size(value[0])}
              min={1}
              max={10}
              Step={1}
              className="flex-1"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

// ===== Inlined from Quran/Translation.tsx =====
// Component/Settings/Content/Quran/Section/Translation.tsx
const Total_Surah_Count = 114;

const Build_Translation_Download_Marker_Key = (Edition_ID: string) => `Translation-Download::${Edition_ID}`;

const Is_Translation_Downloaded = async (Edition_ID: string): Promise<boolean> => {
  const Marker = await Get_Saved_Kalimaat<boolean>(Build_Translation_Download_Marker_Key(Edition_ID));
  return Marker === true;
};

const Download_Translation = async (Edition_ID: string): Promise<void> => {
  const Surah_Numbers = Array.from({ length: Total_Surah_Count }, (_, Idx) => Idx + 1);

  const Results = await Promise.allSettled(
    Surah_Numbers.map((Surah_Number) =>
      Fetch_Surah_Translation(Surah_Number, Edition_ID, /* Need_Ayah */ true, /* Need_Word */ false)
    )
  );

  const Failed = Results.filter((R) => R.status === "rejected");
  if (Failed.length > 0) {
    throw new Error(`Failed to cache ${Failed.length}/${Total_Surah_Count} Surahs for "${Edition_ID}".`);
  }

  await Save_Kalimaat_Locally(Build_Translation_Download_Marker_Key(Edition_ID), true);
};

const Remove_Translation_Download = (Edition_ID: string): Promise<void> =>
  Delete_Saved_Kalimaat(Build_Translation_Download_Marker_Key(Edition_ID));

export function Translation() {
  const Is_Mobile = Use_Is_Mobile();
  const [Is_Loading_Corpus_Data, Set_Is_Loading] = useState(true);
  const [Show_Translator_List, Set_Show_Translator_List] = useState(false);
  const [Search_Query, Set_Search_Query] = useState("");

  const [Downloaded_IDs, Set_Downloaded_IDs] = useState<string[]>([]);
  const [Downloading_IDs, Set_Downloading_IDs] = useState<string[]>([]);

  const [Expanded_Active_Langs, Set_Expanded_Active_Langs] = useState<string[]>([]);
  const [Expanded_Inactive_Langs, Set_Expanded_Inactive_Langs] = useState<string[]>([]);

  const {
    Translation_Font_Size,
    Set_Translation_Font_Size,
    Available_Translations,
    Set_Available_Translations,
    Active_Translation_IDs,
    Toggle_Translation,
  } = Use_UI();

  useEffect(() => {
    async function Load_Translations() {
      try {
        const List = await Fetch_Translation_List();
        Set_Available_Translations(List);

        if (List.length > 0) {
          Set_Expanded_Inactive_Langs([List[0].Language]);
        }
      } catch (Err) {
        console.error("error fetching Translation list:", Err);
      } finally {
        Set_Is_Loading(false);
      }
    }

    if (Available_Translations.length === 0) {
      Load_Translations();
    } else {
      Set_Is_Loading(false);
    }
  }, [Available_Translations.length, Set_Available_Translations]);

  useEffect(() => {
    let Cancelled = false;

    async function Check_Existing_Downloads() {
      if (Available_Translations.length === 0) return;

      const Checks = await Promise.all(
        Available_Translations.map(async (Item) => {
          const Downloaded = await Is_Translation_Downloaded(Item.ID);
          return Downloaded ? Item.ID : null;
        })
      );

      if (!Cancelled) {
        Set_Downloaded_IDs(Checks.filter((ID): ID is string => ID !== null));
      }
    }

    Check_Existing_Downloads();
    return () => {
      Cancelled = true;
    };
  }, [Available_Translations]);

  const Toggle_Active_Lang = (Language: string) => {
    Set_Expanded_Active_Langs((Prev) =>
      Prev.includes(Language) ? Prev.filter((L) => L !== Language) : [...Prev, Language]
    );
  };

  const Toggle_Inactive_Lang = (Language: string) => {
    Set_Expanded_Inactive_Langs((Prev) =>
      Prev.includes(Language) ? Prev.filter((L) => L !== Language) : [...Prev, Language]
    );
  };

  const Handle_Download = async (Item: Translation_List_Entry) => {
    Set_Downloading_IDs((Prev) => [...Prev, Item.ID]);

    try {
      await Download_Translation(Item.ID);
      Set_Downloaded_IDs((Prev) => [...Prev, Item.ID]);
    } catch (Err) {
      console.error(`Failed to download Translation "${Item.ID}":`, Err);
    } finally {
      Set_Downloading_IDs((Prev) => Prev.filter((I) => I !== Item.ID));
    }
  };

  const Handle_Delete_Download = async (ID: string) => {
    try {
      await Remove_Translation_Download(ID);
      Set_Downloaded_IDs((Prev) => Prev.filter((Item) => Item !== ID));
    } catch (Err) {
      console.error(`Failed to delete Translation "${ID}":`, Err);
    }
  };

  const Filtered_Items = Available_Translations.filter(
    (Item) =>
      Item.Name.toLowerCase().includes(Search_Query.toLowerCase()) ||
      Item.Language.toLowerCase().includes(Search_Query.toLowerCase())
  );

  const Active_List = Filtered_Items.filter((Item) =>
    Active_Translation_IDs.includes(Item.ID)
  );
  const Inactive_List = Filtered_Items.filter(
    (Item) => !Active_Translation_IDs.includes(Item.ID)
  );

  const Active_By_Language = Active_List.reduce<Record<string, Translation_List_Entry[]>>(
    (Acc, Item) => {
      Acc[Item.Language] = Acc[Item.Language] || [];
      Acc[Item.Language].push(Item);
      return Acc;
    },
    {}
  );

  const Inactive_By_Language = Inactive_List.reduce<Record<string, Translation_List_Entry[]>>(
    (Acc, Item) => {
      Acc[Item.Language] = Acc[Item.Language] || [];
      Acc[Item.Language].push(Item);
      return Acc;
    },
    {}
  );

  if (Is_Loading_Corpus_Data) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading Translations...</span>
      </div>
    );
  }

  if (Is_Mobile && Show_Translator_List) {
    return (
      <Mobile_Navigator
        Is_Open={Show_Translator_List}
        On_Close={() => Set_Show_Translator_List(false)}
        title="Select Translators"
        options={Available_Translations.map((T) => ({
          id: T.ID,
          label: `${T.Language} - ${T.Name}`,
        }))}
        Selected_ID={Active_Translation_IDs[0]}
        onSelect={Toggle_Translation}
      />
    );
  }

  const Has_Active = Active_List.length > 0;

  return (
    <div className="space-y-4">
      {/* Text Size Slider */}
      <Card className="py-2.5 px-4 bg-card">
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold text-sm whitespace-nowrap">
            Text Size: {Translation_Font_Size}
          </span>
          <Slider
            value={[Translation_Font_Size]}
            onValueChange={(Value) => Set_Translation_Font_Size(Value[0])}
            min={1}
            max={10}
            Step={1}
            className="flex-1"
          />
        </div>
      </Card>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 Top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search Languages or translators..."
          value={Search_Query}
          On_Change={(E) => Set_Search_Query(E.target.value)}
          className="pl-10 bg-card border-2 border-black dark:border-white rounded-full focus:border-primary transition-colors"
        />
      </div>

      {/* Active Container */}
      {Has_Active && (
        <Container className="p-4 space-y-3 bg-card">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Active
          </h3>

          <div className="space-y-3">
            {Object.entries(Active_By_Language).map(([Language, Items]) => {
              const Is_Expanded = Expanded_Active_Langs.includes(Language);

              return (
                <div
                  key={Language}
                  className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                    Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                  }`}
                >
                  <button
                    onClick={() => Toggle_Active_Lang(Language)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Language}</span>
                      <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                        {Items.length}
                      </span>
                    </div>
                    {Is_Expanded ? (
                      <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                    ) : (
                      <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                    )}
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                      Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-3 pb-3 pt-1 space-y-2">
                        {Items.map((Item) => {
                          const Is_Downloaded = Downloaded_IDs.includes(Item.ID);
                          const Is_Downloading = Downloading_IDs.includes(Item.ID);

                          return (
                            <div
                              key={Item.ID}
                              onClick={() => Toggle_Translation(Item.ID)}
                              className="flex items-center justify-between px-4 py-2.5 rounded-full border-2 border-primary bg-card hover:bg-muted cursor-pointer transition-all"
                            >
                              <span className="text-sm font-medium">{Item.Name}</span>

                              <div onClick={(E) => E.stopPropagation()}>
                                {Is_Downloading ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                  >
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Downloading...</span>
                                  </Button>
                                ) : Is_Downloaded ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => Handle_Delete_Download(Item.ID)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    onClick={() => Handle_Download(Item)}
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Download</span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      )}

      {/* Inactive Container */}
      <Container className="p-4 space-y-3 bg-card">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Inactive
        </h3>

        {Object.keys(Inactive_By_Language).length === 0 ? (
          <div className="text-sm text-muted-foreground italic text-center py-2">
            All available Translations are Active.
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(Inactive_By_Language).map(([Language, Items]) => {
              const Is_Expanded = Expanded_Inactive_Langs.includes(Language);

              return (
                <div
                  key={Language}
                  className={`border border-border bg-card transition-all Duration-150 overflow-hidden ${
                    Is_Expanded ? "rounded-2xl shadow-sm" : "rounded-full hover:bg-muted"
                  }`}
                >
                  <button
                    onClick={() => Toggle_Inactive_Lang(Language)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Language}</span>
                      <span className="flex items-center justify-center text-xs font-semibold h-5 min-w-[20px] px-1.5 rounded-full border border-border bg-card text-muted-foreground">
                        {Items.length}
                      </span>
                    </div>
                    {Is_Expanded ? (
                      <ChevronDown className="h-4 w-4 transition-transform Duration-300" />
                    ) : (
                      <ChevronRight className="h-4 w-4 transition-transform Duration-300" />
                    )}
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] Duration-300 ease-in-out ${
                      Is_Expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-3 pb-3 pt-1 space-y-2">
                        {Items.map((Item) => {
                          const Is_Downloaded = Downloaded_IDs.includes(Item.ID);
                          const Is_Downloading = Downloading_IDs.includes(Item.ID);

                          return (
                            <div
                              key={Item.ID}
                              onClick={() => Toggle_Translation(Item.ID)}
                              className="flex items-center justify-between px-4 py-2 rounded-full border border-border bg-card hover:bg-muted cursor-pointer transition-all"
                            >
                              <span className="text-sm font-medium">{Item.Name}</span>

                              <div onClick={(E) => E.stopPropagation()}>
                                {Is_Downloading ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                  >
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Downloading...</span>
                                  </Button>
                                ) : Is_Downloaded ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs text-destructive bg-card hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => Handle_Delete_Download(Item.ID)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="rounded-full gap-1.5 px-3 py-1 text-xs bg-card hover:bg-muted"
                                    onClick={() => Handle_Download(Item)}
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    <span>Download</span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}


interface Quran_Section { Key: string; Title: string; Component: ComponentType; }
const Quran_Sections: Quran_Section[] = [
  { Key: "Layout", Title: "Layout", Component: Layout },
  { Key: "Arabic", Title: "Arabic", Component: Arabic },
  { Key: "Translation", Title: "Translation", Component: Translation },
  { Key: "Transliteration", Title: "Transliteration", Component: Transliteration },
  { Key: "WBW", Title: "Word by Word", Component: WBW },
  { Key: "Audio", Title: "Audio", Component: Audio },
  { Key: "Hifz", Title: "Hifz", Component: Hifz },
  { Key: "Surah-Info", Title: "Surah Info", Component: Surah_Info },
  { Key: "Tafsir", Title: "Tafsir", Component: Tafsir },
];
function Quran_Content() {
  const { layout } = Use_UI();
  const [Open_Sections, Set_Open_Sections] = useState<Record<string, boolean>>({});
  const [Mounted_Sections, Set_Mounted_Sections] = useState<Record<string, boolean>>({});
  const Toggle_Section = useCallback((Key: string) => {
    Set_Mounted_Sections((Previous) => Previous[Key] ? Previous : { ...Previous, [Key]: true });
    Set_Open_Sections((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));
  }, []);
  return (
    <div className="w-full space-y-3">
      {Quran_Sections.filter(({ Key }) => !(layout === "page" && (Key === "Translation" || Key === "Transliteration")))
        .map(({ Key, Title, Component }) => (
          <div className="mb-3" key={Key}>
            <Accordion_Item Title={Title} IsOpen={!!Open_Sections[Key]} On_Toggle={() => Toggle_Section(Key)}>
              <div className="space-y-3">{Mounted_Sections[Key] && <Component />}</div>
            </Accordion_Item>
          </div>
        ))}
    </div>
  );
}
export function Quran() { return <Quran_Content />; }
export default Quran;
