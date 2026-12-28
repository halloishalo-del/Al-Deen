import { Default_Button_Configuration } from "@Web/Component/UI/Button/Preset/Default";
import type { Button_Configuration_Map } from "@Web/Component/UI/Button/Types";

/** Independent Dropdown trigger appearance defaults; values start from the Button visual baseline. */
export const Default_Dropdown_Configuration: Button_Configuration_Map = JSON.parse(
  JSON.stringify(Default_Button_Configuration)
) as Button_Configuration_Map;
