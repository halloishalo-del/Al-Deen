import type { Container_Configuration, Container_Spacing } from "@Web/Component/UI/Container/Types";
import type { Spacing_Configuration } from "@Web/Component/UI/Button/Types";
import { Default_Button_Configuration } from "@Web/Component/UI/Button/Preset/Default";
import { Default_Toggle_Switch_Configuration } from "@Web/Component/UI/Toggle_Switch/Preset/Default";
import { Default_Slider_Configuration } from "@Web/Component/UI/Slider/Preset/Default";
import { Default_Dropdown_Configuration } from "@Web/Component/UI/Dropdown/Preset/Default";
import { Default_Container_Configuration } from "@Web/Component/UI/Container/Preset/Default";
import type { Accordion_Theme_Configuration } from "@Web/Component/UI/Accordion/Types";
import { Default_Accordion_Configuration } from "@Web/Component/UI/Accordion/Preset/Default";
import { Default_Segmented_Control_Configuration } from "@Web/Component/UI/Segmented_Control/Preset/Default";
import {
  Page_Transition_Type_List,
  type Page_Transition_Type,
  type Page_Transition_Type_Configuration_Map,
  type Page_Transition_Configuration_Map,
} from "@Web/Component/UI/Page_Transition/Types";
import {
  Default_Page_Transition_Configuration,
  Default_Page_Transition_Type,
} from "@Web/Component/UI/Page_Transition/Preset/Default";
import { Navigation_Items as Primary_Navigation_Items } from "@Web/Component/UI/Page/Navigation";

import type {
  UI_Custom_Design_ID,
  UI_Design_Selection,
  UI_Theme_Selection,
  UI_Color_Mode,
  UI_Navigation_ID,
  UI_Nav_Mode,
  UI_Start_Page,
  UI_Navigation_Settings,
  UI_General_Settings,
  UI_Page_Transition_State,
  UI_Design_Configuration,
  UI_Custom_Design,
  UI_Container_System_Overrides,
  UI_Container_Element_Storage,
  UI_Button_Theme_Configuration,
  UI_Button_System_Overrides,
  UI_Element_Design_Selection,
  UI_Button_Element_Storage,
  UI_Dropdown_Element_Storage,
  UI_Dropdown_Theme_Configuration,
  UI_Toggle_Switch_Element_Storage,
  UI_Toggle_Switch_Theme_Configuration,
  UI_Slider_Element_Storage,
  UI_Slider_Theme_Configuration,
  UI_Accordion_Element_Storage,
  UI_Segmented_Control_Theme_Configuration,
  UI_Segmented_Control_Element_Storage,
  UI_Storage,
  UI_Persisted_Storage,
} from "./Types";
export type * from "./Types";

/* -------------------------------------------------------------------------- */
/* Central UI storage                                                         */
/* -------------------------------------------------------------------------- */

export const UI_STORAGE_KEY = "UI";
export const UI_STORAGE_VERSION = 15;

export const UI_NAVIGATION_IDS = Primary_Navigation_Items.map((Item) => Item.id);
export const DEFAULT_UI_NAVIGATION: UI_Navigation_Settings = {
  navMode: "buttons",
  pinnedIds: ["quran", "hadith", "ilm"],
  startPage: "home",
};

/** The one global theme preference. Automatic follows the operating system. */
export const Normalize_UI_Theme_For_Design = (
  _Design: UI_Design_Selection,
  Theme: UI_Theme_Selection
): UI_Theme_Selection => Theme;

export const Resolve_UI_Color_Mode = (
  Theme: UI_Theme_Selection,
  System_Color_Mode: UI_Color_Mode,
  _Legacy_Custom_Theme_Base_Mode?: UI_Color_Mode
): UI_Color_Mode =>
  Theme === "Light" || Theme === "Dark" ? Theme : System_Color_Mode;

export const UI_TEXT_SCALE_MIN = 0.85;
export const UI_TEXT_SCALE_MAX = 1.5;

export const DEFAULT_UI_GENERAL_SETTINGS: UI_General_Settings = {
  textSize: "md",
  High_Contrast: false,
  Reduce_Motion: false,
  Underline_Links: false,
  Screen_Reader_Hints: false,
  UI_Text_Scale: 1,
};

export const DEFAULT_UI_PAGE_TRANSITION: UI_Page_Transition_State = {
  Enabled: true,
  Type: Default_Page_Transition_Type,
  Configuration: {
    Light: Default_Page_Transition_Configuration.Light,
    Dark: Default_Page_Transition_Configuration.Dark,
  },
};

type Unknown_Record = Record<string, unknown>;
const Is_Record = (Value: unknown): Value is Unknown_Record =>
  typeof Value === "object" && Value !== null && !Array.isArray(Value);

const Read_Raw_String = (Key: string): string | null => {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(Key); }
  catch (Error) { console.error(`Could not read LocalStorage key "${Key}":`, Error); return null; }
};

const Read_JSON = (Key: string): unknown => {
  const Raw = Read_Raw_String(Key);
  if (!Raw) return null;
  try { return JSON.parse(Raw); }
  catch (Error) { console.error(`Could not parse LocalStorage key "${Key}":`, Error); return null; }
};

const Clamp_Text_Scale = (Value: number): number =>
  Math.max(UI_TEXT_SCALE_MIN, Math.min(UI_TEXT_SCALE_MAX, Math.round(Value * 100) / 100));

