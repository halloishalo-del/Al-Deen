import type { CSSProperties, ReactNode } from "react";
import type {
  Button_Variant,
  Theme_Mode,
} from "@Web/Component/UI/Button/Types";
import type { Dropdown_Transition } from "./Transition";

export interface Dropdown_Content_API {
  /** Sluit het paneel, bijvoorbeeld vanuit een item in de inhoud. */
  Close: () => void;
}

export interface Dropdown_Spring {
  Stiffness?: number;
  Damping?: number;
  Mass?: number;
}

export type Dropdown_Content =
  | ReactNode
  | ((API: Dropdown_Content_API) => ReactNode);

export interface Dropdown_Properties {
  /** Tekst (of node) op de knop. */
  Title: ReactNode;
  Icon?: ReactNode;
  /** Chevron rechts van de titel die meedraait. Standaard aan. */
  Show_Chevron?: boolean;

  /** Inhoud van het paneel. Mag een functie zijn om Close te krijgen. */
  Content?: Dropdown_Content;
  children?: Dropdown_Content;

  /** Breedte van knop en paneel (even breed). Zonder waarde: 100%. */
  Width?: number;
  /** Na uitklappen is het geen knop meer maar een container met sluitknop. */
  Expand_As_Container?: boolean;
  /** Breedte zolang het paneel open is. Zonder waarde: gelijk aan Width. */
  Expanded_Width?: number;
  /** Hoogte van de knop. */
  Height?: number;
  /** Hoogte van het paneel: een getal of "auto" (gemeten). Standaard "auto". */
  Panel_Height?: number | "auto";
  /** Bovengrens voor het paneel; daarboven scrollt de inhoud. */
  Max_Panel_Height?: number;

  Variant?: Button_Variant;
  Theme?: Theme_Mode;
  Size?: "default" | "icon" | "sm" | "lg";
  Disabled?: boolean;

  /** Open-state. Met Is_Open ben je zelf de baas (controlled). */
  Is_Open?: boolean;
  Default_Open?: boolean;
  On_Open_Change?: (Next_Open: boolean) => void;
  /** Standaard true. */
  Close_On_Outside_Click?: boolean;
  /** Standaard true. */
  Close_On_Escape?: boolean;

  Spring?: Dropdown_Spring;
  /** Eigen duur en easing van het uit- en inklappen. */
  Transition?: Partial<Dropdown_Transition>;

  Class_Name_String?: string;
  /** Stijl van de knop. */
  Style_Properties?: CSSProperties;
  Panel_Class_Name_String?: string;
  /** Stijl van de inhoudscontainer, bijvoorbeeld padding of gap. */
  Panel_Style_Properties?: CSSProperties;
  "aria-label"?: string;
}

/** Instellingen van de geopende Dropdown, per thema. De trigger hoort bij Button. */
export interface Dropdown_Configuration {
  /** Paneeltheme ten opzichte van de knop met dit theme. */
  Panel_Theme: "Same" | "Opposite";
  BG_Color: string;
  /** Tekst in het paneel, niet de titel/icon van de trigger. */
  Text_Color: string;
  Border_Radius: number;
  Has_Border: boolean;
  Border_Color: string;
  Has_Shadow: boolean;
  Shadow: string;
  Glass_Inner_Shadow?: string;
  Glass_Backdrop_Filter?: string;
  Transparency?: number;
  Padding: { Top: number; Right: number; Bottom: number; Left: number };
  /** Animatieduur in ms. */
  Duration: number;
  Easing: string;
}