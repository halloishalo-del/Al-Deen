import { useParams } from "react-router-dom";
import { Button } from "@Web/Component/UI/Button/Index";
import { UI } from "@Web/Context/UI/Index";

export default function Levels_Page() {
  const { Lang_Name } = useParams<{ Lang_Name: string }>();
  const activeLang = Lang_Name || "English";

  return (
    <UI>
      <div className="w-full relative z-[60] max-w-8xl mx-auto">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
          <Button
            Label="Lesson"
            Height={64}
            Navigate_To={`/Ilm/Language/${activeLang}/Lesson`}
          />
          <Button
            Label="Dictionary"
            Height={64}
            Navigate_To={`/Ilm/Language/${activeLang}/Dictionary`}
          />
        </div>
      </div>
    </UI>
  );
}