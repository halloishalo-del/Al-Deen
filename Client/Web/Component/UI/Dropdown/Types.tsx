import type { CSSProperties, ReactNode } from "react";
import type {
  Button_Variant,
  Theme_Mode,
} from "@Web/Component/UI/Button/Types";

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

  /** Breedte van de triggerknop. Zonder waarde: 100%. */
  Width?: number;
  /** Breedte van de volledige Dropdown wanneer het paneel open is. */
  Expanded_Width?: number | string;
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

  Class_Name_String?: string;
  /** Stijl van de knop. */
  Style_Properties?: CSSProperties;
  Panel_Class_Name_String?: string;
  /** Stijl van de inhoudscontainer, bijvoorbeeld padding of gap. */
  Panel_Style_Properties?: CSSProperties;
  "aria-label"?: string;
}
