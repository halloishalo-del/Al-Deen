
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import { Button } from "@Web/Component/UI/Button/Index";
import { UI } from "@Web/Context/UI/Index";

import { Use_Custom_Collections } from "@/Hook/Use-Custom-Collections";
import { Use_Course_Language } from "@/Hook/Use-Course-Language";

import {
  Supported_Language,
  Vocabulary_Record,
} from "@/Library/Ilm-Types";

import { Get_Vocabulary_List } from "@/Library/Ilm-API";
import { Get_Seen_Dictionary_Words } from "@/Library/Dictionary-Visibility";

export default function Dictionary_Subcategory() {
  const { Lang_Name, Category_ID } = useParams<{
    Lang_Name: string;
    Category_ID: string;
  }>();

  const [Search_Params] = useSearchParams();
  const { t } = Use_Course_Language();

  // Search query from URL
  const Search_Query = Search_Params.get("search") || "";
  const Query_Lower = Search_Query.toLowerCase().trim();

  const Active_Lang_Name = (Lang_Name || "English") as Supported_Language;

  const { collections: Custom_Categories } = Use_Custom_Collections(
    `__lang_${Active_Lang_Name}`
  );

  const Custom_Category = Custom_Categories.find(
    (c) => c.id === Category_ID
  );

  const [Vocabulary_Items, Set_Vocabulary_Items] = useState<
    Vocabulary_Record[]
  >([]);

  const [Loading, Set_Loading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    Set_Loading(true);

    Get_Vocabulary_List(Active_Lang_Name, Category_ID)
      .then((records) => {
        if (!isMounted) return;

        Set_Vocabulary_Items(
          Array.isArray(records) ? records : []
        );
      })
      .catch((err) => {
        console.error("Failed to fetch subcategory vocabulary:", err);

        if (isMounted) {
          Set_Vocabulary_Items([]);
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
  }, [Active_Lang_Name, Category_ID]);

  // Extract unique subcategories
  const Subcategory_Keys = Array.from(
    new Set(
      Vocabulary_Items
        .filter((item) => Get_Seen_Dictionary_Words(Active_Lang_Name).some((seen) => seen.wordId === item.slug && seen.category === (Category_ID || "")))
        .map((item) => item.subcategory)
        .filter((value): value is string => Boolean(value))
    )
  );

  if (Loading) {
    return (
      <UI>
        <div className="text-sm py-6 text-center opacity-60">
          Loading...
        </div>
      </UI>
    );
  }

  if (Subcategory_Keys.length === 0 && !Custom_Category) {
    return (
      <UI>
        <div className="text-sm">
          {t("notFound")}
        </div>
      </UI>
    );
  }

  // Filter subcategories
  const Filtered_Subcategories = Subcategory_Keys.filter((subId) => {
    if (!Query_Lower) return true;

    const Name_Matches = subId.toLowerCase().includes(Query_Lower);

    const Sub_Items = Vocabulary_Items.filter(
      (item) => item.subcategory === subId
    );

    const Word_Matches = Sub_Items.some(
      (item) =>
        item.slug.toLowerCase().includes(Query_Lower) ||
        item.title.toLowerCase().includes(Query_Lower)
    );

    return Name_Matches || Word_Matches;
  });

  return (
    <UI>
      <div className="w-full relative z-[49]">
        {Filtered_Subcategories.length === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground">
            No items match your search "{Search_Query}"
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {Filtered_Subcategories.map((subId) => {
              const Sub_Items = Vocabulary_Items.filter(
                (item) => item.subcategory === subId
              );

              const Matching_Count = Query_Lower
                ? Sub_Items.filter(
                    (item) =>
                      item.slug.toLowerCase().includes(Query_Lower) ||
                      item.title.toLowerCase().includes(Query_Lower)
                  ).length
                : Sub_Items.length;

              return (
                <Button
                  key={subId}
                  Label={
                    <div className="flex items-center gap-2 font-semibold">
                      <span>{subId}</span>

                      <span className="text-xs font-normal border border-border bg-background text-foreground group-hover:border-foreground px-2 py-0.5 rounded-full transition-colors">
                        {Matching_Count > 0
                          ? Matching_Count
                          : Sub_Items.length}
                      </span>
                    </div>
                  }
                  Height={64}
                  Navigate_To={`/Ilm/Language/${Active_Lang_Name}/Dictionary/Vocabulary/${Category_ID}/${subId}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </UI>
  );
}
