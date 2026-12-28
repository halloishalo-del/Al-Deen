import { useCallback, useMemo } from "react";
import type {
  Theme_Mode,
  Spacing_Configuration,
} from "@Web/Component/UI/Button/Types";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Custom_Design_ID,
  UI_Element_Design_Selection,
  UI_Dropdown_Element_Storage,
  UI_Button_System_Overrides,
  UI_Dropdown_Theme_Configuration,
} from "../../Storage";
import { Create_Default_UI_Storage } from "../../Storage";
import {
  Clone,
  Create_ID,
  Get_Dropdown_Selection,
  Get_Dropdown_Design_Configuration,
  Get_Resolved_Dropdown_Customization,
  Follow_General,
} from "./Helpers";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

export function useDropdownSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  _System_Theme: UI_Color_Mode
) {
  const Dropdown_Selection = useMemo(
    () => Get_Dropdown_Selection(Storage),
    [Storage]
  );

  // Dropdown selects a Design only. Its Light/Dark appearance follows the
  // single global Theme preference resolved by General/Provider.
  const Resolved_Dropdown_Customization = useMemo(
    () =>
      Get_Resolved_Dropdown_Customization({
        ...Storage,
        Design: Dropdown_Selection.Design,
      }),
    [Storage, Dropdown_Selection.Design]
  );

  const Set_Dropdown_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Dropdown = Previous.Element.Dropdown;
        const Requested_Selection: UI_Element_Design_Selection = {
          ...Get_Dropdown_Selection(Previous),
          ...Change,
        };
        const Candidate_Storage: UI_Storage = {
          ...Previous,
          Element: {
            ...Previous.Element,
            Dropdown: { ...Dropdown, Selection: Requested_Selection },
          },
        };
        const Normalized_Selection = Get_Dropdown_Selection(Candidate_Storage);

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Dropdown: { ...Dropdown, Selection: Normalized_Selection },
          },
        };
      });
    },
    []
  );

  const Reset_Dropdown_Selection_To_General = useCallback(() => {
    Set_Storage((Previous) => Follow_General(Previous));
  }, []);

  const Create_Dropdown_Custom_Design = useCallback(
    (Name: string) => {
      const Clean_Name = Name.trim();
      if (!Clean_Name) return;
      const Found = Object.entries(Storage.Catalog.Designs).find(
        ([, Entry]) => Entry.Name.toLowerCase() === Clean_Name.toLowerCase()
      );
      const ID = (Found?.[0] ?? Create_ID("design")) as UI_Custom_Design_ID;

      Set_Storage((Previous) => {
        const Dropdown = Previous.Element.Dropdown;
        const Source = Get_Dropdown_Design_Configuration(
          Dropdown,
          Get_Dropdown_Selection(Previous).Design
        );
        return {
          ...Previous,
          Catalog: {
            ...Previous.Catalog,
            Designs: {
              ...Previous.Catalog.Designs,
              [ID]: Previous.Catalog.Designs[ID] ?? { Name: Clean_Name },
            },
          },
          Element: {
            ...Previous.Element,
            Dropdown: {
              ...Dropdown,
              Custom: {
                ...Dropdown.Custom,
                [ID]: Dropdown.Custom[ID] ?? {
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
    },
    [Storage.Catalog.Designs]
  );

  const Delete_Dropdown_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID) => {
      Set_Storage((Previous) => {
        const Dropdown = Previous.Element.Dropdown;
        if (!Dropdown.Custom[ID]) return Previous;

        const Remaining_Dropdown_Designs = { ...Dropdown.Custom };
        delete Remaining_Dropdown_Designs[ID];

        const Other_Elements_Still_Have_Design = Boolean(
          Previous.Element.Container.Custom[ID] ||
            Previous.Element.Button.Custom[ID] ||
            Previous.Element.Toggle_Switch.Custom[ID] ||
            Previous.Element.Slider.Custom[ID] ||
            Previous.Element.Accordion.Custom[ID] ||
            Previous.Element.Segmented_Control.Custom[ID]
        );
        const Catalog_Designs = { ...Previous.Catalog.Designs };
        if (!Other_Elements_Still_Have_Design) {
          delete Catalog_Designs[ID];
        }

        const Updated_Dropdown: UI_Dropdown_Element_Storage = {
          ...Dropdown,
          Custom: Remaining_Dropdown_Designs,
          Selection:
            Dropdown.Selection?.Design === ID ? undefined : Dropdown.Selection,
        };

        const Should_Reset_General_Design =
          Previous.Design === ID && !Other_Elements_Still_Have_Design;

        return {
          ...Previous,
          Design: Should_Reset_General_Design ? "Default" : Previous.Design,
          Catalog: { Designs: Catalog_Designs },
          Element: {
            ...Previous.Element,
            Dropdown: Updated_Dropdown,
          },
        };
      });
    },
    []
  );

  const Dropdown_Customization = Resolved_Dropdown_Customization;

  const Update_Dropdown_Design_Property = useCallback(
    <K extends keyof UI_Dropdown_Theme_Configuration>(
      Design_ID: "Default" | UI_Custom_Design_ID,
      Theme: Theme_Mode,
      Key: K,
      Value: UI_Dropdown_Theme_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Dropdown = Previous.Element.Dropdown;
        const Design =
          Design_ID === "Default" ? Dropdown.Default : Dropdown.Custom[Design_ID];
        if (!Design) return Previous;

        const Updated_Theme = { ...Design[Theme], [Key]: Value };

        const Updated_Dropdown: UI_Dropdown_Element_Storage =
          Design_ID === "Default"
            ? { ...Dropdown, Default: { ...Dropdown.Default, [Theme]: Updated_Theme } }
            : {
                ...Dropdown,
                Custom: {
                  ...Dropdown.Custom,
                  [Design_ID]: { ...Dropdown.Custom[Design_ID], [Theme]: Updated_Theme },
                },
              };

        return {
          ...Previous,
          Element: { ...Previous.Element, Dropdown: Updated_Dropdown },
        };
      });
    },
    []
  );

  const Update_Dropdown_System_Override = useCallback(
    (Key: keyof UI_Button_System_Overrides, Value: Spacing_Configuration) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Dropdown: {
            ...Previous.Element.Dropdown,
            System: {
              ...Previous.Element.Dropdown.System,
              Overrides: {
                ...Previous.Element.Dropdown.System.Overrides,
                [Key]: { ...Value },
              },
            },
          },
        },
      }));
    },
    []
  );

  const Reset_Dropdown_System_Overrides = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Dropdown: {
          ...Previous.Element.Dropdown,
          System: { Overrides: {} },
        },
      },
    }));
  }, []);

  const Update_Dropdown_Single_Property = useCallback(
    <K extends keyof UI_Dropdown_Theme_Configuration>(
      Theme: Theme_Mode,
      Key: K,
      Value: UI_Dropdown_Theme_Configuration[K]
    ) => Update_Dropdown_Design_Property("Default", Theme, Key, Value),
    [Update_Dropdown_Design_Property]
  );

  const Set_Dropdown_Full_Configuration = useCallback(
    (New_Config: Record<Theme_Mode, UI_Dropdown_Theme_Configuration>) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Dropdown: {
            ...Previous.Element.Dropdown,
            Default: {
              ...Previous.Element.Dropdown.Default,
              Light: Clone(New_Config.Light),
              Dark: Clone(New_Config.Dark),
            },
          },
        },
      }));
    },
    []
  );

  const Reset_Dropdown_To_Defaults = useCallback(() => {
    const Defaults = Create_Default_UI_Storage().Element.Dropdown.Default;
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Dropdown: {
          ...Previous.Element.Dropdown,
          System: { Overrides: {} },
          Default: Clone(Defaults),
        },
      },
    }));
  }, []);

  return {
    Dropdown_Selection,
    Resolved_Dropdown_Customization,
    Dropdown_Customization,
    Set_Dropdown_Selection,
    Reset_Dropdown_Selection_To_General,
    Create_Dropdown_Custom_Design,
    Delete_Dropdown_Custom_Design,
    Update_Dropdown_Design_Property,
    Update_Dropdown_System_Override,
    Reset_Dropdown_System_Overrides,
    Update_Dropdown_Single_Property,
    Set_Dropdown_Full_Configuration,
    Reset_Dropdown_To_Defaults,
  };
}

// Public storage contract exports.
/** Dropdown element storage contract and defaults. */
export { Create_Default_Dropdown_Storage } from "../../Storage";
export type {
  UI_Dropdown_Theme_Configuration,
  UI_Button_System_Overrides,
  UI_Dropdown_Element_Storage,
} from "../../Storage";