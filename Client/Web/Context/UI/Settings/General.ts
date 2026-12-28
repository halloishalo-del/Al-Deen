import { useCallback, useEffect, useMemo, useState } from "react";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type {
  UI_Storage,
  UI_Color_Mode,
  UI_Design_Selection,
  UI_Theme_Selection,
  UI_General_Settings,
} from "../Storage";
import { Resolve_UI_Color_Mode } from "../Storage";
import type { Theme_Preference, Text_Size, UI_Web_Renderer } from "../Context";
import { UI_Text_Scale_Min, UI_Text_Scale_Max } from "../Context";
import {
  DARK_QUERY,
  Get_System_Theme,
} from "./Element/Helpers";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

/**
 * General settings controller.
 * Theme is global: Automatic follows the OS, while Light and Dark override it.
 * Individual UI elements only select a Design and cannot select a Theme.
 */
export function useGeneralSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage
) {
  const [System_Theme, Set_System_Theme] =
    useState<UI_Color_Mode>(Get_System_Theme);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const Media = window.matchMedia(DARK_QUERY);
    const On_Change = (Event: MediaQueryListEvent) => {
      Set_System_Theme(Event.matches ? "Dark" : "Light");
    };

    Set_System_Theme(Media.matches ? "Dark" : "Light");

    if (typeof Media.addEventListener === "function") {
      Media.addEventListener("change", On_Change);
      return () => Media.removeEventListener("change", On_Change);
    }

    // Compatibility for older Safari/WebViews.
    Media.addListener(On_Change);
    return () => Media.removeListener(On_Change);
  }, []);

  const Resolved_Theme: Theme_Mode = useMemo(
    () => Resolve_UI_Color_Mode(Storage.Theme, System_Theme),
    [Storage.Theme, System_Theme]
  );

  // System uses native browser controls; Default and Custom use the React UI.
  const Resolved_Design: UI_Design_Selection = Storage.Design;
  const Resolved_Renderer: UI_Web_Renderer =
    Storage.Design === "System" ? "Browser_Native" : "Custom_React";

  useEffect(() => {
    const Root = document.documentElement;
    const Is_Dark = Resolved_Theme === "Dark";

    Root.classList.toggle("dark", Is_Dark);
    Root.classList.toggle("light", !Is_Dark);
    Root.style.colorScheme = Is_Dark ? "dark" : "light";
    Root.dataset.uiDesign =
      Storage.Design === "System"
        ? "system"
        : Storage.Design === "Default"
          ? "default"
          : "custom";
    Root.dataset.uiRenderer =
      Resolved_Renderer === "Browser_Native"
        ? "browser-native"
        : "custom-react";
  }, [Resolved_Theme, Storage.Design, Resolved_Renderer]);

  const Set_Design = useCallback(
    (Value: UI_Design_Selection) => {
      Set_Storage((Previous) => {
        if (Value === "System" || Value === "Default") {
          return { ...Previous, Design: Value };
        }

        // General only offers Designs supported by the Container catalog.
        if (!Previous.Element.Container.Custom[Value]) {
          return Previous;
        }

        return { ...Previous, Design: Value };
      });
    },
    [Set_Storage]
  );

  // Kept as the public global preference setter used by the settings context.
  // There is no custom-theme branch and no per-element theme selection.
  const Set_Theme_Selection = useCallback(
    (Value: UI_Theme_Selection) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Theme: Value,
      }));
    },
    [Set_Storage]
  );

  const theme: Theme_Preference =
    Storage.Theme === "Light"
      ? "light"
      : Storage.Theme === "Dark"
        ? "dark"
        : "auto";

  const Set_Theme = useCallback(
    (New_Theme: Theme_Preference) => {
      const Theme_Value: UI_Theme_Selection =
        New_Theme === "light"
          ? "Light"
          : New_Theme === "dark"
            ? "Dark"
            : "Automatic";

      Set_Storage((Previous) => ({
        ...Previous,
        Theme: Theme_Value,
      }));
    },
    [Set_Storage]
  );

  /* ---------------------------------------------------------------------- */
  /* General + Accessibility                                                 */
  /* ---------------------------------------------------------------------- */

  const Set_General_Property = useCallback(
    <K extends keyof UI_General_Settings>(
      Key: K,
      Value: UI_General_Settings[K]
    ) => {
      Set_Storage((Previous) => ({
        ...Previous,
        General: { ...Previous.General, [Key]: Value },
      }));
    },
    [Set_Storage]
  );

  const Set_Text_Size = useCallback(
    (Value: Text_Size) => Set_General_Property("textSize", Value),
    [Set_General_Property]
  );
  const Set_High_Contrast = useCallback(
    (Value: boolean) => Set_General_Property("High_Contrast", Value),
    [Set_General_Property]
  );
  const Set_Reduce_Motion = useCallback(
    (Value: boolean) => Set_General_Property("Reduce_Motion", Value),
    [Set_General_Property]
  );
  const Set_Underline_Links = useCallback(
    (Value: boolean) => Set_General_Property("Underline_Links", Value),
    [Set_General_Property]
  );
  const Set_Screen_Reader_Hints = useCallback(
    (Value: boolean) => Set_General_Property("Screen_Reader_Hints", Value),
    [Set_General_Property]
  );
  const Set_UI_Text_Scale = useCallback(
    (Value: number) =>
      Set_General_Property(
        "UI_Text_Scale",
        Math.max(
          UI_Text_Scale_Min,
          Math.min(UI_Text_Scale_Max, Math.round(Value * 100) / 100)
        )
      ),
    [Set_General_Property]
  );

  useEffect(() => {
    const Root = document.documentElement;
    const General = Storage.General;

    Root.classList.toggle("hc", General.High_Contrast);
    Root.classList.toggle("high-contrast", General.High_Contrast);
    Root.classList.remove("text-sm", "text-md", "text-lg");
    Root.classList.add(`text-${General.textSize}`);
    Root.classList.toggle("reduce-motion", General.Reduce_Motion);
    Root.classList.toggle("underline-links", General.Underline_Links);
    Root.classList.toggle("sr-hints", General.Screen_Reader_Hints);
    Root.style.setProperty("--ui-text-scale", String(General.UI_Text_Scale));
  }, [Storage.General]);

  return {
    System_Theme,
    Resolved_Theme,
    Resolved_Design,
    Resolved_Renderer,
    Set_Design,
    Set_Theme_Selection,
    theme,
    Set_Theme,
    Set_General_Property,
    Set_Text_Size,
    Set_High_Contrast,
    Set_Reduce_Motion,
    Set_Underline_Links,
    Set_Screen_Reader_Hints,
    Set_UI_Text_Scale,
  };
}

// Public storage contract exports.
/** General appearance and accessibility settings. */
export {
  UI_TEXT_SCALE_MIN,
  UI_TEXT_SCALE_MAX,
  DEFAULT_UI_GENERAL_SETTINGS,
} from "../Storage";
export type { UI_Text_Size, UI_General_Settings } from "../Storage";
