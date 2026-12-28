import type { CSSProperties } from "react";
import { Use_Cover_Surface } from "@Web/Component/UI/Page_Transition/Cover_Surface";
import { Use_UI } from "@Web/Context/UI/Index";
import { Word_Tooltip, Use_Audio_Playback } from "@Web/Component/Quran/Layout/Utility";
import type { Bismillah_Kalimah } from "./Layout/Types";

interface Bismillah_Properties {
  Kalimaat: Bismillah_Kalimah[];
  Font_Class: string;
  fontSize: string;
  /** Explicit Mushaf-page font. For page-based fonts this is page 1. */
  fontFamily?: string;
  wordSpacing?: string;
  Show_Inline_Translation?: boolean;
  Show_Inline_Transliteration?: boolean;
  Hover_Translation_Enabled?: boolean;
  Hover_Transliteration_Enabled?: boolean;
  Inline_Translation_Size?: number;
  Inline_Transliteration_Size?: number;
}

export function Bismillah({
  Kalimaat,
  Font_Class,
  fontSize,
  fontFamily,
  wordSpacing = "1.8px",
  Show_Inline_Translation = false,
  Show_Inline_Transliteration = false,
  Hover_Translation_Enabled = false,
  Hover_Transliteration_Enabled = false,
  Inline_Translation_Size = 12,
  Inline_Transliteration_Size = 12,
}: Bismillah_Properties) {
  const { Hover_Recitation } = Use_UI();
  const Surface = Use_Cover_Surface();
  const Surface_Foreground_Color = Surface
    ? Surface.Text_Color ?? (Surface.Is_Dark ? "hsl(210 5% 94%)" : "hsl(210 5% 4%)")
    : "hsl(var(--foreground))";
  const Surface_Muted_Color = Surface
    ? Surface.Is_Dark ? "hsl(210 3% 58%)" : "hsl(210 3% 25%)"
    : "hsl(var(--muted-foreground))";
  const { Play_Kalimah_Audio } = Use_Audio_Playback(1);

  const Latin_Font_Style: CSSProperties = {
    fontFamily: "var(--font-sans, ui-sans-serif, system-ui, sans-serif)",
    fontFeatureSettings: "normal",
    fontVariant: "normal",
    fontWeight: 400,
  };

  const V4_Basmalah_Font_Match = fontFamily?.match(/Uthmani-V4-\d+/)?.[0];
  const V4_Basmalah_Font_Palette = V4_Basmalah_Font_Match
    ? Surface?.Is_Dark
      ? `--v4-dark-${V4_Basmalah_Font_Match}`
      : "normal"
    : undefined;

  return (
    <div
      className={`${Font_Class} text-foreground`}
      style={{
        fontSize,
        lineHeight: 1.8,
        wordSpacing,
        // Use the exact registered font-family name for the palette lookup.
        fontFamily: V4_Basmalah_Font_Match ?? fontFamily,
        color: Surface_Foreground_Color,
        fontPalette: V4_Basmalah_Font_Palette ?? "normal",
      } as CSSProperties}
      dir="rtl"
    >
      <div className="flex justify-center items-start flex-wrap gap-x-0" dir="rtl">
        {Kalimaat.map((Kalimah, Index) => {
          const Handle_Click = () => {
            if (Hover_Recitation) {
              // Kalimah audio for Surah 1, Ayah 1, Kalimah Index+1 (if available).
              Play_Kalimah_Audio(1, Index);
            }
          };

          return (
            <div key={Index} className="flex flex-col items-center">
              <Word_Tooltip
                Translation={Hover_Translation_Enabled ? Kalimah.Translation : undefined}
                Transliteration={Hover_Transliteration_Enabled ? Kalimah.Transliteration : undefined}
                enabled={Hover_Translation_Enabled || Hover_Transliteration_Enabled}
                onClick={Handle_Click}
              >
                <span
                  className="select-text transition-colors Duration-200 inline text-foreground hover:text-primary cursor-pointer"
                  style={{
                    color: Surface_Foreground_Color,
                    ...(V4_Basmalah_Font_Match
                      ? {
                          fontFamily: V4_Basmalah_Font_Match,
                          fontPalette: V4_Basmalah_Font_Palette ?? "normal",
                        }
                      : {}),
                  }}
                >
                  {Kalimah.Glyph}{" "}
                </span>
              </Word_Tooltip>

              {(Show_Inline_Translation || Show_Inline_Transliteration) && (
                <div
                  className="flex flex-col items-center gap-y-0.5 mt-1 w-full"
                  dir="ltr"
                  style={Latin_Font_Style}
                >
                  {Show_Inline_Translation && (
                    <span
                      className="text-foreground text-center leading-tight block w-full"
                      style={{ fontSize: Inline_Translation_Size, color: Surface_Foreground_Color }}
                    >
                      {Kalimah.Translation}
                    </span>
                  )}
                  {Show_Inline_Transliteration && (
                    <span
                      className="text-muted-foreground text-center leading-tight block w-full"
                      style={{ fontSize: Inline_Transliteration_Size, color: Surface_Muted_Color }}
                    >
                      {Kalimah.Transliteration}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
