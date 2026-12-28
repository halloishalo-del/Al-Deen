
export interface Navigation_Item_Configuration {
  id: Navigation_Item_ID;
  path: string;
  fallbackLabel: string;
  translationKeys: readonly string[];
}

export interface Navigation_Item extends Navigation_Item_Configuration {
  label: string;
}

/**
 * The single source of truth for the application's primary navigation.
 * `more` is a special route and is intentionally not pinnable.
 */
export const Navigation_Items = [
  {
    id: "quran",
    path: "/Quran",
    fallbackLabel: "القرآن",
    translationKeys: ["Quran"],
  },
  {
    id: "hadith",
    path: "/Hadith",
    fallbackLabel: "الحديث",
    translationKeys: ["Hadith"],
  },
  {
    id: "ilm",
    path: "/Ilm",
    fallbackLabel: "علم",
    translationKeys: ["Ilm"],
  },
  {
    id: "hijri-calendar",
    path: "/Aid/Hijri-Calendar",
    fallbackLabel: "Hijri Calendar",
    translationKeys: ["Hijri_Calendar", "HijriCalendar", "hijriCalendar"],
  },
  {
    id: "prayer-time",
    path: "/Aid/Prayer-Time",
    fallbackLabel: "Prayer Time",
    translationKeys: ["Prayer_Time", "PrayerTime", "Prayer_Times"],
  },
  {
    id: "masjid-finder",
    path: "/Aid/Masjid-Finder",
    fallbackLabel: "Masjid Finder",
    translationKeys: ["Masjid_Finder", "MasjidFinder"],
  },
  {
    id: "qibla-direction",
    path: "/Aid/Qibla-Direction",
    fallbackLabel: "Qibla Direction",
    translationKeys: ["Qibla_Direction", "QiblaDirection"],
  },
  {
    id: "ai",
    path: "/AI",
    fallbackLabel: "AI",
    translationKeys: ["AI", "ai"],
  },
  {
    id: "more",
    path: "/More",
    fallbackLabel: "More",
    translationKeys: ["More", "more"],
  },
] as const;

export type Navigation_Item_ID = (typeof Navigation_Items)[number]["id"];

const Is_Record = (Value: unknown): Value is Record<string, unknown> =>
  typeof Value === "object" && Value !== null && !Array.isArray(Value);

const Resolve_Label = (
  Item: Navigation_Item_Configuration,
  Translations?: Record<string, unknown>
): string => {
  for (const Key of Item.translationKeys) {
    const Value = Translations?.[Key];
    if (typeof Value === "string" && Value.trim()) return Value;
  }
  return Item.fallbackLabel;
};

/** Resolve labels from `t.nav` while preserving English fallbacks. */
export const Get_Navigation_Items = (Nav_Translations?: unknown): Navigation_Item[] => {
  const Safe_Translations = Is_Record(Nav_Translations)
    ? Nav_Translations
    : undefined;

  return Navigation_Items.map((Item) => ({
    ...Item,
    label: Resolve_Label(Item, Safe_Translations),
  }));
};

export const Get_Pinned_Navigation_Items = (
  Pinned_IDs: Navigation_Item_ID[],
  Items: Navigation_Item[]
): Navigation_Item[] =>
  Items.filter((Item) => Item.id !== "more" && Pinned_IDs.includes(Item.id));

export const Get_Unpinned_Navigation_Items = (
  Pinned_IDs: Navigation_Item_ID[],
  Items: Navigation_Item[]
): Navigation_Item[] =>
  Items.filter((Item) => Item.id !== "more" && !Pinned_IDs.includes(Item.id));

/** Resolve the configured start page to a route. */
export const Get_Start_Page_Path = (Start_Page: "home" | Navigation_Item_ID): string => {
  if (Start_Page === "home") return "/";
  return Navigation_Items.find((Item) => Item.id === Start_Page)?.path ?? "/Quran";
};
