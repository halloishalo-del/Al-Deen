
import { useMemo, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { CheckSquare, Clock, Square } from "lucide-react";

import { Use_App } from "@Web/Context/App";
import { UI } from "@Web/Context/UI/Index";

import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { Use_Marked_Words } from "@/Hook/Use-Marked-Words";
import { Use_Favorite_Words } from "@/Hook/Use-Favorite-Words";
import { Use_Custom_Words } from "@/Hook/Use-Custom-Words";

import { Button } from "@Web/Component/UI/Button/Index";
import { Class_Names } from "@/Library/Utility";

import {
  Supported_Language,
  Vocabulary_Record,
} from "@/Library/Ilm-Types";

import { Get_Vocabulary_List } from "@/Library/Ilm-API";
import { Is_Dictionary_Word_Seen } from "@/Library/Dictionary-Visibility";

export default function Dictionary_Word() {
  const {
    Lang_Name,
    Category_ID,
    Subcategory_ID,
  } = useParams<{
    Lang_Name: string;
    Category_ID: string;
    Subcategory_ID: string;
  }>();

  const Active_Lang_Name = (Lang_Name || "English") as Supported_Language;

  const { Course_Language } = Use_Course_Language();

  const context = Use_App();

  const Recall_Queue = context.Recall_Queue || [];
  const Select_Mode = context.Select_Mode || false;
  const Set_Select_Mode = context.Set_Select_Mode || (() => {});
  const selected = context.selected || new Set<string>();
  const Set_Selected = context.Set_Selected || (() => {});

  const filter = context.filter || "all";

  const {
    Custom_Words,
    Apply_Override,
  } = Use_Custom_Words(Category_ID || "", Subcategory_ID || "");

  const { Is_Marked } = Use_Marked_Words();
  const { Is_Favorite } = Use_Favorite_Words();

  const [Resolved_Words, Set_Resolved_Words] = useState<any[]>([]);
  const [Loading, Set_Loading] = useState<boolean>(true);

  // Fetch vocabulary
  useEffect(() => {
    let isMounted = true;

    if (!Category_ID || !Subcategory_ID) {
      Set_Resolved_Words([]);
      Set_Loading(false);
      return;
    }

    Set_Loading(true);

    Get_Vocabulary_List(
      Active_Lang_Name,
      Category_ID,
      Subcategory_ID
    )
      .then((records) => {
        if (!isMounted) return;

        const Safe_Records: Vocabulary_Record[] =
          Array.isArray(records) ? records : [];

        const compiled = Safe_Records.map((record) => ({
          id: record.slug,
          slug: record.slug,
          title: record.title,
          description: record.description || "",
          pluralOrNotes: record.plural || "",
          diminutiveOrAlt: record.diminutive || "",
          exampleSentence: record.example_sentence || "",
        }));

        Set_Resolved_Words(compiled);
      })
      .catch((err) => {
        console.error(
          "Failed to fetch vocabulary words from API:",
          err
        );

        if (isMounted) {
          Set_Resolved_Words([]);
        }
      })
      .finally(() => {
        if (isMounted) {
          Set_Loading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [Active_Lang_Name, Category_ID, Subcategory_ID]);

  const All_Words = useMemo(
    () => [
      ...Resolved_Words.filter((word) => Is_Dictionary_Word_Seen(Active_Lang_Name, word.id, Category_ID, Subcategory_ID)),
      ...Custom_Words,
    ].map(Apply_Override),
    [Resolved_Words, Custom_Words, Apply_Override, Active_Lang_Name]
  );

  // Global filters
  const filtered = useMemo(() => {
    switch (filter) {
      case "Marked":
        return All_Words.filter((w) =>
          Is_Marked(Course_Language as any, w.id)
        );

      case "favorites":
        return All_Words.filter((w) =>
          Is_Favorite(Course_Language as any, w.id)
        );

      case "custom":
        return All_Words.filter((w) =>
          Custom_Words.some((c) => c.id === w.id)
        );

      default:
        return All_Words;
    }
  }, [
    All_Words,
    filter,
    Course_Language,
    Is_Marked,
    Is_Favorite,
    Custom_Words,
  ]);

  // Reset selection when leaving or changing category
  useEffect(() => {
    return () => {
      if (typeof Set_Select_Mode === "function") {
        Set_Select_Mode(false);
      }

      if (typeof Set_Selected === "function") {
        Set_Selected(new Set());
      }
    };
  }, [
    Category_ID,
    Subcategory_ID,
    Set_Select_Mode,
    Set_Selected,
  ]);

  const now = Date.now();

  const Word_Cooling = (wid: string) => {
    const item = Recall_Queue.find(
      (r) =>
        r.Scope === "word" &&
        r.Category_ID === Category_ID &&
        r.Subcategory_ID === Subcategory_ID &&
        r.Word_ID === wid
    );

    return !!item && item.Ready_At > now;
  };

  const toggle = (id: string) => {
    if (Word_Cooling(id)) return;

    if (typeof Set_Selected === "function") {
      Set_Selected((prev: Set<string>) => {
        const next = new Set(prev);

        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }

        return next;
      });
    }
  };

  if (Loading) {
    return (
      <UI>
        <div className="text-sm py-6 text-center opacity-60">
          Loading...
        </div>
      </UI>
    );
  }

  return (
    <UI>
      <div className="w-full relative z-[49] space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.map((word) => {
            const Is_Sel =
              Select_Mode && selected.has(word.id);

            const cooling = Word_Cooling(word.id);

            const Target_URL =
              `/Ilm/Language/${Active_Lang_Name}/Dictionary/Vocabulary/${Category_ID}/${Subcategory_ID}/${encodeURIComponent(word.id)}`;

            return (
              <Button
                key={word.id}
                Label={
                  <span className="font-semibold text-sm leading-none">
                    {word.title || word.id}
                  </span>
                }
                Navigate_To={Select_Mode ? undefined : Target_URL}
                On_Click={
                  Select_Mode
                    ? () => toggle(word.id)
                    : undefined
                }
                active={Is_Sel}
                disabled={Select_Mode && cooling}
                Height={48}
                className={Class_Names(
                  "w-full flex items-center justify-center text-center relative",
                  Select_Mode && "pr-8"
                )}
              >
                {Select_Mode && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    {cooling ? (
                      <Clock className="h-4 w-4 opacity-60" />
                    ) : Is_Sel ? (
                      <CheckSquare className="h-4 w-4" />
                    ) : (
                      <Square className="h-4 w-4 opacity-60" />
                    )}
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    </UI>
  );
}
