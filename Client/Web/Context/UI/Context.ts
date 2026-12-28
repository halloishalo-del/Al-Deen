import type {
  Button_Configuration_Map, Theme_Mode, Button_Variant, Button_State, Spacing_Configuration,
} from "@Web/Component/UI/Button/Types";
import type { Container_Configuration, Container_Configuration_Map } from "@Web/Component/UI/Container/Types";
import type { Accordion_Configuration, Accordion_Configuration_Map, Accordion_Size } from "@Web/Component/UI/Accordion/Types";
import type { Segmented_Control_Configuration_Map } from "@Web/Component/UI/Segmented_Control/Types";
import type { Page_Transition_Type, Page_Transition_Type_Configuration_Map, Page_Transition_Configuration_Map } from "@Web/Component/UI/Page_Transition/Types";
import type {
  UI_Container_System_Overrides, UI_Button_System_Overrides,
  UI_Custom_Design_ID, UI_Design_Selection, UI_Theme_Selection,
  UI_General_Settings, UI_Storage, UI_Nav_Mode, UI_Navigation_ID,
  UI_Start_Page, UI_Toggle_Switch_Theme_Configuration,
  UI_Slider_Theme_Configuration,
} from "./Storage";

export type Theme_Preference = "light" | "dark" | "auto";
export type Text_Size = UI_General_Settings["textSize"];

/** Per-element Design override only. The active color Tooltimode is always global. */
export type UI_Element_Design_Selection = { Design: UI_Design_Selection };

/**
 * Renderer choice for this Web project only.
 * System = unstyled/browser-native HTML controls; Default/Custom = our React UI.
 * Native iOS and Android renderers will be implemented in their own projects.
 */
export type UI_Web_Renderer = "Browser_Native" | "Custom_React";

export const UI_Text_Scale_Min = 0.85;
export const UI_Text_Scale_Max = 1.5;

export interface UI_Context_Type {
  /** Full central storage object, including migrated Button and Accordion. */
  Storage: UI_Storage;

  // Primary navigation preferences.
  navMode: UI_Nav_Mode;
  pinnedIds: UI_Navigation_ID[];
  startPage: UI_Start_Page;
  Set_Start_Page: (Value: UI_Start_Page) => void;
  Set_Nav_Mode: (Value: UI_Nav_Mode) => void;
  Set_Pinned_Ids: (Value: UI_Navigation_ID[]) => void;
  Reset_Navigation_Settings: () => void;

  /** New global Design + Theme choices. */
  Design: UI_Design_Selection;
  Theme_Selection: UI_Theme_Selection;
  /** Selected design remains a preference; Web-specific rendering is separate. */
  Resolved_Design: UI_Design_Selection;
  Resolved_Renderer: UI_Web_Renderer;
  Resolved_Theme: Theme_Mode;
  Set_Design: (Value: UI_Design_Selection) => void;
  Set_Theme_Selection: (Value: UI_Theme_Selection) => void;

  /** Legacy aliases kept for existing settings screens/components. */
  theme: Theme_Preference;
  Set_Theme: (New_Theme: Theme_Preference) => void;

  // General
  textSize: Text_Size;
  Set_Text_Size: (Value: Text_Size) => void;
  High_Contrast: boolean;
  Set_High_Contrast: (Value: boolean) => void;

  // Accessibility
  Reduce_Motion: boolean;
  Set_Reduce_Motion: (Value: boolean) => void;
  Underline_Links: boolean;
  Set_Underline_Links: (Value: boolean) => void;
  Screen_Reader_Hints: boolean;
  Set_Screen_Reader_Hints: (Value: boolean) => void;
  UI_Text_Scale: number;
  Set_UI_Text_Scale: (Value: number) => void;

