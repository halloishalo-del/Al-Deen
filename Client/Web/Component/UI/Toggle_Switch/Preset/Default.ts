import type { Toggle_Switch_Theme_Configuration } from "../Types";

const Base = {
  Width: 116,
  Height: 62,
  Padding: 6,
  Track_On: "#FFFFFF",
  Track_Off: "#000000",
  Thumb_On: "#000000",
  Thumb_Off: "#FFFFFF",
  Border_On: "#000000",
  Border_Off: "#000000",
  Thumb_Size: 50,
  Animation_Duration: 480,
  Easing: "cubic-bezier(.2,.9,.25,1.25)",
  Active_Scale_X: 1.12,
  Active_Scale_Y: 0.9,
  Focus_Color: "#000000",
  Disabled_Opacity: 0.48,
  Shadow: "none",
};

export const Default_Toggle_Switch_Configuration: Toggle_Switch_Theme_Configuration = {
  Light: { ...Base },
  Dark: {
    ...Base,
    Track_On: "#F5F5F5",
    Track_Off: "#252525",
    Thumb_On: "#111111",
    Thumb_Off: "#F5F5F5",
    Border_On: "#F5F5F5",
    Border_Off: "#777777",
    Focus_Color: "#FFFFFF",
  },
};
