
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { Button } from "@Web/Component/UI/Button/Index";
import { UI } from "@Web/Context/UI/Index";

import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { Supported_Language } from "@/Library/Ilm-Types";
import { Get_Vocabulary_Categories } from "@/Library/Ilm-API";
import { Get_Seen_Dictionary_Words } from "@/Library/Dictionary-Visibility";

export default function Dictionary_Category() {
  const { Lang_Name } = useParams<{ Lang_Name: string }>();
  const { t } = Use_Course_Language();

  const Active_Lang_Name = (Lang_Name || "English") as Supported_Language;

  const [categories, setCategories] = useState<string[]>([]);
  const [Loading, Set_Loading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    Set_Loading(true);

    Get_Vocabulary_Categories(Active_Lang_Name)
      .then((uniqueCategories) => {
        if (!isMounted) return;

        const visible = Get_Seen_Dictionary_Words(Active_Lang_Name);
        const seenCategories = new Set(visible.map((item) => item.category).filter(Boolean));
        setCategories((Array.isArray(uniqueCategories) ? uniqueCategories : []).filter((category) => seenCategories.has(category)));
      })
      .catch((err) => {
        console.error("Failed to fetch dictionary categories safely:", err);

        if (isMounted) {
          setCategories([]);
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
  }, [Active_Lang_Name]);

  return (
    <UI>
      {Loading ? (
        <div className="text-sm py-6 text-center opacity-60">
          Loading...
        </div>
      ) : (
        <div className="w-full relative z-[49]">
          <div className="grid grid-cols-2 gap-3">
            {categories.map((Category) => (
              <Button
                key={Category}
                Label={
                  <span className="font-semibold">
                    {t(Category) || Category}
                  </span>
                }
                Height={64}
                Navigate_To={`/Ilm/Language/${Active_Lang_Name}/Dictionary/Vocabulary/${Category}`}
              />
            ))}
          </div>
        </div>
      )}
    </UI>
  );
}