const Sanitize_General = (Value: unknown): UI_General_Settings => {
  const Source = Is_Record(Value) ? Value : {};
  return {
    textSize: Source.textSize === "sm" || Source.textSize === "md" || Source.textSize === "lg" ? Source.textSize : DEFAULT_UI_GENERAL_SETTINGS.textSize,
    High_Contrast: typeof Source.High_Contrast === "boolean" ? Source.High_Contrast : false,
    Reduce_Motion: typeof Source.Reduce_Motion === "boolean" ? Source.Reduce_Motion : false,
    Underline_Links: typeof Source.Underline_Links === "boolean" ? Source.Underline_Links : false,
    Screen_Reader_Hints: typeof Source.Screen_Reader_Hints === "boolean" ? Source.Screen_Reader_Hints : false,
    UI_Text_Scale: typeof Source.UI_Text_Scale === "number" && Number.isFinite(Source.UI_Text_Scale) ? Clamp_Text_Scale(Source.UI_Text_Scale) : 1,
  };
};

export const Sanitize_UI_Navigation_Settings = (Value: unknown): UI_Navigation_Settings => {
  const Source = Is_Record(Value) ? Value : {};
  const Raw_Pinned = Array.isArray(Source.pinnedIds) ? Source.pinnedIds : DEFAULT_UI_NAVIGATION.pinnedIds;
  const navMode: UI_Nav_Mode = Source.navMode === "buttons" || Source.navMode === "bar" ? Source.navMode : "buttons";
  const startPage: UI_Start_Page = Source.startPage === "home" || (typeof Source.startPage === "string" && UI_NAVIGATION_IDS.includes(Source.startPage as UI_Navigation_ID) && Source.startPage !== "more") ? Source.startPage as UI_Start_Page : "home";
  const pinnedIds = Array.from(new Set(Raw_Pinned.filter((ID): ID is UI_Navigation_ID => typeof ID === "string" && UI_NAVIGATION_IDS.includes(ID as UI_Navigation_ID) && ID !== "more")));
  return { navMode, pinnedIds, startPage: navMode === "bar" && startPage === "home" ? "quran" : startPage };
};

const Merge_With_Defaults = <T,>(Base: T, Override: unknown): T => {
  if (Array.isArray(Base)) return (Array.isArray(Override) ? Override : Base) as T;
  if (Is_Record(Base)) {
    const Source = Is_Record(Override) ? Override : {};
    const Result: Unknown_Record = { ...Base };
    for (const Key of Object.keys(Base)) Result[Key] = Merge_With_Defaults((Base as Unknown_Record)[Key], Source[Key]);
    for (const [Key, Item] of Object.entries(Source)) if (!(Key in Result) && Item !== undefined) Result[Key] = Item;
    return Result as T;
  }
  return Override !== undefined && typeof Override === typeof Base ? Override as T : Base;
};

const Sanitize_Spacing = (Value: unknown, Fallback: Container_Spacing): Container_Spacing => {
  const Source = Is_Record(Value) ? Value : {};
  const Result = { ...Fallback };
  for (const Side of ["Top", "Right", "Bottom", "Left"] as const) {
    if (typeof Source[Side] === "number" && Number.isFinite(Source[Side])) Result[Side] = Source[Side] as number;
  }
  return Result;
};

const Sanitize_Container_Configuration = (Value: unknown, Fallback: Container_Configuration): Container_Configuration => {
  const Source = Is_Record(Value) ? Value : {};
  const Result = Merge_With_Defaults(Fallback, Source) as Container_Configuration;
  Result.Padding = Sanitize_Spacing(Source.Padding, Fallback.Padding);
  Result.Margin = Sanitize_Spacing(Source.Margin, Fallback.Margin);
  return Result;
};

const Sanitize_Design_Configuration = <T,>(Value: unknown, Fallback: UI_Design_Configuration<T>, Sanitize: (Value: unknown, Fallback: T) => T): UI_Design_Configuration<T> => {
  const Source = Is_Record(Value) ? Value : {};
  return { Light: Sanitize(Source.Light, Fallback.Light), Dark: Sanitize(Source.Dark, Fallback.Dark) };
};

const Sanitize_Custom_Designs = <T,>(Value: unknown, Fallback: UI_Design_Configuration<T>, Sanitize: (Value: unknown, Fallback: T) => T): Record<string, UI_Custom_Design<T>> => {
  const Source = Is_Record(Value) ? Value : {};
  const Result: Record<string, UI_Custom_Design<T>> = {};
  for (const [ID, Raw] of Object.entries(Source)) {
    if (!Is_Record(Raw) || typeof Raw.Name !== "string" || !Raw.Name.trim()) continue;
    Result[ID] = { Name: Raw.Name.trim(), ...Sanitize_Design_Configuration(Raw, Fallback, Sanitize) };
  }
  return Result;
};

