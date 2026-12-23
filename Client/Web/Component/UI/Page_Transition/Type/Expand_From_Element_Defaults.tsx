// Alleen types en constanten, zonder imports. Zo kan Default.ts hier veilig
// van lezen zonder circulaire import via Expand_From_Element en Use_UI.

export interface Expand_From_Element_Configuration {
  // Timing
  Duration: number; // ms
  Easing: string; // CSS easing

  // Eindgebied (fullscreen), de ruimte rond de laag
  Padding_Top: number; // onder de header
  Padding_Bottom: number;
  Padding_Horizontal: number;

  // Laag
  BG_Color: string; // #rrggbb
  Opacity: number; // 0.1 - 1
  Text_Color: string; // "" = automatisch contrast met BG_Color
  Border_Radius: number;

  // Rand
  Has_Border: boolean;
  Border_Width: number;
  Border_Color: string;

  // Effecten
  Shadow: string; // CSS box-shadow, "" = geen
  Blur: number; // px backdrop-blur, 0 = uit
}

const Default_Easing = "cubic-bezier(0.65, 0, 0.35, 1)";

const Default_Light: Expand_From_Element_Configuration = {
  Duration: 1500,
  Easing: Default_Easing,
  Padding_Top: 8,
  Padding_Bottom: 16,
  Padding_Horizontal: 16,
  BG_Color: "#000000",
  Opacity: 1,
  Text_Color: "",
  Border_Radius: 26,
  Has_Border: false,
  Border_Width: 2,
  Border_Color: "#ffffff",
  Shadow: "",
  Blur: 0,
};
const Default_Dark: Expand_From_Element_Configuration = {
  Duration: 1500,
  Easing: Default_Easing,
  Padding_Top: 8,
  Padding_Bottom: 16,
  Padding_Horizontal: 16,
  BG_Color: "#ffffff",
  Opacity: 1,
  Text_Color: "",
  Border_Radius: 26,
  Has_Border: false,
  Border_Width: 2,
  Border_Color: "#000000",
  Shadow: "",
  Blur: 0,
};

export const Default_Expand_From_Element_Configuration = {
  Light: Default_Light,
  Dark: Default_Dark,
};