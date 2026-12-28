import { useCallback, useMemo } from "react";
import type {
  Button_Configuration_Map,
  Theme_Mode,
  Button_Variant,
  Button_State,
  Spacing_Configuration,
} from "@Web/Component/UI/Button/Types";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Custom_Design_ID,
  UI_Element_Design_Selection,
  UI_Button_Element_Storage,
  UI_Button_System_Overrides,
  UI_Button_Theme_Configuration,
} from "../../Storage";
import { Create_Default_UI_Storage } from "../../Storage";
import {
  Clone,
  Create_ID,
  Get_Button_Selection,
  Get_Button_Design_Configuration,
  Get_Resolved_Button_Customization,
  Follow_General,
} from "./Helpers";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

export function useButtonSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage,
  _System_Theme: UI_Color_Mode
) {
  const Button_Selection = useMemo(
    () => Get_Button_Selection(Storage),
    [Storage]
  );

  // Button selects a Design only. Its Light/Dark appearance is resolved by
  // the single global Theme setting in General/Provider.
  const Resolved_Button_Customization = useMemo(
    () =>
      Get_Resolved_Button_Customization({
        ...Storage,
        Design: Button_Selection.Design,
      }),
    [Storage, Button_Selection.Design]
  );

  const Set_Button_Selection = useCallback(
    (Change: Partial<UI_Element_Design_Selection>) => {
      Set_Storage((Previous) => {
        const Button = Previous.Element.Button;
        const Requested_Selection: UI_Element_Design_Selection = {
          ...Get_Button_Selection(Previous),
          ...Change,
        };
        const Candidate_Storage: UI_Storage = {
          ...Previous,
          Element: {
            ...Previous.Element,
            Button: { ...Button, Selection: Requested_Selection },
          },
        };
        const Normalized_Selection = Get_Button_Selection(Candidate_Storage);

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Button: { ...Button, Selection: Normalized_Selection },
          },
        };
      });
    },
    []
  );

  const Reset_Button_Selection_To_General = useCallback(() => {
    Set_Storage((Previous) => Follow_General(Previous));
  }, []);

  const Create_Button_Custom_Design = useCallback(
    (Name: string) => {
      const Clean_Name = Name.trim();
      if (!Clean_Name) return;
      const Found = Object.entries(Storage.Catalog.Designs).find(
        ([, Entry]) => Entry.Name.toLowerCase() === Clean_Name.toLowerCase()
      );
      const ID = (Found?.[0] ?? Create_ID("design")) as UI_Custom_Design_ID;

      Set_Storage((Previous) => {
        const Button = Previous.Element.Button;
        const Source = Get_Button_Design_Configuration(
          Button,
          Get_Button_Selection(Previous).Design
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
            Button: {
              ...Button,
              Custom: {
                ...Button.Custom,
                [ID]: Button.Custom[ID] ?? {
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

  const Delete_Button_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID) => {
      Set_Storage((Previous) => {
        const Button = Previous.Element.Button;
        if (!Button.Custom[ID]) return Previous;

        const Remaining_Button_Designs = { ...Button.Custom };
        delete Remaining_Button_Designs[ID];

        const Other_Elements_Still_Have_Design = Boolean(
          Previous.Element.Container.Custom[ID] ||
            Previous.Element.Dropdown.Custom[ID] ||
            Previous.Element.Toggle_Switch.Custom[ID] ||
            Previous.Element.Slider.Custom[ID] ||
            Previous.Element.Accordion.Custom[ID] ||
            Previous.Element.Segmented_Control.Custom[ID]
        );
        const Catalog_Designs = { ...Previous.Catalog.Designs };
        if (!Other_Elements_Still_Have_Design) {
          delete Catalog_Designs[ID];
        }

        const Updated_Button: UI_Button_Element_Storage = {
          ...Button,
          Custom: Remaining_Button_Designs,
          Selection:
            Button.Selection?.Design === ID ? undefined : Button.Selection,
        };

        const Should_Reset_General_Design =
          Previous.Design === ID && !Other_Elements_Still_Have_Design;

        return {
          ...Previous,
          Design: Should_Reset_General_Design ? "Default" : Previous.Design,
          Catalog: { Designs: Catalog_Designs },
          Element: {
            ...Previous.Element,
            Button: Updated_Button,
          },
        };
      });
    },
    []
  );

  const Button_Customization = Resolved_Button_Customization;

  const Update_Button_Design_Property = useCallback(
    <
      S extends Button_State,
      K extends keyof Button_Configuration_Map[Theme_Mode][Button_Variant][S]
    >(
      Design_ID: "Default" | UI_Custom_Design_ID,
      Theme: Theme_Mode,
      Variant: Button_Variant,
      State: S,
      Key: K,
      Value: Button_Configuration_Map[Theme_Mode][Button_Variant][S][K]
    ) => {
      Set_Storage((Previous) => {
        const Button = Previous.Element.Button;
        const Design =
          Design_ID === "Default" ? Button.Default : Button.Custom[Design_ID];
        if (!Design) return Previous;

        const Updated_Theme = {
          ...Design[Theme],
          [Variant]: {
            ...Design[Theme][Variant],
            [State]: { ...Design[Theme][Variant][State], [Key]: Value },
          },
        } as UI_Button_Theme_Configuration;

        const Updated_Button: UI_Button_Element_Storage =
          Design_ID === "Default"
            ? { ...Button, Default: { ...Button.Default, [Theme]: Updated_Theme } }
            : {
                ...Button,
                Custom: {
                  ...Button.Custom,
                  [Design_ID]: { ...Design, [Theme]: Updated_Theme },
                },
              };

        return {
          ...Previous,
          Element: { ...Previous.Element, Button: Updated_Button },
        };
      });
    },
    []
  );

  const Update_Button_System_Override = useCallback(
    (Key: keyof UI_Button_System_Overrides, Value: Spacing_Configuration) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Button: {
            ...Previous.Element.Button,
            System: {
              ...Previous.Element.Button.System,
              Overrides: {
                ...Previous.Element.Button.System.Overrides,
                [Key]: { ...Value },
              },
            },
          },
        },
      }));
    },
    []
  );

  const Reset_Button_System_Overrides = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Button: {
          ...Previous.Element.Button,
          System: { Overrides: {} },
        },
      },
    }));
  }, []);

  const Update_Button_Single_Property = useCallback(
    <
      S extends Button_State,
      K extends keyof Button_Configuration_Map[Theme_Mode][Button_Variant][S]
    >(
      Theme: Theme_Mode,
      Variant: Button_Variant,
      State: S,
      Key: K,
      Value: Button_Configuration_Map[Theme_Mode][Button_Variant][S][K]
    ) =>
      Update_Button_Design_Property(
        "Default",
        Theme,
        Variant,
        State,
        Key,
        Value
      ),
    [Update_Button_Design_Property]
  );

  const Set_Button_Full_Configuration = useCallback(
    (New_Config: Button_Configuration_Map) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Button: {
            ...Previous.Element.Button,
            Default: {
              ...Previous.Element.Button.Default,
              Light: Clone(New_Config.Light),
              Dark: Clone(New_Config.Dark),
            },
          },
        },
      }));
    },
    []
  );

  const Reset_Button_To_Defaults = useCallback(() => {
    const Defaults = Create_Default_UI_Storage().Element.Button.Default;
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Button: {
          ...Previous.Element.Button,
          System: { Overrides: {} },
          Default: Clone(Defaults),
        },
      },
    }));
  }, []);

  return {
    Button_Selection,
    Resolved_Button_Customization,
    Button_Customization,
    Set_Button_Selection,
    Reset_Button_Selection_To_General,
    Create_Button_Custom_Design,
    Delete_Button_Custom_Design,
    Update_Button_Design_Property,
    Update_Button_System_Override,
    Reset_Button_System_Overrides,
    Update_Button_Single_Property,
    Set_Button_Full_Configuration,
    Reset_Button_To_Defaults,
  };
}

// Public storage contract exports.
/** Button element storage contract and defaults. */
export { Create_Default_Button_Storage } from "../../Storage";
export type {
  UI_Button_Theme_Configuration,
  UI_Button_System_Overrides,
  UI_Button_Element_Storage,
} from "../../Storage";
