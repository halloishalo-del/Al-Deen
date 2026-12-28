import type { CSSProperties, ReactNode } from "react";

export type Toggle_Switch_Theme = "Light" | "Dark";
export type Toggle_Switch_State = "On" | "Off";

export interface Toggle_Switch_Appearance {
  Width: number;
  Height: number;
  Padding: number;
  Track_On: string;
  Track_Off: string;
  Thumb_On: string;
  Thumb_Off: string;
  Border_On: string;
  Border_Off: string;
  Thumb_Size: number;
  Animation_Duration: number;
  Easing: string;
  Active_Scale_X: number;
  Active_Scale_Y: number;
  Focus_Color: string;
  Disabled_Opacity: number;
  Shadow?: string;
}

export interface Toggle_Switch_Theme_Configuration {
  Light: Toggle_Switch_Appearance;
  Dark: Toggle_Switch_Appearance;
}

/** A design owns its own Light/Dark themes; it does not inherit Button settings. */
export interface Toggle_Switch_Design {
  Name: string;
  Themes: Toggle_Switch_Theme_Configuration;
}

export interface Toggle_Switch_Properties {
  Checked?: boolean;
  Default_Checked?: boolean;
  On_Checked_Change?: (Checked: boolean) => void;
  Disabled?: boolean;
  Label?: ReactNode;
  On_Label?: string;
  Off_Label?: string;
  Theme?: Toggle_Switch_Theme | "System";
  Design?: "System" | "Default" | string;
  Designs?: Record<string, Toggle_Switch_Design>;
  Appearance?: Partial<Toggle_Switch_Appearance>;
  Width?: number;
  Height?: number;
  Class_Name_String?: string;
  Style_Properties?: CSSProperties;
  "aria-label"?: string;
}
