import * as React from "react";
import * as Tooltip_Primitive from "@radix-ui/react-tooltip";

import { Class_Names } from "@/Library/Utility";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Theme_Mode, Tooltip_Configuration } from "./Types";
import { Default_Tooltip_Configuration } from "./Preset/Default";

export interface Tooltip_Content_Properties
  extends React.ComponentPropsWithoutRef<typeof Tooltip_Primitive.Content> {
  Theme?: Theme_Mode;
  Side_Offset?: number;
  Class_Name_String?: string;
  Style_Properties?: React.CSSProperties;
  /** Optional direct visual overrides. */
  BG_Color?: string;
  Text_Color?: string;
  Border_Color?: string;
  Border_Radius?: number;
}

export const Tooltip_Provider = Tooltip_Primitive.Provider;
export const Tooltip = Tooltip_Primitive.Root;
export const Tooltip_Trigger = Tooltip_Primitive.Trigger;

export const Tooltip_Content = React.forwardRef<
  React.ElementRef<typeof Tooltip_Primitive.Content>,
  Tooltip_Content_Properties
>(
  (
    {
      className,
      Class_Name_String,
      Style_Properties,
      Theme,
      Side_Offset = 6,
      BG_Color,
      Text_Color,
      Border_Color,
      Border_Radius,
      style,
      ...props
    },
    ref
  ) => {
    const UI = Use_UI();
    const Active_Theme: Theme_Mode = Theme ?? UI.Resolved_Theme;
    const Configuration: Tooltip_Configuration =
      Default_Tooltip_Configuration[Active_Theme];

    const Resolved_Style: React.CSSProperties = {
      zIndex: Configuration.Z_Index,
      padding: `${Configuration.Padding_Y}px ${Configuration.Padding_X}px`,
      fontSize: Configuration.Font_Size,
      fontWeight: Configuration.Font_Weight,
      textAlign: Configuration.Text_Align,
      color: Text_Color ?? Configuration.Text_Color,
      backgroundColor: BG_Color ?? Configuration.BG_Color,
      borderColor: Border_Color ?? Configuration.Border_Color,
      borderWidth: `${Configuration.Border_Width}px`,
      borderStyle: "solid",
      borderRadius: `${Border_Radius ?? Configuration.Border_Radius}px`,
      boxShadow: Configuration.Has_Shadow ? Configuration.Shadow : "none",
      backdropFilter: Configuration.Backdrop_Filter,
      ...Style_Properties,
      ...style,
    };

    return (
      <Tooltip_Primitive.Content
        ref={ref}
        sideOffset={Side_Offset}
        className={Class_Names(
          "z-50 font-medium text-center",
          "[.high-contrast_&]:bg-white [.high-contrast_&]:dark:bg-black",
          "[.high-contrast_&]:text-black [.high-contrast_&]:dark:text-white",
          "[.high-contrast_&]:border-2 [.high-contrast_&]:border-black [.high-contrast_&]:dark:border-white",
          Configuration.Animation_Class_Name,
          className,
          Class_Name_String
        )}
        style={Resolved_Style}
        {...props}
      />
    );
  }
);

Tooltip_Content.displayName = Tooltip_Primitive.Content.displayName;

export type {
  Theme_Mode,
  Tooltip_Side,
  Tooltip_Align,
  Tooltip_Preset_Name,
  Tooltip_Configuration,
  Tooltip_Configuration_Map,
} from "./Types";

export { Default_Tooltip_Configuration } from "./Preset/Default";

export default Tooltip;