const Sanitize_Container_Storage = (Value: unknown): UI_Container_Element_Storage => {
  const Defaults = Create_Default_Container_Storage();
  const Source = Is_Record(Value) ? Value : {};
  const System = Is_Record(Source.System) ? Source.System : {};
  const Raw_Overrides = Is_Record(System.Overrides) ? System.Overrides : {};
  const Overrides: UI_Container_System_Overrides = {};
  if (Raw_Overrides.Padding !== undefined) Overrides.Padding = Sanitize_Spacing(Raw_Overrides.Padding, Default_Container_Configuration.Light.Padding);
  if (Raw_Overrides.Margin !== undefined) Overrides.Margin = Sanitize_Spacing(Raw_Overrides.Margin, Default_Container_Configuration.Light.Margin);
  return {
    System: { Overrides },
    Default: Sanitize_Design_Configuration(Source.Default, Defaults.Default, Sanitize_Container_Configuration),
    Custom: Sanitize_Custom_Designs(Source.Custom, Defaults.Default, Sanitize_Container_Configuration),
  };
};

const Copy_JSON = <T,>(Value: T): T => JSON.parse(JSON.stringify(Value)) as T;
const Sanitize_Button_Configuration = (Value: unknown, Fallback: UI_Button_Theme_Configuration): UI_Button_Theme_Configuration => Merge_With_Defaults(Fallback, Value);
// Oude opslag was per Variant en State; alleen Primary/Default blijft over.
const Flatten_Dropdown = (Value: unknown): Unknown_Record => {
  if (!Is_Record(Value)) return {};
  if (Is_Record(Value.Primary) && Is_Record(Value.Primary.Default)) return Value.Primary.Default;
  return Value;
};
const Sanitize_Dropdown_Configuration = (Value: unknown, Fallback: UI_Dropdown_Theme_Configuration): UI_Dropdown_Theme_Configuration =>
  Merge_With_Defaults(Fallback, Flatten_Dropdown(Value));

const Base_Dropdown_Configuration = (Is_Dark: boolean): UI_Dropdown_Theme_Configuration => ({
  Panel_Theme: "Same",
  BG_Color: Is_Dark ? "#09090b" : "#ffffff",
  Text_Color: Is_Dark ? "#fafafa" : "#09090b",
  Border_Radius: 28,
  Has_Border: false,
  Border_Color: Is_Dark ? "#27272a" : "#e4e4e7",
  Has_Shadow: true,
  Shadow: "0 4px 12px rgba(0,0,0,0.15)",
  Glass_Inner_Shadow: "",
  Glass_Backdrop_Filter: "",
  Transparency: 0,
  Padding: { Top: 12, Right: 12, Bottom: 12, Left: 12 },
  Duration: 450,
  Easing: "cubic-bezier(0.65, 0, 0.35, 1)",
});
const Sanitize_Toggle_Configuration = (Value: unknown, Fallback: UI_Toggle_Switch_Theme_Configuration): UI_Toggle_Switch_Theme_Configuration => Merge_With_Defaults(Fallback, Value);
const Sanitize_Slider_Configuration = (Value: unknown, Fallback: UI_Slider_Theme_Configuration): UI_Slider_Theme_Configuration => Merge_With_Defaults(Fallback, Value);
const Sanitize_Accordion_Configuration = (Value: unknown, Fallback: Accordion_Theme_Configuration): Accordion_Theme_Configuration => Merge_With_Defaults(Fallback, Value);
const Sanitize_Segmented_Configuration = (Value: unknown, Fallback: UI_Segmented_Control_Theme_Configuration): UI_Segmented_Control_Theme_Configuration => Merge_With_Defaults(Fallback, Value);

const Sanitize_Element_Selection = (Value: unknown, Custom: Record<string, unknown>): UI_Element_Design_Selection | undefined => {
  if (!Is_Record(Value) || typeof Value.Design !== "string") return undefined;
  const Requested = Value.Design;
  const Design: UI_Design_Selection = Requested === "System" || Requested === "Default" || Custom[Requested] ? Requested as UI_Design_Selection : "Default";
  // Legacy Selection.Theme is intentionally ignored. Theme is global only.
  return { Design };
};

const Sanitize_Element_Storage = <T, S extends { Selection?: UI_Element_Design_Selection; Default: UI_Design_Configuration<T>; Custom: Record<string, UI_Custom_Design<T>> }>(
  Value: unknown,
  Defaults: S,
  Sanitize: (Value: unknown, Fallback: T) => T,
  With_System?: (Source: Unknown_Record) => Partial<S>
): S => {
  const Source = Is_Record(Value) ? Value : {};
  const Default = Sanitize_Design_Configuration(Source.Default, Defaults.Default, Sanitize);
  const Custom = Sanitize_Custom_Designs(Source.Custom, Defaults.Default, Sanitize);
  const Selection = Sanitize_Element_Selection(Source.Selection, Custom);
  return { ...Defaults, ...(With_System ? With_System(Source) : {}), ...(Selection ? { Selection } : {}), Default, Custom };
};

const Sanitize_Button_Spacing = (Value: unknown): Spacing_Configuration => {
  const Fallback = Default_Button_Configuration.Light.Primary.Default.Padding;
  const Source = Is_Record(Value) ? Value : {};
  return {
    Top: typeof Source.Top === "number" && Number.isFinite(Source.Top) ? Source.Top : Fallback.Top,
    Right: typeof Source.Right === "number" && Number.isFinite(Source.Right) ? Source.Right : Fallback.Right,
    Bottom: typeof Source.Bottom === "number" && Number.isFinite(Source.Bottom) ? Source.Bottom : Fallback.Bottom,
    Left: typeof Source.Left === "number" && Number.isFinite(Source.Left) ? Source.Left : Fallback.Left,
  };
};

