import {
  MoreHorizontal,
  BookOpenText,
  FileText,
  Share2,
  Video,
  Code2,
  Info,
} from "lucide-react";

import { Class_Names } from "@/Library/Utility";
import { Use_Translation } from "@/Hook/Use-Translation";

import {
  Dropdown_Menu,
  Dropdown_Menu_Content,
  Dropdown_Menu_Item,
  Dropdown_Menu_Trigger,
} from "@Web/Component/UI/Dropdown-Menu";

import {
  Tooltip,
  Tooltip_Content,
  Tooltip_Provider,
  Tooltip_Trigger,
} from "@Web/Component/UI/Tooltip/Index";

import { Use_App } from "@Web/Context/App";
import { Use_UI } from "@Web/Context/UI/Index";

import {
  Word_Tooltip,
  Use_Audio_Playback,
  Get_Arabic_Field,
  Pick_Arabic_Text,
} from "../Utility";

import {
  useState,
  useMemo,
  useRef,
  useLayoutEffect,
  type ReactNode,
  type CSSProperties,
} from "react";

import { Container } from "@Web/Component/UI/Container/Index";
import { Button } from "@Web/Component/UI/Button/Index";
import { Dropdown } from "@Web/Component/UI/Dropdown/Index";

import { useQuery } from "@tanstack/react-query";

import { Fetch_Page_Sections_Corpus } from "@/Library/Quran-API";
import type { Page_Sections } from "@/Library/Quran-API";

import type { Kalimah } from "@/Library/Quran-Types";
import type { Ayah_Card_Properties } from "../Types";

import { Use_Cover_Surface } from "@Web/Component/UI/Page_Transition/Cover_Surface";

// ============================================================
// CONSTANTS
// ============================================================

const Arabic_Font_Fallback =
  "'Uthmani', 'Amiri', 'Traditional Arabic', serif";

const Latin_Text_Style: CSSProperties = {
  fontFamily: "var(--font-sans, ui-sans-serif, system-ui, sans-serif)",
  fontFeatureSettings: "normal",
  fontVariant: "normal",
  fontWeight: 400,
};

const Circular_Button = [
  "inline-flex shrink-0 w-[40px] h-[40px] rounded-full [&_*]:!rounded-full",
  "[&>*]:!w-[40px] [&>*]:!h-[40px] [&>*]:!min-w-[40px] [&>*]:!min-h-[40px]",
  "[&_button]:!w-[40px] [&_button]:!h-[40px] [&_button]:!min-w-[40px] [&_button]:!min-h-[40px] [&_button]:!p-0",
].join(" ");

const Footnote_Button_Size = 40;
const Action_Gap = 4;

// ============================================================
// SURFACE COLOR HELPERS
// ============================================================

function Get_Surface_Foreground_Color(
  Surface: ReturnType<typeof Use_Cover_Surface>
): string {
  if (!Surface) return "hsl(var(--foreground))";

  return (
    Surface.Text_Color ??
    (Surface.Is_Dark
      ? "hsl(210 5% 94%)"
      : "hsl(210 5% 4%)")
  );
}

function Get_Surface_Muted_Color(
  Surface: ReturnType<typeof Use_Cover_Surface>
): string {
  if (!Surface) return "hsl(var(--muted-foreground))";

  return Surface.Is_Dark
    ? "hsl(210 3% 58%)"
    : "hsl(210 3% 25%)";
}

// Leest het oppervlak op de plek waar het staat: binnen de Container
// levert dit het (omgekeerde) thema van de container, net als in Page_Card.
function Surface_Reader({
  children,
}: {
  children: (Surface: ReturnType<typeof Use_Cover_Surface>) => ReactNode;
}) {
  return <>{children(Use_Cover_Surface())}</>;
}

// ============================================================
// FOOTNOTES
// ============================================================

type Resolved_Footnote = {
  Number: number;
  Text: string;
};

function Extract_Footnote_Numbers(Raw_Translation: string): number[] {
  if (!Raw_Translation) return [];

  const Pattern = /(?:Master)?Footnote-(\d+)|\[(\d+)\]/gi;
  const Numbers = new Set<number>();
  let Match: RegExpExecArray | null;

  while ((Match = Pattern.exec(Raw_Translation)) !== null) {
    const Number = parseInt(Match[1] || Match[2], 10);
    if (Number > 0) Numbers.add(Number);
  }

  return Array.from(Numbers).sort((A, B) => A - B);
}

