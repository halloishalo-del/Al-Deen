import { Use_App } from "@Web/Context/App";
import {
  Get_Translation,
  Is_RTL_Language,
  Translation_Keys,
} from "@/Internationalization";

export function Use_Translation() {
  const {
    Interface_Language,
    Set_Interface_Language,
  } = Use_App();

  const t = Get_Translation(Interface_Language);
  const Is_RTL = Is_RTL_Language(Interface_Language);
  const dir = Is_RTL ? "rtl" : "ltr";

  const Set_Language = (language: string) => {
    Set_Interface_Language(language);
  };

  return {
    t,
    Is_RTL,
    dir,
    Current_Language: Interface_Language,
    Set_Language,
  };
}

export type { Translation_Keys };