const Sanitize_Button_Storage = (Value: unknown): UI_Button_Element_Storage => {
  const Defaults = Create_Default_Button_Storage();
  const Source = Is_Record(Value) ? Value : {};
  const System = Is_Record(Source.System) ? Source.System : {};
  const Raw = Is_Record(System.Overrides) ? System.Overrides : {};
  const Overrides: UI_Button_System_Overrides = {};
  if (Raw.Padding !== undefined) Overrides.Padding = Sanitize_Button_Spacing(Raw.Padding);
  if (Raw.Margin !== undefined) Overrides.Margin = Sanitize_Button_Spacing(Raw.Margin);
  return Sanitize_Element_Storage(Source, Defaults, Sanitize_Button_Configuration, () => ({ System: { Overrides } }));
};

const Sanitize_Dropdown_Storage = (Value: unknown): UI_Dropdown_Element_Storage => {
  const Defaults = Create_Default_Dropdown_Storage();
  const Source = Is_Record(Value) ? Value : {};
  const System = Is_Record(Source.System) ? Source.System : {};
  const Raw = Is_Record(System.Overrides) ? System.Overrides : {};
  const Overrides: UI_Button_System_Overrides = {};
  if (Raw.Padding !== undefined) Overrides.Padding = Sanitize_Button_Spacing(Raw.Padding);
  if (Raw.Margin !== undefined) Overrides.Margin = Sanitize_Button_Spacing(Raw.Margin);
  return Sanitize_Element_Storage(Source, Defaults, Sanitize_Dropdown_Configuration, () => ({ System: { Overrides } }));
};

const Sanitize_Toggle_Switch_Storage = (Value: unknown): UI_Toggle_Switch_Element_Storage =>
  Sanitize_Element_Storage(Value, Create_Default_Toggle_Switch_Storage(), Sanitize_Toggle_Configuration);
const Sanitize_Slider_Storage = (Value: unknown): UI_Slider_Element_Storage =>
  Sanitize_Element_Storage(Value, Create_Default_Slider_Storage(), Sanitize_Slider_Configuration);
const Sanitize_Accordion_Storage = (Value: unknown): UI_Accordion_Element_Storage =>
  Sanitize_Element_Storage(Value, Create_Default_Accordion_Storage(), Sanitize_Accordion_Configuration);
const Sanitize_Segmented_Control_Storage = (Value: unknown): UI_Segmented_Control_Element_Storage =>
  Sanitize_Element_Storage(Value, Create_Default_Segmented_Control_Storage(), Sanitize_Segmented_Configuration);

const Sanitize_Page_Transition_Mode = (Value: unknown, Fallback: Page_Transition_Type_Configuration_Map): Page_Transition_Type_Configuration_Map => Merge_With_Defaults(Fallback, Value);
const Sanitize_Page_Transition = (Value: unknown): UI_Page_Transition_State => {
  const Source = Is_Record(Value) ? Value : {};
  const Defaults = Create_Default_Page_Transition_Storage();
  const Legacy_Default = Is_Record(Source.Default) ? Source.Default : {};
  const Legacy_Config = Is_Record(Source.Configuration) ? Source.Configuration : {};
  const Light = Source.Configuration && Is_Record(Legacy_Config.Light) ? Legacy_Config.Light : Is_Record(Legacy_Default.Light) ? Legacy_Default.Light : undefined;
  const Dark = Source.Configuration && Is_Record(Legacy_Config.Dark) ? Legacy_Config.Dark : Is_Record(Legacy_Default.Dark) ? Legacy_Default.Dark : undefined;
  const Type = Page_Transition_Type_List.includes(Source.Type as Page_Transition_Type) ? Source.Type as Page_Transition_Type : Default_Page_Transition_Type;
  return {
    Enabled: typeof Source.Enabled === "boolean" ? Source.Enabled : true,
    Type,
    Configuration: {
      Light: Sanitize_Page_Transition_Mode(Light, Defaults.Configuration.Light),
      Dark: Sanitize_Page_Transition_Mode(Dark, Defaults.Configuration.Dark),
    },
  };
};

const Sanitize_Catalog = (Value: unknown): UI_Storage["Catalog"] => {
  const Source = Is_Record(Value) && Is_Record(Value.Designs) ? Value.Designs : {};
  const Designs: UI_Storage["Catalog"]["Designs"] = {};
  for (const [ID, Raw] of Object.entries(Source)) {
    if (!Is_Record(Raw) || typeof Raw.Name !== "string" || !Raw.Name.trim()) continue;
    Designs[ID] = { Name: Raw.Name.trim() };
  }
  return { Designs };
};

const Complete_Catalog_From_Elements = (Catalog: UI_Storage["Catalog"], ...Elements: Array<{ Custom: Record<string, { Name: string }> }>): UI_Storage["Catalog"] => {
  const Designs = { ...Catalog.Designs };
  for (const Element of Elements) {
    for (const [ID, Design] of Object.entries(Element.Custom)) {
      if (!Designs[ID]) Designs[ID] = { Name: Design.Name };
    }
  }
  return { Designs };
};

/* -------------------------------------------------------------------------- */
/* Persisted LocalStorage shape                                               */
/* -------------------------------------------------------------------------- */