  // Page Transition
  Page_Transition_Enabled: boolean;
  Set_Page_Transition_Enabled: (Value: boolean) => void;
  Page_Transition_Type: Page_Transition_Type;
  Set_Page_Transition_Type: (Value: Page_Transition_Type) => void;
  Page_Transition_Customization: Page_Transition_Configuration_Map;
  Resolved_Page_Transition_Customization: Page_Transition_Configuration_Map;
  Update_Page_Transition_Property: <
    T extends Page_Transition_Type,
    K extends keyof Page_Transition_Type_Configuration_Map[T]
  >(
    Theme: Theme_Mode,
    Type: T,
    Key: K,
    Value: Page_Transition_Type_Configuration_Map[T][K]
  ) => void;
  Reset_Page_Transition: () => void;

  // Container configuration.
  Container_Customization: Container_Configuration_Map;
  /** Resolved configuration using the selected Design and global Theme. */
  Resolved_Container_Customization: Container_Configuration_Map;
  Update_Container_Single_Property: <
    K extends keyof Container_Configuration
  >(
    Theme: Theme_Mode,
    Key: K,
    Value: Container_Configuration[K]
  ) => void;
  Update_Container_Design_Property: <
    K extends keyof Container_Configuration
  >(
    Design_ID: "Default" | UI_Custom_Design_ID,
    Theme: Theme_Mode,
    Key: K,
    Value: Container_Configuration[K]
  ) => void;
  Update_Container_System_Override: (
    Key: keyof UI_Container_System_Overrides,
    Value: Container_Configuration["Padding"] | Container_Configuration["Margin"]
  ) => void;
  Set_Container_Full_Configuration: (
    New_Config: Container_Configuration_Map
  ) => void;
  Reset_Container_To_Defaults: () => void;

  // Button supports an optional element-level Design override; Theme is global.
  Button_Customization: Button_Configuration_Map;
  Resolved_Button_Customization: Button_Configuration_Map;
  Button_Selection: UI_Element_Design_Selection;
  Set_Button_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Reset_Button_Selection_To_General: () => void;
  Create_Button_Custom_Design: (Name: string) => void;
  Delete_Button_Custom_Design: (ID: UI_Custom_Design_ID) => void;
  Update_Button_Single_Property: <
    S extends Button_State,
    K extends keyof Button_Configuration_Map[Theme_Mode][Button_Variant][S]
  >(
    Theme: Theme_Mode,
    Variant: Button_Variant,
    State: S,
    Key: K,
    Value: Button_Configuration_Map[Theme_Mode][Button_Variant][S][K]
  ) => void;
  Update_Button_Design_Property: <
    S extends Button_State,
    K extends keyof Button_Configuration_Map[Theme_Mode][Button_Variant][S]
  >(
    Design_ID: "Default" | UI_Custom_Design_ID,
    Theme: Theme_Mode,
    Variant: Button_Variant,
    State: S,
    Key: K,
    Value: Button_Configuration_Map[Theme_Mode][Button_Variant][S][K]
  ) => void;
  Update_Button_System_Override: (
    Key: keyof UI_Button_System_Overrides,
    Value: Spacing_Configuration
  ) => void;
  Reset_Button_System_Overrides: () => void;
  Set_Button_Full_Configuration: (New_Config: Button_Configuration_Map) => void;
  Reset_Button_To_Defaults: () => void;

  // Toggle Switch appearance customization uses the global Theme.
  Toggle_Switch_Customization: UI_Toggle_Switch_Theme_Configuration;
  Toggle_Switch_Selection: UI_Element_Design_Selection;
  Set_Toggle_Switch_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Update_Toggle_Switch_Property: <K extends keyof UI_Toggle_Switch_Theme_Configuration>(Key: K, Value: UI_Toggle_Switch_Theme_Configuration[K]) => void;
  Reset_Toggle_Switch_To_Defaults: () => void;
  Slider_Customization: UI_Slider_Theme_Configuration;
  Slider_Selection: UI_Element_Design_Selection;
  Set_Slider_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Update_Slider_Property: <K extends keyof UI_Slider_Theme_Configuration>(Key: K, Value: UI_Slider_Theme_Configuration[K]) => void;
  Reset_Slider_To_Defaults: () => void;

