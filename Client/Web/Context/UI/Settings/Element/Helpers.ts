import type { Button_Configuration_Map } from "@Web/Component/UI/Button/Types";
import type {
  Container_Configuration,
  Container_Configuration_Map,
} from "@Web/Component/UI/Container/Types";
import type {
  Accordion_Configuration_Map,
  Accordion_Theme_Configuration,
} from "@Web/Component/UI/Accordion/Types";
import type { Segmented_Control_Configuration_Map } from "@Web/Component/UI/Segmented_Control/Types";
import {
  Apply_Container_System_Overrides,
  Create_Default_UI_Storage,
  Create_Default_Dropdown_Storage,
} from "../../Storage";
import type {
  UI_Color_Mode,
  UI_Container_Element_Storage,
  UI_Button_Element_Storage,
  UI_Button_Theme_Configuration,
  UI_Dropdown_Element_Storage,
  UI_Dropdown_Theme_Configuration,
  UI_Accordion_Element_Storage,
  UI_Segmented_Control_Element_Storage,
  UI_Segmented_Control_Theme_Configuration,
  UI_Custom_Design_ID,
  UI_Design_Configuration,
  UI_Custom_Design,
  UI_Design_Selection,
  UI_Storage,
} from "../../Storage";

export const OPTIONAL_KEYS = [
  "Has_Shadow",
  "Shadow",
  "Transparency",
  "Cursor",
  "Transform",
  "Transition",
  "Typography",
  "Glass_Inner_Shadow",
  "Glass_Backdrop_Filter",
  "Backdrop_Filter_Url",
  "Title_In_Container",
  "Title_Position",
  "Title_Align",
];

export const Is_Plain_Object = (
  Value: unknown
): Value is Record<string, unknown> =>
  typeof Value === "object" && Value !== null && !Array.isArray(Value);

/** Merge legacy component settings with their preset defaults. */
export function Deep_Merge<T>(Base: T, Override: unknown): T {
  if (Is_Plain_Object(Base)) {
    if (!Is_Plain_Object(Override)) return Base;

    const Result: Record<string, unknown> = { ...Base };
    for (const Key of Object.keys(Base)) {
      Result[Key] = Deep_Merge(
        (Base as Record<string, unknown>)[Key],
        Override[Key]
      );
    }

    for (const Key of OPTIONAL_KEYS) {
      const Value = Override[Key];
      if (
        typeof Value === "string" ||
        typeof Value === "number" ||
        typeof Value === "boolean"
      ) {
        Result[Key] = Value;
      } else if (Is_Plain_Object(Value)) {
        Result[Key] = {
          ...(Is_Plain_Object(Result[Key])
            ? (Result[Key] as Record<string, unknown>)
            : {}),
          ...Value,
        };
      }
    }
    return Result as T;
  }

  return Override !== undefined && typeof Override === typeof Base
    ? (Override as T)
    : Base;
}

export const Load_Legacy_Saved = <T,>(Key: string, Base: T): T | null => {
  try {
    const Raw = window.localStorage.getItem(Key);
    if (!Raw) return null;
    return Deep_Merge(Base, JSON.parse(Raw));
  } catch (Error) {
    console.error(`Could not load legacy UI settings from "${Key}":`, Error);
    return null;
  }
};

export const Save_Legacy_Saved = (Key: string, Value: unknown) => {
  try {
    window.localStorage.setItem(Key, JSON.stringify(Value));
  } catch (Error) {
    console.error(`Could not save legacy UI settings to "${Key}":`, Error);
  }
};

export const Clone = <T,>(Value: T): T =>
  JSON.parse(JSON.stringify(Value)) as T;

/* -------------------------------------------------------------------------- */
/* Global system color preference                                             */
/* -------------------------------------------------------------------------- */

export const DARK_QUERY = "(prefers-color-scheme: dark)";

export const Get_System_Theme = (): UI_Color_Mode => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "Light";
  }
  try {
    return window.matchMedia(DARK_QUERY).matches ? "Dark" : "Light";
  } catch {
    return "Light";
  }
};

export const Create_ID = (Prefix: string): string => {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return `${Prefix}_${crypto.randomUUID()}`;
    }
  } catch {
    // Fall through to the local fallback.
  }
  return `${Prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 12)}`;
};

/* -------------------------------------------------------------------------- */
/* Shared Design resolution                                                   */
/* -------------------------------------------------------------------------- */

