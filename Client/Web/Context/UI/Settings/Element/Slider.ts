import { useCallback, useMemo } from "react";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Element_Design_Selection,
  UI_Slider_Theme_Configuration,
} from "../../Storage";
import { Create_Default_Slider_Storage } from "../../Storage";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

/**
 * Slider settings use the globally resolved Light/Dark mode.
 * A Slider may select a Design, but it cannot select its own Theme.
 */
export function useSliderSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  Global_Color_Mode: UI_Color_Mode
) {
  const Selection = useMemo<UI_Element_Design_Selection>(
    () => Storage.Element.Slider.Selection ?? { Design: "Default" },
    [Storage.Element.Slider.Selection]
  );

  const Design_Config = useMemo(() => {
    if (Selection.Design === "System" || Selection.Design === "Default") {
      return Storage.Element.Slider.Default;
    }

    return (
      Storage.Element.Slider.Custom[Selection.Design] ??
      Storage.Element.Slider.Default
    );
  }, [Storage.Element.Slider, Selection.Design]);

  const Customization = useMemo(
    () => Design_Config[Global_Color_Mode],
    [Design_Config, Global_Color_Mode]
  );

  const Set_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Slider;
        const Previous_Selection = Current.Selection ?? { Design: "Default" as const };

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Slider: {
              ...Current,
              Selection: { ...Previous_Selection, ...Change },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Property = useCallback(
    <K extends keyof UI_Slider_Theme_Configuration>(
      Key: K,
      Value: UI_Slider_Theme_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Slider;
        const Current_Selection = Current.Selection ?? { Design: "Default" as const };
        const Design_ID = Current_Selection.Design;

        if (Design_ID === "System" || Design_ID === "Default") {
          return {
            ...Previous,
            Element: {
              ...Previous.Element,
              Slider: {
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
            Slider: {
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
        Slider: {
          ...Previous.Element.Slider,
          Default: Create_Default_Slider_Storage().Default,
        },
      },
    }));
  }, [Set_Storage]);

  return {
    Slider_Customization: Customization,
    Slider_Selection: Selection,
    Set_Slider_Selection: Set_Selection,
    Update_Slider_Property: Update_Property,
    Reset_Slider_To_Defaults: Reset,
  };
}

// Public storage contract exports.
export { Create_Default_Slider_Storage } from "../../Storage";
export type { UI_Slider_Element_Storage } from "../../Storage";
