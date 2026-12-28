import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Layout } from "@Web/Component/UI/Layout/Index";
import { Navigation_Bar } from "@Web/Component/UI/Page/Navigation_Bar";
import {
  Create_Default_UI_Storage,
  Load_UI_Storage,
  Save_UI_Storage,
  type UI_Color_Mode,
  type UI_Custom_Design_ID,
  type UI_Storage,
} from "./Storage";
import {
  Create_ID,
  Copy_Container_Configuration,
  Copy_Button_Theme_Configuration,
  Get_Container_Design_Configuration,
  Get_Button_Design_Configuration,
} from "./Settings/Element/Helpers";
import type { UI_Context_Type } from "./Context";
import { Quran_Provider, Use_Quran, type Quran_Context_Type } from "./Settings/Page/Quran";
import { useNavigationSettings } from "./Settings/Page/Navigation";
import { NavigationProvider, GlobalNavOverlay } from "./Navigation";
import { usePageTransitionSettings } from "./Settings/Page/Page_Transition";
import { useGeneralSettings } from "./Settings/General";
import { useContainerSettings } from "./Settings/Element/Container";
import { useButtonSettings } from "./Settings/Element/Button";
import { useDropdownSettings } from "./Settings/Element/Dropdown";
import { useToggleSwitchSettings } from "./Settings/Element/Toggle_Switch";
import { useSliderSettings } from "./Settings/Element/Slider";
import { useAccordionSettings } from "./Settings/Element/Accordion";
import { useSegmentedControlSettings } from "./Settings/Element/Segmented_Control";
import { Toast_Element } from "./Settings/Element/Toast";
import { Tooltip_Element } from "./Settings/Element/Tooltip";

export type { Theme_Preference, Text_Size, UI_Web_Renderer } from "./Context";
export type { UI_Context_Type };
export { Deep_Merge } from "./Settings/Element/Helpers";

/* -------------------------------------------------------------------------- */
/* Context and Provider                                                       */
/* -------------------------------------------------------------------------- */

const UI_Context = createContext<UI_Context_Type | undefined>(undefined);

type Element_Design_Selection = { Design: UI_Context_Type["Design"] };

