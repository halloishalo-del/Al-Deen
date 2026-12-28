import { useCallback, useMemo } from "react";
import type { Accordion_Configuration, Accordion_Configuration_Map, Accordion_Size } from "@Web/Component/UI/Accordion/Types";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type { UI_Storage, UI_Color_Mode, UI_Custom_Design_ID, UI_Element_Design_Selection } from "../../Storage";
import { Create_Default_Accordion_Storage } from "../../Storage";
import {
  Clone,
  Create_ID,
  Get_Accordion_Selection,
  Get_Accordion_Design_Configuration,
  Get_Resolved_Accordion_Customization,
} from "./Helpers";

type SetStorage = import("react").Dispatch<import("react").SetStateAction<UI_Storage>>;

/**
 * Accordion settings use the globally resolved Light/Dark mode.
 * An Accordion may select a Design, but it cannot select its own Theme.
 */
export function useAccordionSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  _System_Theme?: UI_Color_Mode
) {
  const Accordion_Selection = useMemo(
    () => Get_Accordion_Selection(Storage),
    [Storage]
  );

  const Resolved_Accordion_Customization = useMemo(
    () => Get_Resolved_Accordion_Customization(Storage),
    [Storage]
  );

  const Accordion_Customization = useMemo<Accordion_Configuration_Map>(
    () => ({
      Light: Clone(Storage.Element.Accordion.Default.Light),
      Dark: Clone(Storage.Element.Accordion.Default.Dark),
    }),
    [Storage.Element.Accordion.Default.Light, Storage.Element.Accordion.Default.Dark]
  );

  const Set_Accordion_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Accordion = Previous.Element.Accordion;
        const Requested = {
          ...Get_Accordion_Selection(Previous),
          ...Change,
        };
        const Candidate: UI_Storage = {
          ...Previous,
          Element: {
            ...Previous.Element,
            Accordion: { ...Accordion, Selection: Requested },
          },
        };
        const Normalized = Get_Accordion_Selection(Candidate);
        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Accordion: { ...Accordion, Selection: Normalized },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Reset_Accordion_Selection_To_General = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Accordion: {
          ...Previous.Element.Accordion,
          Selection: undefined,
        },
      },
    }));
  }, [Set_Storage]);

  const Create_Accordion_Custom_Design = useCallback(
    (Name: string) => {
      const Clean = Name.trim();
      if (!Clean) return;
      const ID = Create_ID("design") as UI_Custom_Design_ID;

      Set_Storage((Previous) => {
        const Accordion = Previous.Element.Accordion;
        const Source = Get_Accordion_Design_Configuration(
          Accordion,
          Get_Accordion_Selection(Previous).Design
        );

        return {
          ...Previous,
          Catalog: {
            ...Previous.Catalog,
            Designs: {
              ...Previous.Catalog.Designs,
              [ID]: { Name: Clean },
            },
          },
          Element: {
            ...Previous.Element,
            Accordion: {
              ...Accordion,
              Custom: {
                ...Accordion.Custom,
                [ID]: {
                  Name: Clean,
                  Light: Clone(Source.Light),
                  Dark: Clone(Source.Dark),
                },
              },
              Selection: { Design: ID },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Rename_Accordion_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID, Name: string) => {
      const Clean = Name.trim();
      if (!Clean) return;

      Set_Storage((Previous) => {
        const Existing = Previous.Element.Accordion.Custom[ID];
        if (!Existing) return Previous;

        return {
          ...Previous,
          Catalog: {
            ...Previous.Catalog,
            Designs: {
              ...Previous.Catalog.Designs,
              [ID]: { Name: Clean },
            },
          },
          Element: {
            ...Previous.Element,
            Accordion: {
              ...Previous.Element.Accordion,
              Custom: {
                ...Previous.Element.Accordion.Custom,
                [ID]: { ...Existing, Name: Clean },
              },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Delete_Accordion_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID) => {
      Set_Storage((Previous) => {
        const Accordion = Previous.Element.Accordion;
        if (!Accordion.Custom[ID]) return Previous;

        const Custom = { ...Accordion.Custom };
        delete Custom[ID];
        const Designs = { ...Previous.Catalog.Designs };
        delete Designs[ID];

        const Current = Get_Accordion_Selection(Previous);
        return {
          ...Previous,
          Catalog: { ...Previous.Catalog, Designs },
          Element: {
            ...Previous.Element,
            Accordion: {
              ...Accordion,
              Custom,
              Selection:
                Current.Design === ID
                  ? { Design: "Default" }
                  : Accordion.Selection,
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Accordion_Design_Property = useCallback(
    <K extends keyof Accordion_Configuration>(
      Design_ID: "Default" | UI_Custom_Design_ID,
      Theme: Theme_Mode,
      Size: Accordion_Size,
      Key: K,
      Value: Accordion_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Accordion = Previous.Element.Accordion;

        if (Design_ID === "Default") {
          return {
            ...Previous,
            Element: {
              ...Previous.Element,
              Accordion: {
                ...Accordion,
                Default: {
                  ...Accordion.Default,
                  [Theme]: {
                    ...Accordion.Default[Theme],
                    [Size]: {
                      ...Accordion.Default[Theme][Size],
                      [Key]: Value,
                    },
                  },
                },
              },
            },
          };
        }

        const Design = Accordion.Custom[Design_ID];
        if (!Design) return Previous;

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Accordion: {
              ...Accordion,
              Custom: {
                ...Accordion.Custom,
                [Design_ID]: {
                  ...Design,
                  [Theme]: {
                    ...Design[Theme],
                    [Size]: {
                      ...Design[Theme][Size],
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

  const Update_Accordion_Single_Property = useCallback(
    <K extends keyof Accordion_Configuration>(
      Theme: Theme_Mode,
      Size: Accordion_Size,
      Key: K,
      Value: Accordion_Configuration[K]
    ) => {
      Update_Accordion_Design_Property("Default", Theme, Size, Key, Value);
    },
    [Update_Accordion_Design_Property]
  );

  const Set_Accordion_Full_Configuration = useCallback(
    (New_Config: Accordion_Configuration_Map) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Accordion: {
            ...Previous.Element.Accordion,
            Default: {
              Light: Clone(New_Config.Light),
              Dark: Clone(New_Config.Dark),
            },
          },
        },
      }));
    },
    [Set_Storage]
  );

  const Reset_Accordion_To_Defaults = useCallback(() => {
    const Defaults = Create_Default_Accordion_Storage();
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Accordion: {
          ...Previous.Element.Accordion,
          Default: Defaults.Default,
        },
      },
    }));
  }, [Set_Storage]);

  return {
    Accordion_Selection,
    Resolved_Accordion_Customization,
    Accordion_Customization,
    Set_Accordion_Selection,
    Reset_Accordion_Selection_To_General,
    Create_Accordion_Custom_Design,
    Rename_Accordion_Custom_Design,
    Delete_Accordion_Custom_Design,
    Update_Accordion_Design_Property,
    Update_Accordion_Single_Property,
    Set_Accordion_Full_Configuration,
    Reset_Accordion_To_Defaults,
  };
}

// Public storage contract exports.
/** Accordion element storage contract and defaults. */
export { Create_Default_Accordion_Storage } from "../../Storage";
export type { UI_Accordion_Element_Storage } from "../../Storage";