  // Dropdown supports an optional Design override; Theme is global.
  Dropdown_Customization: Record<Theme_Mode, import("./Types").UI_Dropdown_Theme_Configuration>;
  Resolved_Dropdown_Customization: Record<Theme_Mode, import("./Types").UI_Dropdown_Theme_Configuration>;
  Dropdown_Selection: UI_Element_Design_Selection;
  Set_Dropdown_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Reset_Dropdown_Selection_To_General: () => void;
  Create_Dropdown_Custom_Design: (Name: string) => void;
  Delete_Dropdown_Custom_Design: (ID: UI_Custom_Design_ID) => void;
  Update_Dropdown_Single_Property: <K extends keyof import("./Types").UI_Dropdown_Theme_Configuration>(Theme: Theme_Mode, Key: K, Value: import("./Types").UI_Dropdown_Theme_Configuration[K]) => void;
  Update_Dropdown_Design_Property: <K extends keyof import("./Types").UI_Dropdown_Theme_Configuration>(Design_ID: "Default" | UI_Custom_Design_ID, Theme: Theme_Mode, Key: K, Value: import("./Types").UI_Dropdown_Theme_Configuration[K]) => void;
  Update_Dropdown_System_Override: (Key: keyof UI_Button_System_Overrides, Value: Spacing_Configuration) => void;
  Reset_Dropdown_System_Overrides: () => void;
  Set_Dropdown_Full_Configuration: (New_Config: Record<Theme_Mode, import("./Types").UI_Dropdown_Theme_Configuration>) => void;
  Reset_Dropdown_To_Defaults: () => void;

  Accordion_Customization: Accordion_Configuration_Map;
  Resolved_Accordion_Customization: Accordion_Configuration_Map;
  Accordion_Selection: UI_Element_Design_Selection;
  Set_Accordion_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Reset_Accordion_Selection_To_General: () => void;
  Create_Accordion_Custom_Design: (Name: string) => void;
  Rename_Accordion_Custom_Design: (ID: UI_Custom_Design_ID, Name: string) => void;
  Delete_Accordion_Custom_Design: (ID: UI_Custom_Design_ID) => void;
  Update_Accordion_Design_Property: <K extends keyof Accordion_Configuration>(Design_ID: "Default" | UI_Custom_Design_ID, Theme: Theme_Mode, Size: Accordion_Size, Key: K, Value: Accordion_Configuration[K]) => void;
  Update_Accordion_Single_Property: <K extends keyof Accordion_Configuration>(Theme: Theme_Mode, Size: Accordion_Size, Key: K, Value: Accordion_Configuration[K]) => void;
  Set_Accordion_Full_Configuration: (New_Config: Accordion_Configuration_Map) => void;
  Reset_Accordion_To_Defaults: () => void;

  Segmented_Control_Selection: UI_Element_Design_Selection;
  Resolved_Segmented_Control_Customization: Segmented_Control_Configuration_Map;
  Set_Segmented_Control_Selection: (Change: Partial<UI_Element_Design_Selection>) => void;
  Create_Segmented_Control_Custom_Design: (Name: string) => void;
  Rename_Segmented_Control_Custom_Design: (ID: UI_Custom_Design_ID, Name: string) => void;
  Delete_Segmented_Control_Custom_Design: (ID: UI_Custom_Design_ID) => void;
  Update_Segmented_Control_Design_Property: <S extends keyof Segmented_Control_Configuration_Map[Theme_Mode], K extends keyof Segmented_Control_Configuration_Map[Theme_Mode][S]>(Design_ID: "Default" | UI_Custom_Design_ID, Theme: Theme_Mode, State: S, Key: K, Value: Segmented_Control_Configuration_Map[Theme_Mode][S][K]) => void;
  Reset_Segmented_Control_To_Defaults: () => void;

  // Custom Design catalog operations.
  Create_Custom_Design: (Name: string) => UI_Custom_Design_ID;
  Rename_Custom_Design: (ID: UI_Custom_Design_ID, Name: string) => void;
  Delete_Custom_Design: (ID: UI_Custom_Design_ID) => void;
  Reset_To_Defaults: () => void;
}