export const Copy_Container_Configuration = (
  Configuration: Container_Configuration
): Container_Configuration => ({
  ...Configuration,
  Padding: { ...Configuration.Padding },
  Margin: { ...Configuration.Margin },
});

export const Get_Container_Design_Configuration = (
  Container: UI_Container_Element_Storage,
  Design: UI_Design_Selection
): UI_Design_Configuration<Container_Configuration> => {
  if (Design === "System" || Design === "Default") return Container.Default;
  return Container.Custom?.[Design] ?? Container.Default;
};

/** Returns both color-mode configurations; the global Theme chooses the active one. */
export const Get_Resolved_Container_Configuration = (
  Storage: UI_Storage
): Container_Configuration_Map => {
  const Container = Storage.Element.Container;
  const Design = Get_Container_Design_Configuration(Container, Storage.Design);
  let Light = Copy_Container_Configuration(Design.Light);
  let Dark = Copy_Container_Configuration(Design.Dark);

  if (Storage.Design === "System") {
    Light = Apply_Container_System_Overrides(Light, Container.System.Overrides);
    Dark = Apply_Container_System_Overrides(Dark, Container.System.Overrides);
  }
  return { Light, Dark };
};

export const Copy_Button_Theme_Configuration = (
  Configuration: UI_Button_Theme_Configuration
): UI_Button_Theme_Configuration =>
  Clone(Configuration);

export const Get_Button_Design_Configuration = (
  Button: UI_Button_Element_Storage | null | undefined,
  Design: UI_Design_Selection
): UI_Design_Configuration<UI_Button_Theme_Configuration> => {
  const Default_Button = Create_Default_UI_Storage().Element.Button;
  const Safe_Button = Button ?? Default_Button;
  const Default_Design = Safe_Button.Default ?? Default_Button.Default;
  if (Design === "System" || Design === "Default") return Default_Design;
  return Safe_Button.Custom?.[Design] ?? Default_Design;
};

export const Get_Resolved_Button_Customization = (
  Storage: UI_Storage
): Button_Configuration_Map => {
  const Default_Design = Create_Default_UI_Storage().Element.Button.Default;
  const Design = Get_Button_Design_Configuration(
    Storage.Element?.Button,
    Storage.Design
  );
  return {
    Light: Copy_Button_Theme_Configuration(Design.Light ?? Default_Design.Light),
    Dark: Copy_Button_Theme_Configuration(Design.Dark ?? Default_Design.Dark),
  };
};

export const Get_Button_Selection = (Storage: UI_Storage) => {
  const Button = Storage.Element.Button;
  const Saved_Design = Button.Selection?.Design ?? Storage.Design;
  const Design: UI_Design_Selection =
    Saved_Design === "System" ||
    Saved_Design === "Default" ||
    Boolean(Button.Custom?.[Saved_Design])
      ? Saved_Design
      : "Default";
  return { Design };
};

/* -------------------------------------------------------------------------- */
/* Dropdown                                                                    */
/* -------------------------------------------------------------------------- */

export const Copy_Dropdown_Theme_Configuration = (
  Configuration: UI_Dropdown_Theme_Configuration
): UI_Dropdown_Theme_Configuration => Clone(Configuration);

export const Get_Dropdown_Design_Configuration = (
  Dropdown: UI_Dropdown_Element_Storage | null | undefined,
  Design: UI_Design_Selection
): UI_Design_Configuration<UI_Dropdown_Theme_Configuration> => {
  const Fallback: UI_Dropdown_Element_Storage = Create_Default_Dropdown_Storage();
  const Safe = Dropdown ?? Fallback;
  if (Design === "System" || Design === "Default") {
    return Safe.Default ?? Fallback.Default;
  }
  return Safe.Custom?.[Design] ?? Safe.Default ?? Fallback.Default;
};

export const Get_Dropdown_Selection = (Storage: UI_Storage) => {
  const Dropdown = Storage.Element.Dropdown;
  const Saved_Design = Dropdown.Selection?.Design ?? Storage.Design;
  const Design: UI_Design_Selection =
    Saved_Design === "System" ||
    Saved_Design === "Default" ||
    Boolean(Dropdown.Custom?.[Saved_Design])
      ? Saved_Design
      : "Default";
  return { Design };
};