const UI_Provider_Content: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [Storage, Set_Storage] = useState<UI_Storage>(() => {
    const Loaded = Load_UI_Storage();
    const Defaults = Create_Default_UI_Storage();

    // Complete missing branches without recreating removed Theme catalog data.
    return {
      ...Loaded,
      Page_Transition: Loaded.Page_Transition ?? Defaults.Page_Transition,
      Navigation: Loaded.Navigation ?? Defaults.Navigation,
      Element: {
        ...Loaded.Element,
        Container: Loaded.Element?.Container ?? Defaults.Element.Container,
        Button: Loaded.Element?.Button ?? Defaults.Element.Button,
        Dropdown: Loaded.Element?.Dropdown ?? Defaults.Element.Dropdown,
        Toggle_Switch: Loaded.Element?.Toggle_Switch ?? Defaults.Element.Toggle_Switch,
        Slider: Loaded.Element?.Slider ?? Defaults.Element.Slider,
        Accordion: Loaded.Element?.Accordion ?? Defaults.Element.Accordion,
        Segmented_Control:
          Loaded.Element?.Segmented_Control ?? Defaults.Element.Segmented_Control,
      },
    };
  });

  // All UI preferences are persisted through the central storage module.
  useEffect(() => {
    Save_UI_Storage(Storage);
  }, [Storage]);

  const {
    navMode,
    pinnedIds,
    startPage,
    Set_Start_Page,
    Set_Nav_Mode,
    Set_Pinned_Ids,
    Reset_Navigation_Settings,
  } = useNavigationSettings(Storage, Set_Storage);

  const {
    Resolved_Theme,
    Resolved_Design,
    Resolved_Renderer,
    Set_Design,
    Set_Theme_Selection,
    theme,
    Set_Theme,
    Set_Text_Size,
    Set_High_Contrast,
    Set_Reduce_Motion,
    Set_Underline_Links,
    Set_Screen_Reader_Hints,
    Set_UI_Text_Scale,
  } = useGeneralSettings(Storage, Set_Storage);

  // Resolve the single global theme preference once. Every element receives
  // the same concrete Light/Dark mode; element selections contain Design only.
  const Active_Color_Mode: UI_Color_Mode = Resolved_Theme === "Dark" ? "Dark" : "Light";

  const {
    Page_Transition,
    Page_Transition_Customization,
    Set_Page_Transition_Enabled,
    Set_Page_Transition_Type,
    Update_Page_Transition_Property,
    Reset_Page_Transition,
  } = usePageTransitionSettings(Storage, Set_Storage);

  const {
    Container_Customization,
    Resolved_Container_Customization,
    Update_Container_Single_Property,
    Update_Container_Design_Property,
    Update_Container_System_Override,
    Set_Container_Full_Configuration,
    Reset_Container_To_Defaults,
  } = useContainerSettings(Storage, Set_Storage);

  const {
    Button_Selection: Button_Selection_Raw,
    Resolved_Button_Customization,
    Button_Customization,
    Set_Button_Selection: Set_Button_Selection_Raw,
    Reset_Button_Selection_To_General,
    Create_Button_Custom_Design,
    Delete_Button_Custom_Design,
    Update_Button_Design_Property,
    Update_Button_System_Override,
    Reset_Button_System_Overrides,
    Update_Button_Single_Property,
    Set_Button_Full_Configuration,
    Reset_Button_To_Defaults,
  } = useButtonSettings(Storage, Set_Storage, Active_Color_Mode);

  const {
    Dropdown_Selection: Dropdown_Selection_Raw,
    Resolved_Dropdown_Customization,
    Dropdown_Customization,
    Set_Dropdown_Selection: Set_Dropdown_Selection_Raw,
    Reset_Dropdown_Selection_To_General,
    Create_Dropdown_Custom_Design,
    Delete_Dropdown_Custom_Design,
    Update_Dropdown_Design_Property,
    Update_Dropdown_Single_Property,
    Set_Dropdown_Full_Configuration,
    Reset_Dropdown_To_Defaults,
    Update_Dropdown_System_Override,
    Reset_Dropdown_System_Overrides,
  } = useDropdownSettings(Storage, Set_Storage, Active_Color_Mode);

  const {
    Toggle_Switch_Customization,
    Toggle_Switch_Selection: Toggle_Switch_Selection_Raw,
    Set_Toggle_Switch_Selection: Set_Toggle_Switch_Selection_Raw,
    Update_Toggle_Switch_Property,
    Reset_Toggle_Switch_To_Defaults,
  } = useToggleSwitchSettings(Storage, Set_Storage, Active_Color_Mode);

  const {
    Slider_Customization,
    Slider_Selection: Slider_Selection_Raw,
    Set_Slider_Selection: Set_Slider_Selection_Raw,
    Update_Slider_Property,
    Reset_Slider_To_Defaults,
  } = useSliderSettings(Storage, Set_Storage, Active_Color_Mode);

  const {
    Accordion_Selection: Accordion_Selection_Raw,
    Resolved_Accordion_Customization,
    Accordion_Customization,
    Set_Accordion_Selection: Set_Accordion_Selection_Raw,
    Reset_Accordion_Selection_To_General,
    Create_Accordion_Custom_Design,
    Rename_Accordion_Custom_Design,
    Delete_Accordion_Custom_Design,
    Update_Accordion_Design_Property,
    Update_Accordion_Single_Property,
    Set_Accordion_Full_Configuration,
    Reset_Accordion_To_Defaults,
  } = useAccordionSettings(Storage, Set_Storage, Active_Color_Mode);

  const {
    Segmented_Control_Selection: Segmented_Control_Selection_Raw,
    Resolved_Segmented_Control_Customization,
    Set_Segmented_Control_Selection: Set_Segmented_Control_Selection_Raw,
    Create_Segmented_Control_Custom_Design,
    Rename_Segmented_Control_Custom_Design,
    Delete_Segmented_Control_Custom_Design,
    Update_Segmented_Control_Design_Property,
    Reset_Segmented_Control_To_Defaults,
  } = useSegmentedControlSettings(Storage, Set_Storage, Active_Color_Mode);

  // Selection objects exposed by Context contain Design only. Legacy Theme
  // fields, if still present in an element hook during migration, are omitted.
  const Button_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Button_Selection_Raw.Design }),
    [Button_Selection_Raw.Design]
  );
  const Dropdown_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Dropdown_Selection_Raw.Design }),
    [Dropdown_Selection_Raw.Design]
  );
  const Toggle_Switch_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Toggle_Switch_Selection_Raw.Design }),
    [Toggle_Switch_Selection_Raw.Design]
  );
  const Slider_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Slider_Selection_Raw.Design }),
    [Slider_Selection_Raw.Design]
  );
  const Accordion_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Accordion_Selection_Raw.Design }),
    [Accordion_Selection_Raw.Design]
  );
  const Segmented_Control_Selection = useMemo<Element_Design_Selection>(
    () => ({ Design: Segmented_Control_Selection_Raw.Design }),
    [Segmented_Control_Selection_Raw.Design]
  );

  /* ---------------------------------------------------------------------- */
  /* Element Design selection adapters                                      */
  /* ---------------------------------------------------------------------- */

  const Set_Button_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Button_Selection_Raw(Change),
    [Set_Button_Selection_Raw]
  );
  const Set_Dropdown_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Dropdown_Selection_Raw(Change),
    [Set_Dropdown_Selection_Raw]
  );
  const Set_Toggle_Switch_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Toggle_Switch_Selection_Raw(Change),
    [Set_Toggle_Switch_Selection_Raw]
  );
  const Set_Slider_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Slider_Selection_Raw(Change),
    [Set_Slider_Selection_Raw]
  );
  const Set_Accordion_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Accordion_Selection_Raw(Change),
    [Set_Accordion_Selection_Raw]
  );
  const Set_Segmented_Control_Selection = useCallback(
    (Change: Partial<Element_Design_Selection>) =>
      Set_Segmented_Control_Selection_Raw(Change),
    [Set_Segmented_Control_Selection_Raw]
  );

  /* ---------------------------------------------------------------------- */
  /* Custom Design catalog operations                                      */
  /* ---------------------------------------------------------------------- */

  const Create_Custom_Design = useCallback((Name: string): UI_Custom_Design_ID => {
    const Clean_Name = Name.trim();
    if (!Clean_Name) throw new Error("A Custom Design needs a name.");
    const ID = Create_ID("design") as UI_Custom_Design_ID;

    Set_Storage((Previous) => {
      const Source_Design = Previous.Design === "System" ? "Default" : Previous.Design;
      const Container_Source = Get_Container_Design_Configuration(
        Previous.Element.Container,
        Source_Design
      );
      const Button_Source = Get_Button_Design_Configuration(
        Previous.Element.Button,
        Source_Design
      );

      const New_Container_Design = {
        Name: Clean_Name,
        Light: Copy_Container_Configuration(Container_Source.Light),
        Dark: Copy_Container_Configuration(Container_Source.Dark),
      };
      const New_Button_Design = {
        Name: Clean_Name,
        Light: Copy_Button_Theme_Configuration(Button_Source.Light),
        Dark: Copy_Button_Theme_Configuration(Button_Source.Dark),
      };

      return {
        ...Previous,
        Catalog: {
          ...Previous.Catalog,
          Designs: { ...Previous.Catalog.Designs, [ID]: { Name: Clean_Name } },
        },
        Element: {
          ...Previous.Element,
          Container: {
            ...Previous.Element.Container,
            Custom: {
              ...Previous.Element.Container.Custom,
              [ID]: New_Container_Design,
            },
          },
          Button: {
            ...Previous.Element.Button,
            Custom: {
              ...Previous.Element.Button.Custom,
              [ID]: New_Button_Design,
            },
          },
        },
      };
    });
    return ID;
  }, []);

  const Rename_Custom_Design = useCallback(
    (ID: UI_Custom_Design_ID, Name: string) => {
      const Clean_Name = Name.trim();
      if (!Clean_Name) return;

      Set_Storage((Previous) => {
        const Container_Design = Previous.Element.Container.Custom[ID];
        const Button_Design = Previous.Element.Button.Custom[ID];
        const Dropdown_Design = Previous.Element.Dropdown.Custom[ID];
        if (!Container_Design && !Button_Design && !Dropdown_Design) return Previous;

        return {
          ...Previous,
          Catalog: {
            ...Previous.Catalog,
            Designs: { ...Previous.Catalog.Designs, [ID]: { Name: Clean_Name } },
          },
          Element: {
            ...Previous.Element,
            Container: {
              ...Previous.Element.Container,
              Custom: Container_Design
                ? {
                    ...Previous.Element.Container.Custom,
                    [ID]: { ...Container_Design, Name: Clean_Name },
                  }
                : Previous.Element.Container.Custom,
            },
            Button: {
              ...Previous.Element.Button,
              Custom: Button_Design
                ? {
                    ...Previous.Element.Button.Custom,
                    [ID]: { ...Button_Design, Name: Clean_Name },
                  }
                : Previous.Element.Button.Custom,
            },
            Dropdown: {
              ...Previous.Element.Dropdown,
              Custom: Dropdown_Design
                ? {
                    ...Previous.Element.Dropdown.Custom,
                    [ID]: { ...Dropdown_Design, Name: Clean_Name },
                  }
                : Previous.Element.Dropdown.Custom,
            },
          },
        };
      });
    },
    []
  );

  const Delete_Custom_Design = useCallback((ID: UI_Custom_Design_ID) => {
    Set_Storage((Previous) => {
      const Remaining_Container_Designs = { ...Previous.Element.Container.Custom };
      const Remaining_Button_Designs = { ...Previous.Element.Button.Custom };
      const Remaining_Dropdown_Designs = { ...Previous.Element.Dropdown.Custom };
      delete Remaining_Container_Designs[ID];
      delete Remaining_Button_Designs[ID];
      delete Remaining_Dropdown_Designs[ID];

      const Catalog_Designs = { ...Previous.Catalog.Designs };
      delete Catalog_Designs[ID];

      const Was_Active_General_Design = Previous.Design === ID;
      const Button = Previous.Element.Button;
      const Dropdown = Previous.Element.Dropdown;

      return {
        ...Previous,
        Design: Was_Active_General_Design ? "Default" : Previous.Design,
        Catalog: {
          ...Previous.Catalog,
          Designs: Catalog_Designs,
        },
        Element: {
          ...Previous.Element,
          Container: {
            ...Previous.Element.Container,
            Custom: Remaining_Container_Designs,
          },
          Button: {
            ...Button,
            Custom: Remaining_Button_Designs,
            Selection:
              Button.Selection?.Design === ID ? undefined : Button.Selection,
          },
          Dropdown: {
            ...Dropdown,
            Custom: Remaining_Dropdown_Designs,
            Selection:
              Dropdown.Selection?.Design === ID ? undefined : Dropdown.Selection,
          },
        },
      };
    });
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Resets                                                                 */
  /* ---------------------------------------------------------------------- */

  const Reset_To_Defaults = useCallback(() => {
    Reset_Button_To_Defaults();
    Reset_Dropdown_To_Defaults();
    Reset_Container_To_Defaults();
    Reset_Page_Transition();
    Reset_Navigation_Settings();
  }, [
    Reset_Button_To_Defaults,
    Reset_Dropdown_To_Defaults,
    Reset_Container_To_Defaults,
    Reset_Page_Transition,
    Reset_Navigation_Settings,
  ]);

  /* ---------------------------------------------------------------------- */
  /* Context value                                                          */
  /* ---------------------------------------------------------------------- */

  const contextValue = useMemo<UI_Context_Type>(
    () => ({
      Storage,
      navMode,
      pinnedIds,
      startPage,
      Set_Start_Page,
      Set_Nav_Mode,
      Set_Pinned_Ids,
      Reset_Navigation_Settings,

      Design: Storage.Design,
      Theme_Selection: Storage.Theme,
      Resolved_Design,
      Resolved_Renderer,
      Resolved_Theme,
      Set_Design,
      Set_Theme_Selection,
      theme,
      Set_Theme,

      textSize: Storage.General.textSize,
      Set_Text_Size,
      High_Contrast: Storage.General.High_Contrast,
      Set_High_Contrast,
      Reduce_Motion: Storage.General.Reduce_Motion,
      Set_Reduce_Motion,
      Underline_Links: Storage.General.Underline_Links,
      Set_Underline_Links,
      Screen_Reader_Hints: Storage.General.Screen_Reader_Hints,
      Set_Screen_Reader_Hints,
      UI_Text_Scale: Storage.General.UI_Text_Scale,
      Set_UI_Text_Scale,

      Page_Transition_Enabled: Page_Transition.Enabled,
      Set_Page_Transition_Enabled,
      Page_Transition_Type: Page_Transition.Type,
      Set_Page_Transition_Type,
      Page_Transition_Customization,
      Resolved_Page_Transition_Customization: Page_Transition_Customization,
      Update_Page_Transition_Property,
      Reset_Page_Transition,

      Container_Customization,
      Resolved_Container_Customization,
      Update_Container_Single_Property,
      Update_Container_Design_Property,
      Update_Container_System_Override,
      Set_Container_Full_Configuration,
      Reset_Container_To_Defaults,

      Button_Customization,
      Resolved_Button_Customization,
      Button_Selection,
      Set_Button_Selection,
      Reset_Button_Selection_To_General,
      Create_Button_Custom_Design,
      Delete_Button_Custom_Design,
      Update_Button_Single_Property,
      Update_Button_Design_Property,
      Update_Button_System_Override,
      Reset_Button_System_Overrides,
      Set_Button_Full_Configuration,
      Reset_Button_To_Defaults,

      Toggle_Switch_Customization,
      Toggle_Switch_Selection,
      Set_Toggle_Switch_Selection,
      Update_Toggle_Switch_Property,
      Reset_Toggle_Switch_To_Defaults,

      Slider_Customization,
      Slider_Selection,
      Set_Slider_Selection,
      Update_Slider_Property,
      Reset_Slider_To_Defaults,

      Dropdown_Customization,
      Resolved_Dropdown_Customization,
      Dropdown_Selection,
      Set_Dropdown_Selection,
      Reset_Dropdown_Selection_To_General,
      Create_Dropdown_Custom_Design,
      Delete_Dropdown_Custom_Design,
      Update_Dropdown_Single_Property,
      Update_Dropdown_Design_Property,
      Update_Dropdown_System_Override,
      Reset_Dropdown_System_Overrides,
      Set_Dropdown_Full_Configuration,
      Reset_Dropdown_To_Defaults,

      Accordion_Customization,
      Resolved_Accordion_Customization,
      Accordion_Selection,
      Set_Accordion_Selection,
      Reset_Accordion_Selection_To_General,
      Create_Accordion_Custom_Design,
      Rename_Accordion_Custom_Design,
      Delete_Accordion_Custom_Design,
      Update_Accordion_Design_Property,
      Update_Accordion_Single_Property,
      Set_Accordion_Full_Configuration,
      Reset_Accordion_To_Defaults,

      Segmented_Control_Selection,
      Resolved_Segmented_Control_Customization,
      Set_Segmented_Control_Selection,
      Create_Segmented_Control_Custom_Design,
      Rename_Segmented_Control_Custom_Design,
      Delete_Segmented_Control_Custom_Design,
      Update_Segmented_Control_Design_Property,
      Reset_Segmented_Control_To_Defaults,

      Create_Custom_Design,
      Rename_Custom_Design,
      Delete_Custom_Design,
      Reset_To_Defaults,
    }),
    [
      Storage,
      navMode,
      pinnedIds,
      startPage,
      Set_Start_Page,
      Set_Nav_Mode,
      Set_Pinned_Ids,
      Reset_Navigation_Settings,
      Resolved_Design,
      Resolved_Renderer,
      Resolved_Theme,
      Set_Design,
      Set_Theme_Selection,
      theme,
      Set_Theme,
      Set_Text_Size,
      Set_High_Contrast,
      Set_Reduce_Motion,
      Set_Underline_Links,
      Set_Screen_Reader_Hints,
      Set_UI_Text_Scale,
      Page_Transition,
      Set_Page_Transition_Enabled,
      Set_Page_Transition_Type,
      Page_Transition_Customization,
      Update_Page_Transition_Property,
      Reset_Page_Transition,
      Container_Customization,
      Resolved_Container_Customization,
      Update_Container_Single_Property,
      Update_Container_Design_Property,
      Update_Container_System_Override,
      Set_Container_Full_Configuration,
      Reset_Container_To_Defaults,
      Button_Customization,
      Resolved_Button_Customization,
      Button_Selection,
      Set_Button_Selection,
      Reset_Button_Selection_To_General,
      Create_Button_Custom_Design,
      Delete_Button_Custom_Design,
      Update_Button_Single_Property,
      Update_Button_Design_Property,
      Update_Button_System_Override,
      Reset_Button_System_Overrides,
      Set_Button_Full_Configuration,
      Reset_Button_To_Defaults,
      Toggle_Switch_Customization,
      Toggle_Switch_Selection,
      Set_Toggle_Switch_Selection,
      Update_Toggle_Switch_Property,
      Reset_Toggle_Switch_To_Defaults,
      Slider_Customization,
      Slider_Selection,
      Set_Slider_Selection,
      Update_Slider_Property,
      Reset_Slider_To_Defaults,
      Dropdown_Customization,
      Resolved_Dropdown_Customization,
      Dropdown_Selection,
      Set_Dropdown_Selection,
      Reset_Dropdown_Selection_To_General,
      Create_Dropdown_Custom_Design,
      Delete_Dropdown_Custom_Design,
      Update_Dropdown_Single_Property,
      Update_Dropdown_Design_Property,
      Update_Dropdown_System_Override,
      Reset_Dropdown_System_Overrides,
      Set_Dropdown_Full_Configuration,
      Reset_Dropdown_To_Defaults,
      Accordion_Customization,
      Resolved_Accordion_Customization,
      Accordion_Selection,
      Set_Accordion_Selection,
      Reset_Accordion_Selection_To_General,
      Create_Accordion_Custom_Design,
      Rename_Accordion_Custom_Design,
      Delete_Accordion_Custom_Design,
      Update_Accordion_Design_Property,
      Update_Accordion_Single_Property,
      Set_Accordion_Full_Configuration,
      Reset_Accordion_To_Defaults,
      Segmented_Control_Selection,
      Resolved_Segmented_Control_Customization,
      Set_Segmented_Control_Selection,
      Create_Segmented_Control_Custom_Design,
      Rename_Segmented_Control_Custom_Design,
      Delete_Segmented_Control_Custom_Design,
      Update_Segmented_Control_Design_Property,
      Reset_Segmented_Control_To_Defaults,
      Create_Custom_Design,
      Rename_Custom_Design,
      Delete_Custom_Design,
      Reset_To_Defaults,
    ]
  );

  return (
    <UI_Context.Provider value={contextValue}>
      <Tooltip_Element>
        {children}
        <Toast_Element />
        <GlobalNavOverlay />
      </Tooltip_Element>
    </UI_Context.Provider>
  );
};

/* -------------------------------------------------------------------------- */
/* Combined UI provider                                                       */
/* -------------------------------------------------------------------------- */

export const UI_Provider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <NavigationProvider>
    <Quran_Provider>
      <UI_Provider_Content>{children}</UI_Provider_Content>
    </Quran_Provider>
  </NavigationProvider>
);

