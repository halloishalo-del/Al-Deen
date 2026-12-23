// Ayah List
import { useMemo } from "react";
import { Ayah_Card } from "./Card";
import type { Ayah_List_Properties } from "../Types";

type Data_Row = Record<string, any>;

function Flatten_Array(Value: unknown): Data_Row[] {
  return Array.isArray(Value) ? Value.flat() : [];
}

function Get_Data_Array(Value: unknown): Data_Row[] {
  if (Array.isArray(Value)) return Value.flat();
  if (Value && typeof Value === "object" && Array.isArray((Value as any).data)) {
    return (Value as any).data.flat();
  }
  return [];
}

function Get_Ayah_ID(Item: Data_Row): number {
  return Number(Item["Ayah"] ?? Item.Ayah ?? Item.Ayah_ID ?? Item.verse_number);
}

function Get_Word_Number(Item: Data_Row): number {
  return Number(Item["Kalimah"] ?? Item.Kalimah ?? Item.word_number ?? 0);
}

type Surah_Header_Callbacks = {
  On_Info_Click?: () => void;
  On_Audio_Click?: () => void;
  On_Surah_Render_Click?: () => void;
};

export function Ayah_List({
  Surah,
  Ayah,
  Kalimah,
  Translation,
  Transliteration,
  KBK_Translation,
  KBK_Transliteration,
  Footnote,
  Show_Arabic_Text,
  Show_Translation,
  Show_Transliteration,
  Translation_Font_Size,
  Transliteration_Font_Size,
  Hover_Translation,
  Hover_Transliteration,
  Inline_Translation,
  Inline_Transliteration,
  Target_Ayah,
  Ayah_Reference,
  On_Notes_Click,
  On_Share_Click,
  On_Tafsir_Click,
  On_Embed_Click,
  On_Render_Click,
  On_Info_Click,
  On_Audio_Click,
  On_Surah_Render_Click,
}: Ayah_List_Properties & Surah_Header_Callbacks) {
  const Normalized_Ayaat = useMemo(() => Get_Data_Array(Ayah), [Ayah]);

  const KBK_Translation_Map = useMemo(() => {
    const Result = new Map<string, string>();

    for (const Item of Flatten_Array(KBK_Translation)) {
      if (!Item) continue;

      const Ayah_ID = Item["Ayah"] ?? Item.Ayah ?? Item.verse_number;
      const Word_Number = Item["Kalimah"] ?? Item.Kalimah ?? Item.word_number;
      const Text_Content = Item["Text"] ?? Item.Translation ?? Item.text;

      if (Ayah_ID != null && Word_Number != null && Text_Content != null) {
        Result.set(`${Ayah_ID}:${Word_Number}`, Text_Content);
      }
    }

    return Result;
  }, [KBK_Translation]);

  const KBK_Transliteration_Map = useMemo(() => {
    const Result = new Map<string, string>();

    for (const Item of Flatten_Array(KBK_Transliteration)) {
      if (!Item) continue;

      const Ayah_ID = Item["Ayah"] ?? Item.Ayah ?? Item.verse_number;
      const Word_Number = Item["Kalimah"] ?? Item.Kalimah ?? Item.word_number;
      const Text_Content = Item["Text"] ?? Item.Transliteration ?? Item.text;

      if (Ayah_ID != null && Word_Number != null && Text_Content != null) {
        Result.set(`${Ayah_ID}:${Word_Number}`, Text_Content);
      }
    }

    return Result;
  }, [KBK_Transliteration]);

  const Kalimaat_By_Ayah = useMemo(() => {
    const Result = new Map<number, Data_Row[]>();

    for (const Item of Flatten_Array(Kalimah)) {
      if (!Item) continue;

      const Ayah_ID = Get_Ayah_ID(Item);
      if (!Number.isFinite(Ayah_ID)) continue;

      const Existing = Result.get(Ayah_ID);
      if (Existing) Existing.push(Item);
      else Result.set(Ayah_ID, [Item]);
    }

    return Result;
  }, [Kalimah]);

  const Translations_By_Ayah = useMemo(() => {
    const Result = new Map<number, Data_Row[]>();

    for (const Item of Get_Data_Array(Translation)) {
      if (!Item) continue;

      const Ayah_ID = Get_Ayah_ID(Item);
      if (!Number.isFinite(Ayah_ID)) continue;

      const Translation_Text =
        Item["Translation"] ?? Item.Text ?? Item["Text"] ?? Item.text ?? "";
      const Entries = Result.get(Ayah_ID) ?? [];

      Entries.push({
        id: Item["Translator"] ?? Item.id ?? Item.translation_id,
        name: Item["Translator"] ?? Item.author_name ?? Item.name,
        Text: Translation_Text,
        footnotes: Item["Footnote"] ?? Item.footnote,
      });

      Result.set(Ayah_ID, Entries);
    }

    return Result;
  }, [Translation]);

  const Transliterations_By_Ayah = useMemo(() => {
    const Result = new Map<number, string>();

    for (const Item of Flatten_Array(Transliteration)) {
      if (!Item) continue;

      const Ayah_ID = Get_Ayah_ID(Item);
      if (!Number.isFinite(Ayah_ID) || Result.has(Ayah_ID)) continue;

      const Text_Content =
        Item["Transliteration"] ?? Item.Text ?? Item["Text"] ?? Item.text ?? "";

      Result.set(Ayah_ID, Text_Content);
    }

    return Result;
  }, [Transliteration]);

  if (Normalized_Ayaat.length === 0) return null;

  const Surah_Number = Number(Surah?.["Surah"] ?? (Surah as any)?.id ?? 1);
  return (
    <div className="flex flex-col gap-4">
      {Normalized_Ayaat.map((Ayah_Item, Index) => {
        if (!Ayah_Item) return null;

        const Ayah_ID = Number(
          Ayah_Item["Ayah"] ??
            Ayah_Item.Ayah ??
            Ayah_Item.Ayah_ID ??
            Ayah_Item.verse_number ??
            Index + 1
        );
        const Unique_Key = `Ayah-${Surah_Number}-${Ayah_ID}-${Index}`;

        const Sorted_Kalimaat = [
          ...(Kalimaat_By_Ayah.get(Ayah_ID) ?? []),
        ].sort((Item_A, Item_B) => Get_Word_Number(Item_A) - Get_Word_Number(Item_B));

        const Kalimaat_For_Ayah = Sorted_Kalimaat.map((Item, Item_Index) => {
          const Word_Number =
            Item["Kalimah"] ?? Item.Kalimah ?? Item.word_number ?? Item_Index + 1;
          const KBK_Key = `${Ayah_ID}:${Word_Number}`;

          return {
            ...Item,
            Translation:
              KBK_Translation_Map.get(KBK_Key) ??
              Item.Translation ??
              Item.KBK_Translation,
            Transliteration:
              KBK_Transliteration_Map.get(KBK_Key) ??
              Item.Transliteration ??
              Item.KBK_Transliteration,
          };
        });

        const Translations_For_Ayah = Translations_By_Ayah.get(Ayah_ID) ?? [];
        const Ayah_Translation_Text = Translations_For_Ayah[0]?.Text ?? null;
        const Ayah_Transliteration_Text = Transliterations_By_Ayah.get(Ayah_ID) ?? null;
        const Arabic_Text =
          Ayah_Item["Arabic"] ?? Ayah_Item.Arabic ?? Ayah_Item.Text ?? Ayah_Item.text ?? "";

        return (
          <Ayah_Card
            key={Unique_Key}
            Ayah={Ayah_Item}
            Kalimah={Kalimaat_For_Ayah}
            Translation={Ayah_Translation_Text}
            Translations={Translations_For_Ayah}
            Transliteration={Ayah_Transliteration_Text}
            Footnote={Footnote}
            Surah={Surah}
            Show_Arabic_Text={Show_Arabic_Text}
            Show_Translation={Show_Translation}
            Translation_Font_Size={Translation_Font_Size}
            Transliteration_Font_Size={Transliteration_Font_Size}
            Show_Transliteration={!!Show_Transliteration}
            Hover_Translation={Hover_Translation}
            Hover_Transliteration={Hover_Transliteration}
            Inline_Translation={Inline_Translation}
            Inline_Transliteration={Inline_Transliteration}
            Is_Highlighted={!!Target_Ayah && parseInt(String(Target_Ayah), 10) === Ayah_ID}
            Ayah_Reference={(Element) => {
              if (Element && Ayah_Reference?.current) {
                Ayah_Reference.current.set(Ayah_ID, Element);
              }
            }}
            On_Notes_Click={() => On_Notes_Click?.(Ayah_ID, Arabic_Text)}
            On_Share_Click={() =>
              On_Share_Click?.(Ayah_ID, Arabic_Text, Ayah_Translation_Text ?? undefined)
            }
            On_Tafsir_Click={() => On_Tafsir_Click?.(Ayah_ID)}
            On_Embed_Click={On_Embed_Click ? () => On_Embed_Click(Ayah_ID) : undefined}
            On_Render_Click={On_Render_Click ? () => On_Render_Click(Ayah_ID) : undefined}
            On_Info_Click={Ayah_ID === 1 ? On_Info_Click : undefined}
            On_Audio_Click={Ayah_ID === 1 ? On_Audio_Click : undefined}
            On_Surah_Render_Click={Ayah_ID === 1 ? On_Surah_Render_Click : undefined}
          />
        );
      })}
    </div>
  );
}