const Is_Persisted_Storage = (Value: unknown): boolean => {
  if (!Is_Record(Value) || !Is_Record(Value.Theme)) return false;
  return Is_Record(Value.Theme.Light) && Is_Record(Value.Theme.Dark);
};

const Get_Record = (Value: unknown): Unknown_Record => Is_Record(Value) ? Value : {};

/** Convert an in-memory two-mode Element record into one Theme branch. */
const Project_Element_Mode = (Value: unknown, Mode: UI_Color_Mode): Record<string, unknown> => {
  const Source = Get_Record(Value);
  const Result: Record<string, unknown> = {};

  for (const [Element_Name, Raw_Element] of Object.entries(Source)) {
    if (!Is_Record(Raw_Element)) {
      Result[Element_Name] = Raw_Element;
      continue;
    }

    const Raw_Default = Get_Record(Raw_Element.Default);
    const Has_Mode_Default = Is_Record(Raw_Element.Default) &&
      (Object.prototype.hasOwnProperty.call(Raw_Default, "Light") || Object.prototype.hasOwnProperty.call(Raw_Default, "Dark"));

    if (!Has_Mode_Default) {
      Result[Element_Name] = { ...Raw_Element };
      continue;
    }

    const Projected: Unknown_Record = { ...Raw_Element };
    Projected.Default = Raw_Default[Mode];

    const Raw_Custom = Get_Record(Raw_Element.Custom);
    const Custom: Record<string, unknown> = {};
    for (const [ID, Raw_Design] of Object.entries(Raw_Custom)) {
      if (!Is_Record(Raw_Design)) continue;
      const { Light: _Light, Dark: _Dark, ...Metadata } = Raw_Design;
      const Configuration = Is_Record(Raw_Design[Mode]) ? Raw_Design[Mode] : {};
      Custom[ID] = { ...Metadata, ...Configuration };
    }
    Projected.Custom = Custom;
    Result[Element_Name] = Projected;
  }

  return Result;
};

/** Recombine the Light and Dark Element branches for the settings hooks. */
const Combine_Element_Modes = (Light_Value: unknown, Dark_Value: unknown): Record<string, unknown> => {
  const Light = Get_Record(Light_Value);
  const Dark = Get_Record(Dark_Value);
  const Result: Record<string, unknown> = {};

  for (const Element_Name of new Set([...Object.keys(Light), ...Object.keys(Dark)])) {
    const Light_Element = Get_Record(Light[Element_Name]);
    const Dark_Element = Get_Record(Dark[Element_Name]);
    const Has_Projected_Default = Object.prototype.hasOwnProperty.call(Light_Element, "Default") ||
      Object.prototype.hasOwnProperty.call(Dark_Element, "Default");

    if (!Has_Projected_Default) {
      Result[Element_Name] = { ...Dark_Element, ...Light_Element };
      continue;
    }

    const Light_Custom = Get_Record(Light_Element.Custom);
    const Dark_Custom = Get_Record(Dark_Element.Custom);
    const Custom: Record<string, unknown> = {};

    for (const ID of new Set([...Object.keys(Light_Custom), ...Object.keys(Dark_Custom)])) {
      const Light_Design = Get_Record(Light_Custom[ID]);
      const Dark_Design = Get_Record(Dark_Custom[ID]);
      const Name = typeof Light_Design.Name === "string" ? Light_Design.Name : Dark_Design.Name;
      const Light_Configuration = { ...Light_Design };
      const Dark_Configuration = { ...Dark_Design };
      delete Light_Configuration.Name;
      delete Dark_Configuration.Name;
      Custom[ID] = { Name, Light: Light_Configuration, Dark: Dark_Configuration };
    }

    const Light_Metadata = { ...Light_Element };
    const Dark_Metadata = { ...Dark_Element };
    delete Light_Metadata.Default;
    delete Light_Metadata.Custom;
    delete Dark_Metadata.Default;
    delete Dark_Metadata.Custom;

    Result[Element_Name] = {
      ...Dark_Metadata,
      ...Light_Metadata,
      Default: {
        Light: Light_Element.Default,
        Dark: Dark_Element.Default,
      },
      Custom,
    };
  }

  return Result;
};

const Get_Page_Transition_Mode = (Value: unknown, Mode: UI_Color_Mode): unknown => {
  const Source = Get_Record(Value);
  const Configuration = Get_Record(Source.Configuration);
  if (Object.prototype.hasOwnProperty.call(Configuration, "Light") || Object.prototype.hasOwnProperty.call(Configuration, "Dark")) {
    return Configuration[Mode];
  }
  return Source.Configuration ?? Source.Default ?? {};
};

