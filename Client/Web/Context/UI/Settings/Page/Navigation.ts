import { useCallback } from "react";
import type { UI_Storage, UI_Nav_Mode, UI_Navigation_ID, UI_Start_Page } from "../../Storage";
import { DEFAULT_UI_NAVIGATION } from "../../Storage";

type SetStorage = import("react").Dispatch<import("react").SetStateAction<UI_Storage>>;

export function useNavigationSettings(Storage: UI_Storage, Set_Storage: SetStorage) {
  const navMode = Storage.Navigation.navMode;
  const pinnedIds = Storage.Navigation.pinnedIds;
  const startPage = Storage.Navigation.startPage;

  const Set_Start_Page = useCallback((Value: UI_Start_Page) => {
    Set_Storage((Previous) => {
      const Effective_Value = Previous.Navigation.navMode === "bar" && Value === "home" ? "quran" : Value;
      return {
        ...Previous,
        Navigation: {
          ...Previous.Navigation,
          startPage: Effective_Value,
        },
      };
    });
  }, []);

  const Set_Nav_Mode = useCallback((Value: UI_Nav_Mode) => {
    Set_Storage((Previous) => ({
      ...Previous,
      Navigation: {
        ...(Previous.Navigation ?? DEFAULT_UI_NAVIGATION),
        navMode: Value,
        startPage: Value === "bar" && Previous.Navigation.startPage === "home" ? "quran" : Previous.Navigation.startPage,
        pinnedIds: Previous.Navigation.pinnedIds,
      },
    }));
  }, []);

  const Set_Pinned_Ids = useCallback((Value: UI_Navigation_ID[]) => {
    const Safe_IDs = Array.from(new Set(Value.filter((ID) => ID !== "more")));
    Set_Storage((Previous) => ({
      ...Previous,
      Navigation: {
        ...(Previous.Navigation ?? DEFAULT_UI_NAVIGATION),
        pinnedIds: Safe_IDs,
      },
    }));
  }, []);

  const Reset_Navigation_Settings = useCallback(() => {
    Set_Storage((Previous) => ({
      ...Previous,
      Navigation: {
        navMode: DEFAULT_UI_NAVIGATION.navMode,
        pinnedIds: [...DEFAULT_UI_NAVIGATION.pinnedIds],
        startPage: DEFAULT_UI_NAVIGATION.startPage,
      },
    }));
  }, []);

  return { navMode, pinnedIds, startPage, Set_Start_Page, Set_Nav_Mode, Set_Pinned_Ids, Reset_Navigation_Settings };
}

// Public storage contract exports.
/** Primary navigation preferences and defaults. */
export {
  UI_NAVIGATION_IDS,
  DEFAULT_UI_NAVIGATION,
  Sanitize_UI_Navigation_Settings,
} from "../../Storage";
export type {
  UI_Navigation_ID,
  UI_Nav_Mode,
  UI_Start_Page,
  UI_Navigation_Settings,
} from "../../Storage";
