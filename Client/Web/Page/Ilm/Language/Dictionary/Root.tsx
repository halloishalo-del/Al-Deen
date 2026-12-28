
import { useParams } from "react-router-dom";
import { Button } from "@Web/Component/UI/Button/Index";
import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { UI } from "@Web/Context/UI/Index";

export default function Dictionary_Root() {
  const { Lang_Name } = useParams<{ Lang_Name: string }>();
  const { t } = Use_Course_Language();

  const activeLang = Lang_Name || "English";

  return (
    <UI>
      <div className="w-full relative z-[49]">
        <div className="grid grid-cols-2 gap-3">
          <Button
            Navigate_To={`/Ilm/Language/${activeLang}/Dictionary/Vocabulary`}
            Height={64}
            Label={
              <span className="font-semibold">
                {t("Vocabulary") || "Vocabulary"}
              </span>
            }
          />
        </div>
      </div>
    </UI>
  );
}
