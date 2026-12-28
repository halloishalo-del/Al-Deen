
import { createElement } from "react";
import {
  Globe,
  Palette,
  Accessibility,
  User,
  Bookmark,
  FileText,
  Clock,
  BookOpen,
  Sparkles,
  MousePointerClick,
  Layers,
  Box,
  ChevronDown,
  ListFilter,
  Sliders,
  ToggleLeft,
  SlidersHorizontal,
  ScrollText,
  Languages as Languages_Icon,
  Type,
  AlignLeft,
  Navigation as Navigation_Icon,
  CircleHelp,
  Bell,
} from "lucide-react";

import type {
  Settings_Category,
  Settings_Category_Config,
  Settings_Subcategory_Config,
} from "./Types";

export const Languages = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands" },
];

export const Settings_Categories: Settings_Category_Config[] = [
  {
    id: "Language",
    label: "Language",
    icon: Globe,
    has_subcategories: false,
  },
  {
    id: "Accessibility",
    label: "Accessibility",
    icon: Accessibility,
    has_subcategories: false,
  },
  {
    id: "Account",
    label: "Account",
    icon: User,
    has_subcategories: true,
  },
  {
    id: "Aid",
    label: "Aid",
    icon: BookOpen,
    has_subcategories: true,
  },
  {
    id: "UI",
    label: "UI",
    icon: Sparkles,
    has_subcategories: true,
  },
  {
    id: "Hadith",
    label: "Hadith",
    icon: ScrollText,
    has_subcategories: true,
  },
];

const Account_Subcategories: Settings_Subcategory_Config[] = [
  {
    id: "Profile",
    label: "Profile",
    icon: createElement(User, { className: "h-4 w-4" }),
  },
  {
    id: "Bookmarks",
    label: "Bookmarks",
    icon: createElement(Bookmark, { className: "h-4 w-4" }),
  },
  {
    id: "Notes",
    label: "Notes",
    icon: createElement(FileText, { className: "h-4 w-4" }),
  },
  {
    id: "History",
    label: "History",
    icon: createElement(Clock, { className: "h-4 w-4" }),
  },
];

const Aid_Subcategories: Settings_Subcategory_Config[] = [
  {
    id: "Dua",
    label: "Dua",
    icon: createElement(BookOpen, { className: "h-4 w-4" }),
  },
  {
    id: "PrayerTimes",
    label: "Prayer Times",
    icon: createElement(Clock, { className: "h-4 w-4" }),
  },
];

const UI_Subcategories: Settings_Subcategory_Config[] = [
  {
    id: "Element",
    label: "Element",
    icon: createElement(Layers, { className: "h-4 w-4" }),
    children: [
      {
        id: "Button",
        label: "Button",
        icon: createElement(MousePointerClick, {
          className: "h-4 w-4",
        }),
      },
      {
        id: "Segmented_Control",
        label: "Segmented Control",
        icon: createElement(SlidersHorizontal, {
          className: "h-4 w-4",
        }),
      },
      {
        id: "Container",
        label: "Container",
        icon: createElement(Box, { className: "h-4 w-4" }),
      },
      {
        id: "Accordion",
        label: "Accordion",
        icon: createElement(ChevronDown, {
          className: "h-4 w-4",
        }),
      },
      {
        id: "Dropdown",
        label: "Dropdown",
        icon: createElement(ListFilter, {
          className: "h-4 w-4",
        }),
      },
      { id: "Slider", label: "Slider", icon: createElement(Sliders, { className: "h-4 w-4" }) },
      { id: "Tooltip", label: "Tooltip", icon: createElement(CircleHelp, { className: "h-4 w-4" }) },
      { id: "Toast", label: "Toast", icon: createElement(Bell, { className: "h-4 w-4" }) },
      {
        id: "Toggle_Switch",
        label: "Toggle Switch",
        icon: createElement(ToggleLeft, {
          className: "h-4 w-4",
        }),
      },
    ],
  },
  {
    id: "General",
    label: "General",
    icon: createElement(Palette, { className: "h-4 w-4" }),
  },
  {
    id: "Page",
    label: "Page",
    icon: createElement(Layers, { className: "h-4 w-4" }),
    children: [
      {
        id: "Navigation",
        label: "Navigation",
        icon: createElement(Navigation_Icon, {
          className: "h-4 w-4",
        }),
      },
      {
        id: "Quran",
        label: "Quran",
        icon: createElement(BookOpen, {
          className: "h-4 w-4",
        }),
      },
      {
        id: "Page_Transition",
        label: "Page Transition",
        icon: createElement(Layers, {
          className: "h-4 w-4",
        }),
      },
    ],
  },
];

const Hadith_Subcategories: Settings_Subcategory_Config[] = [
  {
    id: "Arabic",
    label: "Arabic",
    icon: createElement(Type, { className: "h-4 w-4" }),
  },
  {
    id: "Translation",
    label: "Translation",
    icon: createElement(Languages_Icon, {
      className: "h-4 w-4",
    }),
  },
  {
    id: "Transliteration",
    label: "Transliteration",
    icon: createElement(AlignLeft, {
      className: "h-4 w-4",
    }),
  },
  {
    id: "WBW",
    label: "WBW",
    icon: createElement(BookOpen, {
      className: "h-4 w-4",
    }),
  },
];

export const Get_Subcategories = (
  category: Settings_Category
): Settings_Subcategory_Config[] => {
  if (category === "Account") {
    return Account_Subcategories;
  }

  if (category === "Aid") {
    return Aid_Subcategories;
  }

  if (category === "UI") {
    return UI_Subcategories;
  }

  if (category === "Hadith") {
    return Hadith_Subcategories;
  }

  return [];
};

export const Get_Child_Subcategories = (
  category: Settings_Category,
  subcategory: string
): Settings_Subcategory_Config[] => {
  return (
    Get_Subcategories(category).find(
      (sub) => sub.id === subcategory
    )?.children ?? []
  );
};