function Resolve_Footnote_Text(
  Footnotes_List: unknown,
  Footnote_Number: number,
  Surah_ID: number,
  Ayah_ID: number
): string | undefined {
  if (!Array.isArray(Footnotes_List) || Footnotes_List.length === 0) {
    return undefined;
  }

  if (typeof Footnotes_List[0] === "string") {
    return (Footnotes_List as string[])[Footnote_Number - 1];
  }

  const Entry = (Footnotes_List as any[]).find(
    (Footnote_Entry) =>
      Number(Footnote_Entry?.Footnote) === Footnote_Number &&
      (Footnote_Entry?.Surah == null ||
        Number(Footnote_Entry.Surah) === Surah_ID) &&
      (Footnote_Entry?.Ayah == null ||
        Number(Footnote_Entry.Ayah) === Ayah_ID)
  );

  return Entry?.Text;
}

function Render_Parsed_Translation(
  Raw_Translation: string
): ReactNode[] {
  if (!Raw_Translation) return [];

  const Pattern = /(?:Master)?Footnote-(\d+)|\[(\d+)\]/gi;
  const Elements: ReactNode[] = [];
  let Last_Index = 0;
  let Match: RegExpExecArray | null;

  while ((Match = Pattern.exec(Raw_Translation)) !== null) {
    const Match_Start = Match.index;
    const Match_End = Pattern.lastIndex;

    if (Match_Start > Last_Index) {
      Elements.push(Raw_Translation.substring(Last_Index, Match_Start));
    }

    const Footnote_Number = parseInt(Match[1] || Match[2], 10);

    Elements.push(
      <sup
        key={`fn-${Match_Start}-${Footnote_Number}`}
        className="ml-0.5 align-super text-[0.7em] font-semibold text-emerald-600 dark:text-emerald-400"
        aria-label={`Footnote ${Footnote_Number}`}
      >
        {Footnote_Number}
      </sup>
    );

    Last_Index = Match_End;
  }

  if (Last_Index < Raw_Translation.length) {
    Elements.push(Raw_Translation.substring(Last_Index));
  }

  return Elements;
}

// ============================================================
// TYPES
// ============================================================

type Surah_Header_Callbacks = {
  On_Info_Click?: () => void;
  On_Audio_Click?: () => void;
  On_Surah_Render_Click?: () => void;
};

// ============================================================
// AYAH CARD
// ============================================================