/* -------------------------------------------------------------------------- */
/* UI page wrapper                                                            */
/* -------------------------------------------------------------------------- */

interface UI_Properties {
  children: React.ReactNode;
  Hide_Footer?: boolean;
}

export const UI: React.FC<UI_Properties> & {
  Provider: React.FC<{ children: React.ReactNode }>;
} = ({ children, Hide_Footer }) => {
  const { navMode, pinnedIds, startPage } = Use_UI();
  const Location = useLocation();
  const Is_Settings_Page =
    Location.pathname === "/Settings" || Location.pathname.startsWith("/Settings/");
  const Show_Navigation_Bar = navMode === "bar" && !Is_Settings_Page;

  return (
    <Layout Hide_Footer={Hide_Footer}>
      {children}
      {Show_Navigation_Bar && (
        <Navigation_Bar pinnedIds={pinnedIds} startPage={startPage} />
      )}
    </Layout>
  );
};

UI.Provider = UI_Provider;

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export const Use_UI = (): UI_Context_Type & Quran_Context_Type => {
  const Context = useContext(UI_Context);
  const Quran = Use_Quran();

  if (!Context) {
    throw new Error(
      "Use_UI must be used inside UI_Provider (place <UI_Provider> in App.tsx above the Routes)."
    );
  }

  return { ...Context, ...Quran };
};

export default UI;
