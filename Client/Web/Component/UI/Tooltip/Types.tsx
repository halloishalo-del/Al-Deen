import type * as React from "react";

export type Theme_Mode = "Light" | "Dark";
export type Tooltip_Side = "top" | "right" | "bottom" | "left";
export type Tooltip_Align = "start" | "center" | "end";
export type Tooltip_Preset_Name = "Default";

export interface Tooltip_Configuration {
  BG_Color: string;
  Text_Color: string;
  Border_Color: string;
  Border_Width: number;
  Border_Radius: number;
  Has_Shadow: boolean;
  Shadow: string;
  Backdrop_Filter?: string;
  Padding_X: number;
  Padding_Y: number;
  Font_Size: string | number;
  Font_Weight: number | string;
  Text_Align: React.CSSProperties["textAlign"];
  Z_Index: number;
  Animation_Class_Name?: string;
}

export type Tooltip_Configuration_Map = Record<Theme_Mode, Tooltip_Configuration>;
