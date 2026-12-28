import { useCallback } from "react";
import type { UI_Storage } from "../../Storage";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type { Page_Transition_Type, Page_Transition_Type_Configuration_Map } from "@Web/Component/UI/Page_Transition/Types";
import { Default_Page_Transition_Configuration } from "@Web/Component/UI/Page_Transition/Preset/Default";

type SetStorage = import("react").Dispatch<import("react").SetStateAction<UI_Storage>>;
const Clone = <T,>(Value: T): T => JSON.parse(JSON.stringify(Value)) as T;

export function usePageTransitionSettings(Storage: UI_Storage, Set_Storage: SetStorage) {
  const Page_Transition = Storage.Page_Transition;
  const Page_Transition_Customization = Page_Transition.Configuration;

  const Set_Page_Transition_Enabled = useCallback((Value: boolean) => {
    Set_Storage((Previous) => ({
      ...Previous,
      Page_Transition: { ...Previous.Page_Transition, Enabled: Value },
    }));
  }, []);

  const Set_Page_Transition_Type = useCallback((Value: Page_Transition_Type) => {
    Set_Storage((Previous) => ({
      ...Previous,
      Page_Transition: { ...Previous.Page_Transition, Type: Value },
    }));
  }, []);

  const Update_Page_Transition_Property = useCallback(
    <
      T extends Page_Transition_Type,
      K extends keyof Page_Transition_Type_Configuration_Map[T]
    >(
      Theme: Theme_Mode,
      Type: T,
      Key: K,
      Value: Page_Transition_Type_Configuration_Map[T][K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Page_Transition;
        const Mode = Current.Configuration[Theme];
        const Updated_Mode = {
          ...Mode,
          [Type]: { ...Mode[Type], [Key]: Value },
        } as Page_Transition_Type_Configuration_Map;

        return {
          ...Previous,
          Page_Transition: {
            ...Current,
            Configuration: {
              ...Current.Configuration,
              [Theme]: Updated_Mode,
            },
          },
        };
      });
    },
    []
  );

  const Reset_Page_Transition = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Page_Transition: {
        ...Previous.Page_Transition,
        Configuration: {
          Light: Clone(Default_Page_Transition_Configuration.Light),
          Dark: Clone(Default_Page_Transition_Configuration.Dark),
        },
      },
    }));
  }, []);

  return { Page_Transition, Page_Transition_Customization, Set_Page_Transition_Enabled, Set_Page_Transition_Type, Update_Page_Transition_Property, Reset_Page_Transition };
}

// Public storage contract exports.
/** Page transition state and defaults. */
export { DEFAULT_UI_PAGE_TRANSITION } from "../../Storage";
export type { UI_Page_Transition_State } from "../../Storage";
