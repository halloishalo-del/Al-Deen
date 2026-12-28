export { UI, UI_Provider, Use_UI, default } from "./Provider";
export { Deep_Merge } from "./Settings/Element/Helpers";
export { UI_Text_Scale_Min, UI_Text_Scale_Max } from "./Context";
export type {
  UI_Context_Type,
  Theme_Preference,
  Text_Size,
  UI_Web_Renderer,
} from "./Context";
export type * from "./Types";

// Quran state is exposed through Use_UI and mounted by UI_Provider.
export type * from "./Settings/Page/Quran";
// Navigation runtime is mounted automatically by UI_Provider.
export { useNavTransition, type TransitionItem } from "./Navigation";
