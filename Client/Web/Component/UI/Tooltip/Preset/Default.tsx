import type { Tooltip_Configuration_Map } from "../Types";

export const Default_Tooltip_Configuration: Tooltip_Configuration_Map = {
  Light: {
    BG_Color: "hsl(var(--card))",
    Text_Color: "hsl(var(--card-foreground))",
    Border_Color: "hsl(var(--border) / 0.4)",
    Border_Width: 1,
    Border_Radius: 999,
    Has_Shadow: true,
    Shadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
    Backdrop_Filter: "blur(8px)",
    Padding_X: 12,
    Padding_Y: 6,
    Font_Size: "12px",
    Font_Weight: 500,
    Text_Align: "center",
    Z_Index: 50,
    Animation_Class_Name:
      "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
  },
  Dark: {
    BG_Color: "hsl(var(--card))",
    Text_Color: "hsl(var(--card-foreground))",
    Border_Color: "hsl(var(--border) / 0.4)",
    Border_Width: 1,
    Border_Radius: 999,
    Has_Shadow: true,
    Shadow: "0 4px 12px rgba(0, 0, 0, 0.24)",
    Backdrop_Filter: "blur(8px)",
    Padding_X: 12,
    Padding_Y: 6,
    Font_Size: "12px",
    Font_Weight: 500,
    Text_Align: "center",
    Z_Index: 50,
    Animation_Class_Name:
      "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
  },
};
