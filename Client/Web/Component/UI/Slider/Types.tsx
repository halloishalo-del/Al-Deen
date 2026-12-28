import type { CSSProperties, ReactNode } from "react";

export type Slider_Theme = "Light" | "Dark";
export interface Slider_Appearance {
  Track_Height: number;
  Thumb_Size: number;
  Track_Radius: number;
  Track_Active: string;
  Track_Inactive: string;
  Thumb_Color: string;
  Thumb_Border: string;
  Thumb_Border_Width: number;
  Thumb_Shadow: string;
  Focus_Color: string;
  Focus_Width: number;
  Animation_Duration: number;
  Disabled_Opacity: number;
  Show_Value: boolean;
  Value_Color: string;
  Value_Font_Size: number;
  Mark_Color: string;
  Mark_Size: number;
  Label_Color: string;
  Label_Font_Size: number;
}
export interface Slider_Theme_Configuration { Light: Slider_Appearance; Dark: Slider_Appearance; }
export interface Slider_Design { Name: string; Themes: Slider_Theme_Configuration; }
export interface Slider_Mark { Value: number; Label?: string; }
export interface Slider_Properties {
  Value?: number; Default_Value?: number; Min?: number; Max?: number; Step?: number;
  On_Value_Change?: (Value: number) => void; Disabled?: boolean; Label?: ReactNode;
  Marks?: Slider_Mark[]; Show_Value?: boolean; Value_Format?: (Value: number) => string;
  Theme?: Slider_Theme | "System"; Design?: "System" | "Default" | string; Designs?: Record<string, Slider_Design>;
  Appearance?: Partial<Slider_Appearance>; Class_Name_String?: string; Style_Properties?: CSSProperties;
  "aria-label"?: string; "aria-describedby"?: string;
}