export function Ayah_Card({
  Ayah,
  Kalimah,
  Translation,
  Translations,
  Transliteration,
  Footnote,
  Surah,

  Show_Arabic_Text = true,
  Show_Translation = true,

  Translation_Font_Size,
  Transliteration_Font_Size = "0.875rem",

  Show_Transliteration = false,

  Hover_Translation,
  Hover_Transliteration,

  Inline_Translation,
  Inline_Transliteration,

  Ayah_Reference,

  Is_Highlighted,

  On_Notes_Click,
  On_Share_Click,
  On_Tafsir_Click,
  On_Embed_Click,
  On_Render_Click,
  On_Info_Click,
  On_Surah_Render_Click,
}: Ayah_Card_Properties & Surah_Header_Callbacks) {

  // ==========================================================
  // CONTEXT
  // ==========================================================

  const { t: Translate } = Use_Translation();

  const {
    Play_Ayah_Audio: Play_Ayah,
    Active_Ayah,
    Active_Kalimah,
  } = Use_App();

  const {
    Hover_Recitation,
    fontSize,
    Quran_Font,
    Settings,
  } = Use_UI();

  const {
    Play_Kalimah_Audio,
    Is_Playing,
  } = Use_Audio_Playback(
    Number(Surah?.Surah ?? Surah?.id ?? 1)
  );

  // ==========================================================
  // AYAH IDENTIFIERS
  // ==========================================================

  const Surah_Id = Number(
    Surah?.Surah ?? Surah?.id ?? 1
  );

  const Ayah_ID = Number(
    Ayah?.Ayah ??
    (Ayah as any)?.Ayah_ID ??
    (Ayah as any)?.verse_number ??
    1
  );

  const [Hovered_Ayah, Set_Hovered_Ayah] =
    useState<number | null>(null);

  const [Footnotes_Open, Set_Footnotes_Open] = useState(false);

  // De footnote-container is even breed als de ayah-container.
  const Card_Reference = useRef<HTMLDivElement>(null);
  const [Card_Width, Set_Card_Width] = useState(0);

  useLayoutEffect(() => {
    const Element = Card_Reference.current;
    if (!Element) return;

    const Update = () => Set_Card_Width(Element.offsetWidth);
    Update();

    if (typeof ResizeObserver === "undefined") return;
    const Observer = new ResizeObserver(Update);
    Observer.observe(Element);
    return () => Observer.disconnect();
  }, []);

  // ==========================================================
  // FONT CONFIGURATION
  // ==========================================================

  const Arabic_Field = useMemo(
    () => Get_Arabic_Field(Quran_Font),
    [Quran_Font]
  );

  const Is_Uthmani_V4_Font =
    Quran_Font === "Uthmani_V4";

  const { data: Page_Sections_Map } =
    useQuery<Page_Sections>({
      queryKey: ["pageSectionsCorpus"],
      queryFn: Fetch_Page_Sections_Corpus,
      staleTime: 1000 * 60 * 60,
    });

  const Page_Font_Family = useMemo(() => {
    if (
      Quran_Font === "Uthmani_V1" ||
      Quran_Font === "Uthmani_V2" ||
      Quran_Font === "Uthmani_V4"
    ) {
      const Version =
        Quran_Font === "Uthmani_V1"
          ? "1"
          : Quran_Font === "Uthmani_V2"
            ? "2"
            : "4";

      const Start_Page = Surah?.Start_Page;
      const End_Page = Surah?.End_Page;

      if (
        Start_Page == null ||
        End_Page == null ||
        !Page_Sections_Map
      ) {
        return `Uthmani-V${Version}`;
      }

      for (
        let Page_Number = Number(Start_Page);
        Page_Number <= Number(End_Page);
        Page_Number++
      ) {
        const Segments =
          (Page_Sections_Map as Page_Sections)[Page_Number];

        if (!Segments) continue;

        const Matching_Segment = Segments.find(
          (Segment) =>
            Segment.Surah === Surah_Id &&
            Ayah_ID >= Segment.Start_Ayah &&
            Ayah_ID <= Segment.End_Ayah
        );

        if (Matching_Segment) {
          return `Uthmani-V${Version}-${Page_Number}`;
        }
      }

      return `Uthmani-V${Version}-${Start_Page}`;
    }

    if (Quran_Font === "IndoPak") {
      return "IndoPak";
    }

    return "Uthmani";
  }, [
    Quran_Font,
    Surah,
    Surah_Id,
    Ayah_ID,
    Page_Sections_Map,
  ]);

  const V4_Page_Font_Match =
    Page_Font_Family.match(/Uthmani-V4-\d+/)?.[0];

  const Page_Font_Family_With_Fallback = useMemo(
    () =>
      Is_Uthmani_V4_Font && V4_Page_Font_Match
        ? V4_Page_Font_Match
        : `${Page_Font_Family}, ${Arabic_Font_Fallback}`,
    [
      Page_Font_Family,
      Is_Uthmani_V4_Font,
      V4_Page_Font_Match,
    ]
  );

  const Computed_Font_Class = useMemo(() => {
    switch (Quran_Font) {
      case "IndoPak":
        return "Font-IndoPak";

      case "Uthmani_V1":
        return "Font-Uthmani_V1";

      case "Uthmani_V2":
        return "Font-Uthmani_V2";

      case "Uthmani_V4":
        return "Font-Uthmani_V4";

      default:
        return "Font-Uthmani";
    }
  }, [Quran_Font]);

  const Arabic_Font_Size = useMemo(
    () => `${(1.5 * fontSize) / 5}rem`,
    [fontSize]
  );

  // ==========================================================
  // TRANSLATION SETTINGS
  // ==========================================================

  const Active_Hover_Translation =
    Settings?.Hover_Translation ?? Hover_Translation;

  const Active_Hover_Transliteration =
    Settings?.Hover_Transliteration ?? Hover_Transliteration;

  const Active_Inline_Translation =
    Settings?.Inline_Translation ?? Inline_Translation;

  const Active_Inline_Transliteration =
    Settings?.Inline_Transliteration ?? Inline_Transliteration;

  const Hover_Translation_Enabled = useMemo(
    () =>
      Active_Hover_Translation !== "None" &&
      Boolean(Active_Hover_Translation),
    [Active_Hover_Translation]
  );

  const Hover_Transliteration_Enabled = useMemo(
    () =>
      Active_Hover_Transliteration !== "None" &&
      Boolean(Active_Hover_Transliteration),
    [Active_Hover_Transliteration]
  );

  const Is_Hover_Feature_Active =
    Hover_Translation_Enabled ||
    Hover_Transliteration_Enabled;

  const Show_Inline_Translation = useMemo(
    () =>
      Active_Inline_Translation !== "None" &&
      Boolean(Active_Inline_Translation),
    [Active_Inline_Translation]
  );

  const Show_Inline_Transliteration = useMemo(
    () =>
      Active_Inline_Transliteration !== "None" &&
      Boolean(Active_Inline_Transliteration),
    [Active_Inline_Transliteration]
  );

  const Has_Any_Inline_Active =
    Show_Inline_Translation ||
    Show_Inline_Transliteration;

  // ==========================================================
  // TRANSLATIONS
  // ==========================================================

  const Footnotes_List =
    Footnote ||
    (Ayah as any)?.Footnote ||
    (Ayah as any)?.Footnotes;

  const Translation_Source_List = useMemo(() => {
    if (Array.isArray(Translations) && Translations.length > 0) {
      return Translations.map((Item, Index) => ({
        id: Item.id || `tr-${Index}`,
        text: Item.Text || (Item as any).text || "",
        footnotes: Item.footnotes || Footnotes_List,
      }));
    }

    if (Translation) {
      return [{
        id: "default",
        text: Translation,
        footnotes: Footnotes_List,
      }];
    }

    return [];
  }, [Translations, Translation, Footnotes_List]);

  const Rendered_Translations_List = useMemo(
    () =>
      Translation_Source_List.map((Item) => ({
        id: Item.id,
        content: Render_Parsed_Translation(Item.text),
      })),
    [Translation_Source_List]
  );

  const Ayah_Footnotes = useMemo(() => {
    const Entries: Resolved_Footnote[] = [];
    const Seen = new Set<string>();

    for (const Translation_Item of Translation_Source_List) {
      const Numbers = Extract_Footnote_Numbers(Translation_Item.text);

      for (const Number of Numbers) {
        const Text = Resolve_Footnote_Text(
          Translation_Item.footnotes,
          Number,
          Surah_Id,
          Ayah_ID
        );

        if (!Text) continue;

        const Key = `${Number}:${Text}`;
        if (Seen.has(Key)) continue;

        Seen.add(Key);
        Entries.push({ Number, Text });
      }
    }

    return Entries.sort((A, B) => A.Number - B.Number);
  }, [Translation_Source_List, Surah_Id, Ayah_ID]);

  const Has_Footnotes = Ayah_Footnotes.length > 0;

  const Has_Translation_Block =
    Show_Translation &&
    Rendered_Translations_List.length > 0;

  const Has_Transliteration_Block =
    Show_Transliteration &&
    Boolean(Transliteration);

  const Has_Any_Translation_Content =
    Has_Translation_Block ||
    Has_Transliteration_Block;

  // ==========================================================
  // ACTIERIJ
  // ==========================================================

  const Row_Reference = useRef<HTMLDivElement>(null);
  const Footnote_Reference = useRef<HTMLDivElement>(null);
  const Indicator_Reference = useRef<HTMLDivElement>(null);
  const Menu_Reference = useRef<HTMLDivElement>(null);

  // De footnote-container duwt de indicator, en die duwt daarna het menu.
  // Rechtstreeks op de DOM, zodat het gelijk loopt met de animatie.
  useLayoutEffect(() => {
    const Row = Row_Reference.current;
    const Footnote_Box = Footnote_Reference.current;
    const Indicator = Indicator_Reference.current;
    const Menu = Menu_Reference.current;
    if (!Row || !Footnote_Box || !Indicator || !Menu) return;

    const Update = () => {
      const Indicator_Width = Indicator.offsetWidth;
      const Indicator_Left = Math.max(
        (Row.offsetWidth - Indicator_Width) / 2,
        Footnote_Box.offsetWidth + Action_Gap
      );
      const Menu_Left = Math.max(
        Row.offsetWidth - Menu.offsetWidth,
        Indicator_Left + Indicator_Width + Action_Gap
      );

      Indicator.style.left = `${Indicator_Left}px`;
      Menu.style.left = `${Menu_Left}px`;
    };

    Update();
    if (typeof ResizeObserver === "undefined") return;
    const Observer = new ResizeObserver(Update);
    [Row, Footnote_Box, Indicator].forEach((Element) =>
      Observer.observe(Element)
    );
    return () => Observer.disconnect();
  }, []);

  // ==========================================================
  // SURAH HEADER
  // ==========================================================

  const Surah_Font_Glyph =
    String(Surah_Id).padStart(3, "0");

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      ref={Card_Reference}
      className="mx-auto flex w-fit min-w-[180px] max-w-full flex-col gap-2 print:text-black"
      style={{
        color: "hsl(var(--foreground))",
      }}
    >
      <div
        className="min-w-0"
        ref={Ayah_Reference}
      >
        <Container
          role="article"
          aria-label={`Ayah ${Surah_Id}:${Ayah_ID}`}
          Class_Name_String={Class_Names(
            "w-full max-w-full print:bg-white print:text-black print:shadow-none print:border-none",
            Is_Highlighted && "ring-2 ring-emerald-500/50"
          )}
        >
          <Surface_Reader>
            {(Surface) => {
              const Surface_Foreground_Color =
                Get_Surface_Foreground_Color(Surface);

              const Surface_Muted_Color =
                Get_Surface_Muted_Color(Surface);

              const V4_Page_Font_Palette =
                Is_Uthmani_V4_Font && V4_Page_Font_Match
                  ? Surface?.Is_Dark
                    ? `--v4-dark-${V4_Page_Font_Match}`
                    : "normal"
                  : undefined;

              const Arabic_Font_Style: CSSProperties = {
                fontSize: Arabic_Font_Size,
                lineHeight: 2.2,
                fontFamily: Page_Font_Family_With_Fallback,
                color: Surface_Foreground_Color,
                fontPalette: V4_Page_Font_Palette ?? "normal",
              };

              return (
                <div style={{ color: Surface_Foreground_Color }}>
          <div>

            {/* ============================================== */}
            {/* SURAH HEADER */}
            {/* ============================================== */}

            {Ayah_ID === 1 && (
              <div className="flex flex-col items-center gap-3 text-center print:break-inside-avoid">

                <div className="flex flex-wrap items-center justify-center gap-3">

                  <div
                    dir="rtl"
                    className="font-surah leading-tight"
                    style={{
                      fontSize: `calc(${Arabic_Font_Size} * 1.2)`,
                      color: Surface_Foreground_Color,
                    }}
                  >
                    {Surah_Font_Glyph}
                  </div>

                  <div className="flex flex-col">

                    {Surah?.Transliteration && (
                      <span
                        className="text-base font-semibold leading-snug"
                        style={{
                          color: Surface_Foreground_Color,
                        }}
                      >
                        {Surah.Transliteration}
                      </span>
                    )}

                    {Surah?.Translation && (
                      <span
                        className="text-xs leading-none"
                        style={{
                          color: Surface_Muted_Color,
                        }}
                      >
                        {Surah.Translation}
                      </span>
                    )}

                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 print:hidden">

                  <Tooltip_Provider>

                    {On_Info_Click && (
                      <Tooltip>
                        <Tooltip_Trigger asChild>
                          <span className={Circular_Button}>
                            <Button
                              Size="icon"
                              Height={40}
                              Width={40}
                              Icon={<Info />}
                              On_Click={On_Info_Click}
                              aria-label="Surah info"
                            />
                          </span>
                        </Tooltip_Trigger>

                        <Tooltip_Content side="bottom">
                          {Translate?.Quran?.Surah_Info || "Surah info"}
                        </Tooltip_Content>
                      </Tooltip>
                    )}

                    {On_Surah_Render_Click && (
                      <Tooltip>
                        <Tooltip_Trigger asChild>
                          <span className={Circular_Button}>
                            <Button
                              Size="icon"
                              Height={40}
                              Width={40}
                              Icon={<Video />}
                              On_Click={On_Surah_Render_Click}
                              aria-label="Render video"
                            />
                          </span>
                        </Tooltip_Trigger>

                        <Tooltip_Content side="bottom">
                          Render Video
                        </Tooltip_Content>
                      </Tooltip>
                    )}

                  </Tooltip_Provider>

                </div>
              </div>
            )}

          </div>

          {/* ================================================ */}
          {/* ARABIC TEXT */}
          {/* ================================================ */}

          <div>

            {Show_Arabic_Text &&
              (() => {
                const Kalimaat_List: Kalimah[] =
                  Array.isArray(Kalimah)
                    ? Kalimah.flat()
                    : [];

                // ------------------------------------------
                // FULL AYAH WITHOUT WORD SEGMENTS
                // ------------------------------------------

                if (Kalimaat_List.length === 0) {
                  const Full_Text = Pick_Arabic_Text(
                    Ayah,
                    Arabic_Field
                  );

                  return (
                    <div className="flex justify-start" dir="rtl">
                      <div
                        className={Computed_Font_Class}
                        style={Arabic_Font_Style}
                      >
                        <span>{Full_Text}</span>
                      </div>
                    </div>
                  );
                }

                // ------------------------------------------
                // WORD SEGMENTS
                // ------------------------------------------

                const Kalimah_Nodes = Kalimaat_List.map(
                  (Kalimah_Row, Index) => {
                    if (!Kalimah_Row) return null;

                    const Is_Ayah_End =
                      Index === Kalimaat_List.length - 1;

                    const Is_Ayah_Highlighted =
                      Hovered_Ayah !== null &&
                      Ayah_ID === Hovered_Ayah;

                    const Glyph = Pick_Arabic_Text(
                      Kalimah_Row,
                      Arabic_Field
                    );

                    const Kalimah_Key =
                      `Kalimah-${Surah_Id}-${Ayah_ID}-${Index}`;

                    const Ayah_Key =
                      `Ayah-${Surah_Id}-${Ayah_ID}`;

                    const Is_Playing_Audio =
                      Is_Playing(Kalimah_Key) ||
                      Is_Playing(Ayah_Key);

                    const Is_Active =
                      !Is_Ayah_End &&
                      Ayah_ID === Active_Ayah &&
                      Index === Active_Kalimah;

                    const KBK_Translation = !Is_Ayah_End
                      ? (
                          Kalimah_Row.Translation ??
                          (Kalimah_Row as any).KBK_Translation ??
                          (Kalimah_Row as any).Translation
                        )
                      : undefined;

                    const KBK_Transliteration = !Is_Ayah_End
                      ? (
                          Kalimah_Row.Transliteration ??
                          (Kalimah_Row as any).KBK_Transliteration ??
                          (Kalimah_Row as any).Transliteration
                        )
                      : undefined;

                    const Handle_Click = Is_Ayah_End
                      ? () => Play_Ayah(Surah_Id, Ayah_ID)
                      : () => Play_Kalimah_Audio(Ayah_ID, Index);

                    const Handle_Mouse_Enter = () => {
                      if (Is_Ayah_End) {
                        Set_Hovered_Ayah(Ayah_ID);
                      }
                    };

                    const Handle_Mouse_Leave = () => {
                      if (Is_Ayah_End) {
                        Set_Hovered_Ayah(null);
                      }
                    };

                    let className =
                      "inline select-text transition-colors Duration-200 print:animate-none ";

                    if (Is_Ayah_Highlighted && !Is_Ayah_End) {
                      className +=
                        "text-emerald-600 dark:text-emerald-400";
                    } else if (Is_Active) {
                      className +=
                        "text-emerald-600 dark:text-emerald-400 animate-pulse";
                    } else if (Is_Playing_Audio) {
                      className +=
                        "text-emerald-600 dark:text-emerald-400 animate-pulse";
                    } else if (Is_Ayah_End) {
                      className +=
                        "text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer print:text-black";
                    } else {
                      className +=
                        "text-foreground hover:text-emerald-600 dark:hover:text-emerald-400";
                    }

                    const Cursor_Style = Is_Ayah_End
                      ? "pointer"
                      : Hover_Recitation
                        ? "pointer"
                        : "text";

                    const Glyph_Color =
                      Is_Ayah_Highlighted ||
                      Is_Active ||
                      Is_Playing_Audio
                        ? "hsl(var(--Quran-hover))"
                        : Is_Ayah_End
                          ? Surface_Muted_Color
                          : Surface_Foreground_Color;

                    return (
                      <div
                        key={`${Surah_Id}-${Ayah_ID}-${Index}`}
                        className="relative inline-flex flex-col items-center mx-1 my-1 align-Top print:break-inside-avoid"
                        style={
                          Has_Any_Inline_Active
                            ? { minWidth: "2rem" }
                            : undefined
                        }
                        onMouseEnter={Handle_Mouse_Enter}
                        onMouseLeave={Handle_Mouse_Leave}
                      >
                        <Word_Tooltip
                          Translation={
                            Hover_Translation_Enabled
                              ? KBK_Translation
                              : undefined
                          }
                          Transliteration={
                            Hover_Transliteration_Enabled
                              ? KBK_Transliteration
                              : undefined
                          }
                          enabled={Is_Hover_Feature_Active}
                          onClick={Handle_Click}
                        >
                          <span
                            className={className}
                            style={{
                              cursor: Cursor_Style,
                              fontSize: Arabic_Font_Size,
                              fontFamily:
                                Page_Font_Family_With_Fallback,
                              lineHeight: 2.2,
                              color: Glyph_Color,

                              ...(Is_Uthmani_V4_Font &&
                              V4_Page_Font_Match
                                ? {
                                    fontFamily:
                                      V4_Page_Font_Match,
                                    fontPalette:
                                      V4_Page_Font_Palette ??
                                      "normal",
                                  }
                                : {}),
                            }}
                          >
                            {Glyph}
                          </span>
                        </Word_Tooltip>

                        {/* INLINE TRANSLATION */}

                        {Has_Any_Inline_Active &&
                          !Is_Ayah_End && (
                            <div
                              className="flex flex-col items-center gap-y-0.5 mt-1 w-full print:text-black"
                              dir="ltr"
                              style={Latin_Text_Style}
                            >

                              {Show_Inline_Translation &&
                                KBK_Translation && (
                                  <span
                                    className="text-center leading-tight block w-full text-[12px]"
                                    style={{
                                      ...Latin_Text_Style,
                                      color:
                                        Surface_Foreground_Color,
                                    }}
                                  >
                                    {KBK_Translation}
                                  </span>
                                )}

                              {Show_Inline_Transliteration &&
                                KBK_Transliteration && (
                                  <span
                                    className="text-center leading-tight block w-full text-[12px]"
                                    style={{
                                      ...Latin_Text_Style,
                                      color:
                                        Surface_Muted_Color,
                                    }}
                                  >
                                    {KBK_Transliteration}
                                  </span>
                                )}

                            </div>
                          )}

                      </div>
                    );
                  }
                );

                return (
                  <div className="flex justify-start" dir="rtl">
                    <div
                      className={Class_Names(
                        Computed_Font_Class,
                        "flex flex-wrap justify-start gap-x-1 items-start"
                      )}
                      style={{
                        fontPalette:
                          V4_Page_Font_Palette ?? "normal",
                      }}
                    >
                      {Kalimah_Nodes}
                    </div>
                  </div>
                );
              })()}

            {/* ============================================ */}
            {/* TRANSLATIONS */}
            {/* ============================================ */}

            <div>

              {Has_Translation_Block && (
                <div className="space-y-3 mt-2 print:break-inside-avoid">

                  {Rendered_Translations_List.map(
                    (Translation_Entry) => (
                      <div
                        key={Translation_Entry.id}
                        className="space-y-1"
                      >
                        <p
                          className="leading-relaxed print:text-black"
                          style={{
                            fontSize: Translation_Font_Size,
                            color: Surface_Foreground_Color,
                          }}
                        >
                          {Translation_Entry.content}
                        </p>
                      </div>
                    )
                  )}

                </div>
              )}

              {Has_Transliteration_Block && (
                <div className="mt-2 space-y-1 print:break-inside-avoid">
                  <p
                    className="leading-relaxed italic print:text-black"
                    style={{
                      fontSize: Transliteration_Font_Size,
                      color: Surface_Muted_Color,
                    }}
                  >
                    {Transliteration}
                  </p>
                </div>
              )}

            </div>

          </div>

                </div>
              );
            }}
          </Surface_Reader>
        </Container>
      </div>

      {/* ================================================ */}
      {/* AYAH ACTION MENU */}
      {/* ================================================ */}

      {/* w-0 min-w-full: deze rij volgt de kaartbreedte en bepaalt ze niet */}
      <div
        ref={Row_Reference}
        className="relative min-h-[40px] w-0 min-w-full print:hidden"
      >

        <div ref={Footnote_Reference} className="flex w-fit">
        {Has_Footnotes && (
          <Dropdown
            Title=""
            Icon={<BookOpenText />}
            Show_Chevron={false}
            Width={Footnote_Button_Size}
            Expanded_Width={Card_Width || Footnote_Button_Size}
            Expand_As_Container
            Height={Footnote_Button_Size}
            Max_Panel_Height={320}
            Size="icon"
            Variant="Primary"
            Is_Open={Footnotes_Open}
            On_Open_Change={Set_Footnotes_Open}
            Style_Properties={{
              minHeight: Footnote_Button_Size,
              padding: 0,
            }}
            aria-label="Footnotes"
            Content={
              // Vaste breedte: de tekst verspringt niet tijdens de animatie
              <div
                className="space-y-2 text-left text-sm leading-relaxed"
                style={{ width: Math.max(0, Card_Width - 40) }}
              >
                <h3 className="font-semibold">Footnotes</h3>

                {Ayah_Footnotes.map((Entry, Index) => (
                  <div
                    key={`${Entry.Number}-${Index}`}
                    className="flex items-start gap-2"
                  >
                    <span className="shrink-0 font-semibold">
                      {Entry.Number}.
                    </span>
                    <span className="min-w-0 break-words">
                      {Entry.Text}
                    </span>
                  </div>
                ))}
              </div>
            }
          />
        )}
        </div>

        {/* Wat voorbij de kaartrand geduwd wordt, verdwijnt */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[40px]"
          style={{ overflowX: "clip" }}
        >

          {/* AYAH INDICATOR */}
          <div
            ref={Indicator_Reference}
            className="pointer-events-auto absolute top-0"
          >
            <Container Class_Name_String="flex !h-[40px] items-center justify-center whitespace-nowrap !rounded-full !px-4 !py-0">
              <Surface_Reader>
                {(Surface) => (
                  <span
                    className="text-sm font-semibold"
                    style={{ color: Get_Surface_Foreground_Color(Surface) }}
                  >
                    {Surah_Id}:{Ayah_ID}
                  </span>
                )}
              </Surface_Reader>
            </Container>
          </div>

          <div
            ref={Menu_Reference}
            className="pointer-events-auto absolute top-0"
          >
          <Dropdown_Menu>
            <Dropdown_Menu_Trigger asChild>
              <span className={Circular_Button}>
                <Button
                  Size="icon"
                  Height={40}
                  Width={40}
                  Icon={<MoreHorizontal />}
                  aria-label="More ayah actions"
                />
              </span>
            </Dropdown_Menu_Trigger>

            <Dropdown_Menu_Content
              align="end"
              className="w-48 z-[100]"
            >
              <Dropdown_Menu_Item
                className="gap-2 cursor-pointer"
                onClick={On_Notes_Click}
              >
                <FileText className="h-4 w-4" />
                {Translate?.Quran?.myNotes || "My Notes"}
              </Dropdown_Menu_Item>

              <Dropdown_Menu_Item
                className="gap-2 cursor-pointer"
                onClick={On_Share_Click}
              >
                <Share2 className="h-4 w-4" />
                {Translate?.Quran?.share || "Share"}
              </Dropdown_Menu_Item>

              {On_Tafsir_Click && (
                <Dropdown_Menu_Item
                  className="gap-2 cursor-pointer"
                  onClick={On_Tafsir_Click}
                >
                  <Info className="h-4 w-4" />
                  Tafsir
                </Dropdown_Menu_Item>
              )}

              {On_Render_Click && (
                <Dropdown_Menu_Item
                  className="gap-2 cursor-pointer"
                  onClick={On_Render_Click}
                >
                  <Video className="h-4 w-4" />
                  Render Ayah
                </Dropdown_Menu_Item>
              )}

              {On_Embed_Click && (
                <Dropdown_Menu_Item
                  className="gap-2 cursor-pointer"
                  onClick={On_Embed_Click}
                >
                  <Code2 className="h-4 w-4" />
                  Embed Ayah
                </Dropdown_Menu_Item>
              )}
            </Dropdown_Menu_Content>
          </Dropdown_Menu>
          </div>

        </div>

      </div>

    </div>
  );
}