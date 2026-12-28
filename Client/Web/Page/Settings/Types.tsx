
import type { ElementType, ReactNode } from "react";

export type Settings_Category =
  | "Language"
  | "Accessibility"
  | "Account"
  | "Aid"
  | "UI"
  | "Hadith";

export type Account_Subcategory =
  | "Profile"
  | "Bookmarks"
  | "Notes"
  | "History";

export type Aid_Subcategory =
  | "Dua"
  | "PrayerTimes";

export type UI_Subcategory =
  | "Element"
  | "General"
  | "Page";

export type UI_Element =
  | "Button"
  | "Segmented_Control"
  | "Container"
  | "Accordion"
  | "Dropdown"
  | "Toggle_Switch"
  | "Slider"
  | "Tooltip"
  | "Toast";

export type UI_Page =
  | "Navigation"
  | "Quran"
  | "Page_Transition";

export type Hadith_Subcategory =
  | "Arabic"
  | "Translation"
  | "Transliteration"
  | "WBW";

export type Settings_Subcategory =
  | Account_Subcategory
  | Aid_Subcategory
  | UI_Subcategory
  | UI_Element
  | UI_Page
  | Hadith_Subcategory
  | string;

export interface Settings_Category_Config {
  id: Settings_Category;
  label: string;
  icon: ElementType;
  has_subcategories?: boolean;
}

export interface Settings_Subcategory_Config {
  id: Settings_Subcategory;
  label: string;
  icon?: ReactNode;
  children?: Settings_Subcategory_Config[];
}
