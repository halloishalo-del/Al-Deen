import { useCallback, useMemo } from "react";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Element_Design_Selection,
  UI_Toggle_Switch_Theme_Configuration,
} from "../../Storage";
import { Create_Default_Toggle_Switch_Storage } from "../../Storage";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

/**
 * Toggle Switch settings use the globally resolved Light/Dark mode.
 * A Toggle Switch may select a Design, but it cannot select its own Theme.
 */
export function useToggleSwitchSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  Global_Color_Mode: UI_Color_Mode
) {
  const Selection = useMemo<UI_Element_Design_Selection>(
    () => Storage.Element.Toggle_Switch.Selection ?? { Design: "Default" },
    [Storage.Element.Toggle_Switch.Selection]
  );

  const Design_Config = useMemo(() => {
    if (Selection.Design === "System" || Selection.Design === "Default") {
      return Storage.Element.Toggle_Switch.Default;
    }

    return (
      Storage.Element.Toggle_Switch.Custom[Selection.Design] ??
      Storage.Element.Toggle_Switch.Default
    );
  }, [Storage.Element.Toggle_Switch, Selection.Design]);

  const Customization = useMemo(
    () => Design_Config[Global_Color_Mode],
    [Design_Config, Global_Color_Mode]
  );

  const Set_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Toggle_Switch;
        const Previous_Selection = Current.Selection ?? { Design: "Default" as const };
        const Next_Selection = { ...Previous_Selection, ...Change };

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Toggle_Switch: {
              ...Current,
              Selection: Next_Selection,
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Property = useCallback(
    <K extends keyof UI_Toggle_Switch_Theme_Configuration>(
      Key: K,
      Value: UI_Toggle_Switch_Theme_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Toggle_Switch;
        const Current_Selection = Current.Selection ?? { Design: "Default" as const };
        const Design_ID = Current_Selection.Design;

        if (Design_ID === "System" || Design_ID === "Default") {
          return {
            ...Previous,
            Element: {
              ...Previous.Element,
              Toggle_Switch: {
                ...Current,
                Default: {
                  ...Current.Default,
                  [Global_Color_Mode]: {
                    ...Current.Default[Global_Color_Mode],
                    [Key]: Value,
                  },
                },
              },
            },
          };
        }

        const Design = Current.Custom[Design_ID];
        if (!Design) return Previous;

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Toggle_Switch: {
              ...Current,
              Custom: {
                ...Current.Custom,
                [Design_ID]: {
                  ...Design,
                  [Global_Color_Mode]: {
                    ...Design[Global_Color_Mode],
                    [Key]: Value,
                  },
                },
              },
            },
          },
        };
      });
    },
    [Set_Storage, Global_Color_Mode]
  );

  const Reset = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Toggle_Switch: {
          ...Previous.Element.Toggle_Switch,
          Default: Create_Default_Toggle_Switch_Storage().Default,
        },
      },
    }));
  }, [Set_Storage]);

  return {
    Toggle_Switch_Customization: Customization,
    Toggle_Switch_Selection: Selection,
    Set_Toggle_Switch_Selection: Set_Selection,
    Update_Toggle_Switch_Property: Update_Property,
    Reset_Toggle_Switch_To_Defaults: Reset,
  };
}

// Public storage contract exports.
export { Create_Default_Toggle_Switch_Storage } from "../../Storage";
export type { UI_Toggle_Switch_Element_Storage } from "../../Storage";
