import { useCallback, useMemo } from "react";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type { Segmented_Control_Configuration_Map } from "@Web/Component/UI/Segmented_Control/Types";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Custom_Design_ID,
  UI_Element_Design_Selection,
} from "../../Storage";
import { Create_Default_Segmented_Control_Storage } from "../../Storage";
import { Create_ID, Get_Resolved_Segmented_Control_Customization } from "./Helpers";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

const Clone = <T,>(Value: T): T =>
  JSON.parse(JSON.stringify(Value)) as T;

/**
 * Segmented Control settings use the globally resolved Light/Dark mode.
 * The element can select a Design, but it cannot select its own Theme.
 */
export function useSegmentedControlSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  Global_Color_Mode: UI_Color_Mode
) {
  const Selection = useMemo<UI_Element_Design_Selection>(
    () => Storage.Element.Segmented_Control.Selection ?? { Design: "Default" },
    [Storage.Element.Segmented_Control.Selection]
  );

  // Keep the full Light/Dark map in sync with the UI context contract.
  // Segmented_Control resolves the active theme itself, so returning only the
  // current theme branch would make the other branch (and its Default state)
  // undefined at render time.
  const Customization = useMemo(
    () => Get_Resolved_Segmented_Control_Customization(Storage),
    [Storage]
  );

  const Set_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Segmented_Control;
        const Previous_Selection = Current.Selection ?? { Design: "Default" as const };
        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Segmented_Control: {
              ...Current,
              Selection: { ...Previous_Selection, ...Change },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Create_Custom_Design = useCallback((Name: string) => {
    const Clean_Name = Name.trim();
    if (!Clean_Name) return;

    const ID = Create_ID("design") as UI_Custom_Design_ID;
    Set_Storage((Previous) => {
      const Current = Previous.Element.Segmented_Control;
      const Current_Selection = Current.Selection ?? { Design: "Default" as const };
      const Source =
        Current_Selection.Design === "System" || Current_Selection.Design === "Default"
          ? Current.Default
          : Current.Custom[Current_Selection.Design] ?? Current.Default;

      return {
        ...Previous,
        Catalog: {
          ...Previous.Catalog,
          Designs: {
            ...Previous.Catalog.Designs,
            [ID]: { Name: Clean_Name },
          },
        },
        Element: {
          ...Previous.Element,
          Segmented_Control: {
            ...Current,
            Custom: {
              ...Current.Custom,
              [ID]: {
                Name: Clean_Name,
                Light: Clone(Source.Light),
                Dark: Clone(Source.Dark),
              },
            },
            Selection: { Design: ID },
          },
        },
      };
    });
  }, [Set_Storage]);

  const Rename_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID, Name: string) => {
      const Clean_Name = Name.trim();
      if (!Clean_Name) return;
      Set_Storage((Previous) => {
        const Current = Previous.Element.Segmented_Control;
        const Existing = Current.Custom[ID];
        if (!Existing) return Previous;
        return {
          ...Previous,
          Catalog: {
            ...Previous.Catalog,
            Designs: {
              ...Previous.Catalog.Designs,
              [ID]: { Name: Clean_Name },
            },
          },
          Element: {
            ...Previous.Element,
            Segmented_Control: {
              ...Current,
              Custom: {
                ...Current.Custom,
                [ID]: { ...Existing, Name: Clean_Name },
              },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Delete_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Segmented_Control;
        const Custom = { ...Current.Custom };
        delete Custom[ID];
        const Designs = { ...Previous.Catalog.Designs };
        delete Designs[ID];
        const Current_Selection = Current.Selection ?? { Design: "Default" as const };
        return {
          ...Previous,
          Catalog: { ...Previous.Catalog, Designs },
          Element: {
            ...Previous.Element,
            Segmented_Control: {
              ...Current,
              Custom,
              Selection:
                Current_Selection.Design === ID
                  ? { Design: "Default" }
                  : Current_Selection,
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Design_Property = useCallback(
    <S extends keyof Segmented_Control_Configuration_Map[Theme_Mode],
      K extends keyof Segmented_Control_Configuration_Map[Theme_Mode][S]>(
      Design_ID: "Default" | UI_Custom_Design_ID,
      Mode: Theme_Mode,
      State: S,
      Key: K,
      Value: Segmented_Control_Configuration_Map[Theme_Mode][S][K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Segmented_Control;
        if (Design_ID === "Default") {
          return {
            ...Previous,
            Element: {
              ...Previous.Element,
              Segmented_Control: {
                ...Current,
                Default: {
                  ...Current.Default,
                  [Mode]: {
                    ...Current.Default[Mode],
                    [State]: {
                      ...Current.Default[Mode][State],
                      [Key]: Value,
                    },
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
            Segmented_Control: {
              ...Current,
              Custom: {
                ...Current.Custom,
                [Design_ID]: {
                  ...Design,
                  [Mode]: {
                    ...Design[Mode],
                    [State]: {
                      ...Design[Mode][State],
                      [Key]: Value,
                    },
                  },
                },
              },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Reset = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Segmented_Control: {
          ...Previous.Element.Segmented_Control,
          Default: Create_Default_Segmented_Control_Storage().Default,
        },
      },
    }));
  }, [Set_Storage]);

  return {
    Segmented_Control_Selection: Selection,
    Resolved_Segmented_Control_Customization: Customization,
    Segmented_Control_Resolved_Theme: Global_Color_Mode,
    Set_Segmented_Control_Selection: Set_Selection,
    Create_Segmented_Control_Custom_Design: Create_Custom_Design,
    Rename_Segmented_Control_Custom_Design: Rename_Custom_Design,
    Delete_Segmented_Control_Custom_Design: Delete_Custom_Design,
    Update_Segmented_Control_Design_Property: Update_Design_Property,
    Reset_Segmented_Control_To_Defaults: Reset,
  };
}

// Public storage contract exports.
export { Create_Default_Segmented_Control_Storage } from "../../Storage";
export type {
  UI_Segmented_Control_Element_Storage,
} from "../../Storage";