/** Normalize the new nested tree to the internal shape used by existing hooks. */
const Normalize_Persisted_Storage = (Value: unknown): unknown => {
  if (!Is_Record(Value)) return Value;

  const Raw_Design = Get_Record(Value.Design);
  const Has_Nested_Design = Object.prototype.hasOwnProperty.call(Raw_Design, "Preference") ||
    Object.prototype.hasOwnProperty.call(Raw_Design, "Custom");

  if (!Is_Persisted_Storage(Value)) {
    const Flat_Value: Unknown_Record = { ...Value };
    if (Is_Record(Value.Theme) && Object.prototype.hasOwnProperty.call(Value.Theme, "Preference")) {
      Flat_Value.Theme = Value.Theme.Preference;
    }
    if (!Has_Nested_Design) return Flat_Value;
    return {
      ...Flat_Value,
      Design: Raw_Design.Preference ?? "Default",
      Catalog: { Designs: Get_Record(Raw_Design.Custom) },
    };
  }

  const Theme = Get_Record(Value.Theme);
  const Light = Get_Record(Theme.Light);
  const Dark = Get_Record(Theme.Dark);
  const Light_Page = Get_Record(Light.Page);
  const Dark_Page = Get_Record(Dark.Page);
  const Light_Transition = Get_Record(Light_Page.Page_Transition);
  const Dark_Transition = Get_Record(Dark_Page.Page_Transition);

  return {
    ...Value,
    Design: Raw_Design.Preference ?? "Default",
    Catalog: { Designs: Get_Record(Raw_Design.Custom) },
    Theme: Theme.Preference ?? "Automatic",
    General: Light.General ?? Dark.General ?? Value.General,
    Navigation: Light_Page.Navigation ?? Dark_Page.Navigation ?? Value.Navigation,
    Page_Transition: {
      Enabled: typeof Light_Transition.Enabled === "boolean" ? Light_Transition.Enabled : Dark_Transition.Enabled,
      Type: Light_Transition.Type ?? Dark_Transition.Type,
      Configuration: {
        Light: Get_Page_Transition_Mode(Light_Transition, "Light"),
        Dark: Get_Page_Transition_Mode(Dark_Transition, "Dark"),
      },
    },
    Element: Combine_Element_Modes(Light.Element, Dark.Element),
  };
};

const Read_Persisted_Quran = (Value: unknown): Record<string, unknown> => {
  const Root = Get_Record(Value);
  const Theme = Get_Record(Root.Theme);
  const Light_Page = Get_Record(Get_Record(Theme.Light).Page);
  const Dark_Page = Get_Record(Get_Record(Theme.Dark).Page);
  const Legacy_Quran = Get_Record(Root.Quran);
  return {
    ...Legacy_Quran,
    ...Get_Record(Dark_Page.Quran),
    ...Get_Record(Light_Page.Quran),
  };
};

const Build_Persisted_Storage = (
  Storage: UI_Storage,
  Existing: unknown
): UI_Persisted_Storage => {
  const Quran = Read_Persisted_Quran(Existing);
  const Page_Transition = Storage.Page_Transition;
  const Build_Mode = (Mode: UI_Color_Mode) => ({
    Element: Project_Element_Mode(Storage.Element, Mode),
    General: { ...Storage.General },
    Page: {
      Navigation: { ...Storage.Navigation, pinnedIds: [...Storage.Navigation.pinnedIds] },
      Page_Transition: {
        Enabled: Page_Transition.Enabled,
        Type: Page_Transition.Type,
        Configuration: Copy_JSON(Page_Transition.Configuration[Mode]),
      },
      Quran: { ...Quran },
    },
  });

  return {
    Version: UI_STORAGE_VERSION,
    Design: {
      Preference: Storage.Design,
      Custom: { ...Storage.Catalog.Designs },
    },
    Theme: {
      Preference: Storage.Theme,
      Light: Build_Mode("Light"),
      Dark: Build_Mode("Dark"),
    },
  } as UI_Persisted_Storage;
};

/* -------------------------------------------------------------------------- */
/* Defaults                                                                   */
/* -------------------------------------------------------------------------- */

const Copy_Container_Configuration = (Configuration: Container_Configuration): Container_Configuration => ({ ...Configuration, Padding: { ...Configuration.Padding }, Margin: { ...Configuration.Margin } });

export const Create_Default_Container_Storage = (): UI_Container_Element_Storage => ({
  System: { Overrides: {} },
  Default: { Light: Copy_Container_Configuration(Default_Container_Configuration.Light), Dark: Copy_Container_Configuration(Default_Container_Configuration.Dark) },
  Custom: {},
});

export const Create_Default_Button_Storage = (): UI_Button_Element_Storage => ({
  System: { Overrides: {} },
  Default: { Light: Copy_JSON(Default_Button_Configuration.Light), Dark: Copy_JSON(Default_Button_Configuration.Dark) },
  Custom: {},
});

export const Create_Default_Dropdown_Storage = (): UI_Dropdown_Element_Storage => ({
  System: { Overrides: {} },
  // Je bestaande preset blijft leidend voor de waarden die hij heeft.
  Default: {
    Light: Copy_JSON(Sanitize_Dropdown_Configuration(Default_Dropdown_Configuration.Light, Base_Dropdown_Configuration(false))),
    Dark: Copy_JSON(Sanitize_Dropdown_Configuration(Default_Dropdown_Configuration.Dark, Base_Dropdown_Configuration(true))),
  },
  Custom: {},
});

export const Create_Default_Toggle_Switch_Storage = (): UI_Toggle_Switch_Element_Storage => ({
  Default: { Light: { ...Default_Toggle_Switch_Configuration.Light }, Dark: { ...Default_Toggle_Switch_Configuration.Dark } },
  Custom: {},
});

export const Create_Default_Slider_Storage = (): UI_Slider_Element_Storage => ({
  Default: { Light: { ...Default_Slider_Configuration.Light }, Dark: { ...Default_Slider_Configuration.Dark } },
  Custom: {},
});

