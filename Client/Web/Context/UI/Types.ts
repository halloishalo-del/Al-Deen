import type { Container_Configuration, Container_Spacing } from "@Web/Component/UI/Container/Types";
import type { Button_Configuration_Map, Spacing_Configuration } from "@Web/Component/UI/Button/Types";
import type { Accordion_Theme_Configuration } from "@Web/Component/UI/Accordion/Types";
import type { Segmented_Control_Configuration_Map } from "@Web/Component/UI/Segmented_Control/Types";
import type {
  Page_Transition_Type,
  Page_Transition_Configuration_Map,
} from "@Web/Component/UI/Page_Transition/Types";
import type { Toggle_Switch_Appearance } from "@Web/Component/UI/Toggle_Switch/Types";
import type { Slider_Appearance } from "@Web/Component/UI/Slider/Types";
import type { Navigation_Item_ID } from "@Web/Component/UI/Page/Navigation";

declare const UI_Custom_Design_ID_Brand: unique symbol;

export type UI_Custom_Design_ID = string & {
  readonly [UI_Custom_Design_ID_Brand]: true;
};

export type UI_Design_Selection =
  | "System"
  | "Default"
  | UI_Custom_Design_ID;

export type UI_Theme_Selection = "Automatic" | "Light" | "Dark";
export type UI_Color_Mode = "Light" | "Dark";

export type UI_Navigation_ID = Navigation_Item_ID;
export type UI_Nav_Mode = "buttons" | "bar";
export type UI_Start_Page = "home" | UI_Navigation_ID;

export interface UI_Navigation_Settings {
  navMode: UI_Nav_Mode;
  pinnedIds: UI_Navigation_ID[];
  startPage: UI_Start_Page;
}

export type UI_Text_Size = "sm" | "md" | "lg";

export interface UI_General_Settings {
  textSize: UI_Text_Size;
  High_Contrast: boolean;
  Reduce_Motion: boolean;
  Underline_Links: boolean;
  Screen_Reader_Hints: boolean;
  UI_Text_Scale: number;
}

export interface UI_Page_Transition_State {
  Enabled: boolean;
  Type: Page_Transition_Type;
  Configuration: Page_Transition_Configuration_Map;
}

export interface UI_Design_Configuration<TConfiguration> {
  Light: TConfiguration;
  Dark: TConfiguration;
}

export interface UI_Custom_Design<TConfiguration>
  extends UI_Design_Configuration<TConfiguration> {
  Name: string;
}

export interface UI_Element_Design_Selection {
  Design: UI_Design_Selection;
}

export interface UI_Container_System_Overrides {
  Padding?: Container_Spacing;
  Margin?: Container_Spacing;
}

export interface UI_Container_Element_Storage {
  System: {
    Overrides: UI_Container_System_Overrides;
  };
  Default: UI_Design_Configuration<Container_Configuration>;
  Custom: Record<string, UI_Custom_Design<Container_Configuration>>;
}

export type UI_Button_Theme_Configuration =
  Button_Configuration_Map["Light"];

export interface UI_Button_System_Overrides {
  Padding?: Spacing_Configuration;
  Margin?: Spacing_Configuration;
}

export interface UI_Button_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  System: {
    Overrides: UI_Button_System_Overrides;
  };
  Default: UI_Design_Configuration<UI_Button_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<UI_Button_Theme_Configuration>>;
}

export type UI_Dropdown_Theme_Configuration =
  import("@Web/Component/UI/Dropdown/Types").Dropdown_Configuration;

export interface UI_Dropdown_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  System: {
    Overrides: UI_Button_System_Overrides;
  };
  Default: UI_Design_Configuration<UI_Dropdown_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<UI_Dropdown_Theme_Configuration>>;
}

export type UI_Toggle_Switch_Theme_Configuration =
  Toggle_Switch_Appearance;

export interface UI_Toggle_Switch_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  Default: UI_Design_Configuration<UI_Toggle_Switch_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<UI_Toggle_Switch_Theme_Configuration>>;
}

export type UI_Slider_Theme_Configuration = Slider_Appearance;

export interface UI_Slider_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  Default: UI_Design_Configuration<UI_Slider_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<UI_Slider_Theme_Configuration>>;
}

export interface UI_Accordion_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  Default: UI_Design_Configuration<Accordion_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<Accordion_Theme_Configuration>>;
}

export type UI_Segmented_Control_Theme_Configuration =
  Segmented_Control_Configuration_Map["Light"];

export interface UI_Segmented_Control_Element_Storage {
  Selection?: UI_Element_Design_Selection;
  Default: UI_Design_Configuration<UI_Segmented_Control_Theme_Configuration>;
  Custom: Record<string, UI_Custom_Design<UI_Segmented_Control_Theme_Configuration>>;
}

export interface UI_Storage {
  /**
   * Normalized in-memory shape used by the settings hooks.
   * LocalStorage is persisted through UI_Persisted_Storage below.
   */
  Version: number;

  Design: UI_Design_Selection;
  Theme: UI_Theme_Selection;

  Catalog: {
    Designs: Record<string, { Name: string }>;
  };

  General: UI_General_Settings;
  Navigation: UI_Navigation_Settings;
  Page_Transition: UI_Page_Transition_State;

  Element: {
    Container: UI_Container_Element_Storage;
    Button: UI_Button_Element_Storage;
    Dropdown: UI_Dropdown_Element_Storage;
    Toggle_Switch: UI_Toggle_Switch_Element_Storage;
    Slider: UI_Slider_Element_Storage;
    Accordion: UI_Accordion_Element_Storage;
    Segmented_Control: UI_Segmented_Control_Element_Storage;
    [Element_Name: string]: unknown;
  };
}

/** Theme-specific branch stored in localStorage. */
export interface UI_Persisted_Theme_Mode {
  Element: Record<string, unknown>;
  General: UI_General_Settings;
  Page: {
    Navigation: UI_Navigation_Settings;
    Page_Transition: Omit<UI_Page_Transition_State, "Configuration"> & {
      Configuration: Page_Transition_Configuration_Map[UI_Color_Mode];
    };
    Quran?: Record<string, unknown>;
  };
}

/**
 * Public LocalStorage contract. The two theme branches contain their own
 * element/page appearance data; shared preferences are mirrored in both.
 */
export interface UI_Persisted_Storage {
  Version: number;
  Design: {
    Preference: UI_Design_Selection;
    Custom: Record<string, { Name: string }>;
  };
  Theme: {
    Preference: UI_Theme_Selection;
    Light: UI_Persisted_Theme_Mode;
    Dark: UI_Persisted_Theme_Mode;
  };
}