export const Get_Resolved_Dropdown_Customization = (
  Storage: UI_Storage
): Button_Configuration_Map => {
  const Defaults = Get_Dropdown_Design_Configuration(
    Storage.Element.Dropdown,
    "Default"
  );
  const Design = Get_Dropdown_Design_Configuration(
    Storage.Element.Dropdown,
    Get_Dropdown_Selection(Storage).Design
  );
  return {
    Light: Copy_Dropdown_Theme_Configuration(Design.Light ?? Defaults.Light),
    Dark: Copy_Dropdown_Theme_Configuration(Design.Dark ?? Defaults.Dark),
  };
};

/* -------------------------------------------------------------------------- */
/* Accordion                                                                   */
/* -------------------------------------------------------------------------- */

export const Get_Accordion_Design_Configuration = (
  Accordion: UI_Accordion_Element_Storage | null | undefined,
  Design: UI_Design_Selection
): UI_Design_Configuration<Accordion_Theme_Configuration> => {
  const Defaults = Create_Default_UI_Storage().Element.Accordion;
  const Safe = Accordion ?? Defaults;
  if (Design === "System" || Design === "Default") {
    return Safe.Default ?? Defaults.Default;
  }
  return Safe.Custom?.[Design] ?? Safe.Default ?? Defaults.Default;
};

export const Get_Accordion_Selection = (Storage: UI_Storage) => {
  const Accordion = Storage.Element.Accordion;
  const Saved_Design = Accordion.Selection?.Design ?? Storage.Design;
  const Design: UI_Design_Selection =
    Saved_Design === "System" ||
    Saved_Design === "Default" ||
    Boolean(Accordion.Custom?.[Saved_Design])
      ? Saved_Design
      : "Default";
  return { Design };
};

export const Get_Resolved_Accordion_Customization = (
  Storage: UI_Storage
): Accordion_Configuration_Map => {
  const Defaults = Create_Default_UI_Storage().Element.Accordion.Default;
  const Design = Get_Accordion_Design_Configuration(
    Storage.Element.Accordion,
    Get_Accordion_Selection(Storage).Design
  );
  return {
    Light: Clone(Design.Light ?? Defaults.Light),
    Dark: Clone(Design.Dark ?? Defaults.Dark),
  };
};

/* -------------------------------------------------------------------------- */
/* Segmented Control                                                           */
/* -------------------------------------------------------------------------- */

export const Get_Segmented_Control_Design_Configuration = (
  Element: UI_Segmented_Control_Element_Storage | null | undefined,
  Design: UI_Design_Selection
): UI_Design_Configuration<UI_Segmented_Control_Theme_Configuration> => {
  const Defaults = Create_Default_UI_Storage().Element.Segmented_Control;
  const Safe = Element ?? Defaults;
  if (Design === "System" || Design === "Default") {
    return Safe.Default ?? Defaults.Default;
  }
  return Safe.Custom?.[Design] ?? Safe.Default ?? Defaults.Default;
};

export const Get_Segmented_Control_Selection = (Storage: UI_Storage) => {
  const Element = Storage.Element.Segmented_Control;
  const Saved_Design = Element.Selection?.Design ?? Storage.Design;
  const Design: UI_Design_Selection =
    Saved_Design === "System" ||
    Saved_Design === "Default" ||
    Boolean(Element.Custom?.[Saved_Design])
      ? Saved_Design
      : "Default";
  return { Design };
};

export const Get_Resolved_Segmented_Control_Customization = (
  Storage: UI_Storage
): Segmented_Control_Configuration_Map => {
  const Defaults = Create_Default_UI_Storage().Element.Segmented_Control.Default;
  const Design = Get_Segmented_Control_Design_Configuration(
    Storage.Element.Segmented_Control,
    Get_Segmented_Control_Selection(Storage).Design
  );
  return {
    Light: Clone(Design.Light ?? Defaults.Light),
    Dark: Clone(Design.Dark ?? Defaults.Dark),
  };
};

/* -------------------------------------------------------------------------- */
/* General / selection helpers                                                 */
/* -------------------------------------------------------------------------- */

/** Clear the Button-specific Design override so Button follows General. */
export const Follow_General = (Storage: UI_Storage): UI_Storage => ({
  ...Storage,
  Element: {
    ...Storage.Element,
    Button: { ...Storage.Element.Button, Selection: undefined },
  },
});