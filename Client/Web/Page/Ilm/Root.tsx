import { Button } from "@Web/Component/UI/Button/Index";
import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { LANGUAGE_LABEL } from "@/Library/Language";
import { UI } from "@Web/Context/UI/Index";

export default function Root_Picker() {
  const { UI_Language } = Use_Course_Language();

  const Language_Text = LANGUAGE_LABEL[UI_Language] || "Language";

  return (
    <UI>
      <div className="grid grid-cols-1 gap-3 w-full relative">
        <Button
          Label={Language_Text}
          Height={64}
          Navigate_To="/Ilm/Language"
        />

        <Button
          Label="Islam"
          Height={64}
          Navigate_To="/Ilm/Islam"
        />
      </div>
    </UI>
  );
}