export const Create_Default_Accordion_Storage = (): UI_Accordion_Element_Storage => ({
  Default: { Light: Copy_JSON(Default_Accordion_Configuration.Light), Dark: Copy_JSON(Default_Accordion_Configuration.Dark) },
  Custom: {},
});

export const Create_Default_Segmented_Control_Storage = (): UI_Segmented_Control_Element_Storage => ({
  Default: { Light: Copy_JSON(Default_Segmented_Control_Configuration.Light), Dark: Copy_JSON(Default_Segmented_Control_Configuration.Dark) },
  Custom: {},
});

const Copy_Page_Transition_Configuration = (Configuration: Page_Transition_Configuration_Map): Page_Transition_Configuration_Map => Copy_JSON(Configuration);
export const Create_Default_Page_Transition_Storage = (): UI_Page_Transition_State => ({
  Enabled: true,
  Type: Default_Page_Transition_Type,
  Configuration: Copy_Page_Transition_Configuration({ Light: Default_Page_Transition_Configuration.Light, Dark: Default_Page_Transition_Configuration.Dark }),
});

export const Create_Default_UI_Storage = (): UI_Storage => ({
  Version: UI_STORAGE_VERSION,
  Design: "Default",
  Theme: "Automatic",
  Catalog: { Designs: {} },
  General: { ...DEFAULT_UI_GENERAL_SETTINGS },
  Navigation: { ...DEFAULT_UI_NAVIGATION, pinnedIds: [...DEFAULT_UI_NAVIGATION.pinnedIds] },
  Page_Transition: Create_Default_Page_Transition_Storage(),
  Element: {
    Container: Create_Default_Container_Storage(),
    Button: Create_Default_Button_Storage(),
    Dropdown: Create_Default_Dropdown_Storage(),
    Toggle_Switch: Create_Default_Toggle_Switch_Storage(),
    Slider: Create_Default_Slider_Storage(),
    Accordion: Create_Default_Accordion_Storage(),
    Segmented_Control: Create_Default_Segmented_Control_Storage(),
  },
});

/* -------------------------------------------------------------------------- */
/* Legacy migration                                                           */
/* -------------------------------------------------------------------------- */

const LEGACY_CONTAINER_KEYS = ["ui_container_customization_v6", "ui_container_customization_v5", "ui_container_customization_v2", "ui_container_customization", "ui_container_customization_v1"] as const;
const LEGACY_BUTTON_KEYS = ["ui_button_customization_v6", "ui_button_customization_v5", "ui_button_customization_v2", "ui_button_customization"] as const;
const LEGACY_ACCORDION_KEYS = ["ui_accordion_customization_v1", "ui_accordion_customization_v6", "ui_accordion_customization_v5", "ui_accordion_customization"] as const;

const First_Legacy_Record = (Keys: readonly string[]): Unknown_Record => {
  for (const Key of Keys) {
    const Value = Read_JSON(Key);
    if (Is_Record(Value)) return Value;
  }
  return {};
};

const Load_Legacy_General = (): UI_General_Settings => {
  const Current = Read_JSON("ui_general_v1");
  if (Is_Record(Current)) return Sanitize_General(Current);
  const App = Is_Record(Read_JSON("appState")) ? Read_JSON("appState") as Unknown_Record : {};
  const Quran = Is_Record(Read_JSON("app-Settings")) ? Read_JSON("app-Settings") as Unknown_Record : {};
  return Sanitize_General({ textSize: App.textSize, High_Contrast: typeof App.High_Contrast === "boolean" ? App.High_Contrast : Quran.High_Contrast, Reduce_Motion: Quran.Reduce_Motion, Underline_Links: Quran.Underline_Links, Screen_Reader_Hints: Quran.Screen_Reader_Hints, UI_Text_Scale: Quran.UI_Text_Scale });
};

const Load_Legacy_Container = (): UI_Container_Element_Storage => {
  const Source = First_Legacy_Record(LEGACY_CONTAINER_KEYS);
  const Defaults = Create_Default_Container_Storage();
  return { System: { Overrides: {} }, Default: { Light: Sanitize_Container_Configuration(Source.Light, Defaults.Default.Light), Dark: Sanitize_Container_Configuration(Source.Dark, Defaults.Default.Dark) }, Custom: {} };
};

const Load_Legacy_Button = (): UI_Button_Element_Storage => {
  const Source = First_Legacy_Record(LEGACY_BUTTON_KEYS);
  const Defaults = Create_Default_Button_Storage();
  return { System: { Overrides: {} }, Default: { Light: Sanitize_Button_Configuration(Source.Light, Defaults.Default.Light), Dark: Sanitize_Button_Configuration(Source.Dark, Defaults.Default.Dark) }, Custom: {} };
};

const Load_Legacy_Accordion = (): UI_Accordion_Element_Storage => {
  const Source = First_Legacy_Record(LEGACY_ACCORDION_KEYS);
  const Defaults = Create_Default_Accordion_Storage();
  return { Default: { Light: Sanitize_Accordion_Configuration(Source.Light, Defaults.Default.Light), Dark: Sanitize_Accordion_Configuration(Source.Dark, Defaults.Default.Dark) }, Custom: {} };
};

