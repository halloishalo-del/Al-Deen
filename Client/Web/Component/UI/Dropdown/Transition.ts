/** Eigen animatie-instellingen van Dropdown, los van Page Transition. */
export interface Dropdown_Transition {
  Duration: number; // ms
  Easing: string; // CSS easing
}

export const Default_Dropdown_Transition: Dropdown_Transition = {
  Duration: 450,
  Easing: "cubic-bezier(0.65, 0, 0.35, 1)",
};