const Load_Legacy_Page_Transition = (): UI_Page_Transition_State => Sanitize_Page_Transition(Read_JSON("ui_page_transition_v1"));

const Migrate_Legacy_Design_And_Theme = (): { Design: UI_Design_Selection; Theme: UI_Theme_Selection } => {
  const Legacy_Theme = Read_Raw_String("ui_theme");
  if (Legacy_Theme === "light") return { Design: "Default", Theme: "Light" };
  if (Legacy_Theme === "dark") return { Design: "Default", Theme: "Dark" };
  return { Design: "Default", Theme: "Automatic" };
};

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const Load_UI_Storage = (): UI_Storage => {
  const Stored_Value = Normalize_Persisted_Storage(Read_JSON(UI_STORAGE_KEY));
  const Stored = Is_Record(Stored_Value) ? Stored_Value : null;
  const Defaults = Create_Default_UI_Storage();

  if (!Is_Record(Stored)) {
    const Legacy = Migrate_Legacy_Design_And_Theme();
    const Container = Load_Legacy_Container();
    const Button = Load_Legacy_Button();
    const Accordion = Load_Legacy_Accordion();
    const Page_Transition = Load_Legacy_Page_Transition();
    return {
      ...Defaults,
      ...Legacy,
      General: Load_Legacy_General(),
      Page_Transition,
      Catalog: Complete_Catalog_From_Elements(Defaults.Catalog, Container, Button, Accordion),
      Element: { ...Defaults.Element, Container, Button, Accordion },
    };
  }

  const Raw_Element = Is_Record(Stored.Element) ? Stored.Element : {};
  const Container = Sanitize_Container_Storage(Raw_Element.Container);
  const Button = Sanitize_Button_Storage(Raw_Element.Button ?? Load_Legacy_Button());
  const Dropdown = Sanitize_Dropdown_Storage(Raw_Element.Dropdown);
  const Toggle_Switch = Sanitize_Toggle_Switch_Storage(Raw_Element.Toggle_Switch);
  const Slider = Sanitize_Slider_Storage(Raw_Element.Slider);
  const Accordion = Sanitize_Accordion_Storage(Raw_Element.Accordion ?? Load_Legacy_Accordion());
  const Segmented_Control = Sanitize_Segmented_Control_Storage(Raw_Element.Segmented_Control);

  const Requested_Design = Stored.Version === 1 && Stored.Design === "System" ? "Default" : Stored.Design;
  const Design: UI_Design_Selection = Requested_Design === "System" || Requested_Design === "Default" ? Requested_Design : typeof Requested_Design === "string" && Container.Custom[Requested_Design] ? Requested_Design as UI_Custom_Design_ID : Defaults.Design;
  const Requested_Theme = Stored.Theme;
  // Custom theme IDs from older storage are discarded; only the three global options remain.
  const Theme: UI_Theme_Selection = Requested_Theme === "Light" || Requested_Theme === "Dark" || Requested_Theme === "Automatic" ? Requested_Theme : Defaults.Theme;

  const Element = { ...Raw_Element, Container, Button, Dropdown, Toggle_Switch, Slider, Accordion, Segmented_Control };
  const Catalog = Complete_Catalog_From_Elements(Sanitize_Catalog(Stored.Catalog), Container, Button, Dropdown, Toggle_Switch, Slider, Accordion, Segmented_Control);

  return {
    ...Defaults,
    ...Stored,
    Version: UI_STORAGE_VERSION,
    Design,
    Theme,
    Catalog,
    General: Sanitize_General(Stored.General),
    Navigation: Sanitize_UI_Navigation_Settings(Stored.Navigation),
    Page_Transition: Sanitize_Page_Transition(Stored.Page_Transition),
    Element,
  } as UI_Storage;
};

/** Remove retired Custom Theme data and legacy per-element Theme selections before persisting. */
const Strip_Retired_Theme_Data = (Value: unknown, Parent_Key = ""): unknown => {
  if (Array.isArray(Value)) return Value.map((Entry) => Strip_Retired_Theme_Data(Entry, Parent_Key));
  if (!Is_Record(Value)) return Value;
  const Result: Record<string, unknown> = {};
  for (const [Key, Entry] of Object.entries(Value)) {
    if (Key === "Custom_Themes" || Key === "Themes") continue;
    // Remove only the legacy per-element Selection.Theme, never the global Theme.
    if (Key === "Theme" && Parent_Key === "Selection") continue;
    Result[Key] = Strip_Retired_Theme_Data(Entry, Key);
  }
  return Result;
};

export const Save_UI_Storage = (Storage: UI_Storage): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const Existing = Read_JSON(UI_STORAGE_KEY);
    const Payload = Build_Persisted_Storage(Storage, Existing);
    const Persistable = Strip_Retired_Theme_Data(Payload);
    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(Persistable));
    return true;
  } catch (Error) {
    console.error("Could not save central UI storage:", Error);
    return false;
  }
};

export const Apply_Container_System_Overrides = (Base: Container_Configuration, Overrides: UI_Container_System_Overrides): Container_Configuration => ({
  ...Base,
  ...(Overrides.Padding ? { Padding: { ...Base.Padding, ...Overrides.Padding } } : {}),
  ...(Overrides.Margin ? { Margin: { ...Base.Margin, ...Overrides.Margin } } : {}),
});