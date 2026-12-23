import { useLocation, useNavigate } from "react-router-dom";
import { Use_Translation } from "@/Hook/Use-Translation";
import type { UI_Navigation_ID } from "@Web/Context/UI_Storage";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Get_Navigation_Items, Get_Pinned_Navigation_Items } from "./Navigation";

interface Navigation_Bar_Properties { pinnedIds: UI_Navigation_ID[]; startPage: "home" | UI_Navigation_ID; }

/** Centered fixed navigation rendered by the shared UI page wrapper. */
export function Navigation_Bar({ pinnedIds, startPage }: Navigation_Bar_Properties) {
  const { t, Is_RTL } = Use_Translation();
  const Location = useLocation();
  const Navigate = useNavigate();
  const Nav_Translations = (t as unknown as { nav?: unknown }).nav;
  const Items = Get_Navigation_Items(Nav_Translations);
  const Pinned_Items = Get_Pinned_Navigation_Items(pinnedIds, Items);
  const Start_Item = Items.find((Item) => Item.id === startPage);
  const More_Item = Items.find((Item) => Item.id === "more");
  const Main_Items = Start_Item && !Pinned_Items.some((Item) => Item.id === Start_Item.id)
    ? [Start_Item, ...Pinned_Items]
    : Pinned_Items;
  const Visible_Items = More_Item ? [...Main_Items, More_Item] : Main_Items;
  const Active = Visible_Items.find((Item) => Location.pathname === Item.path || Location.pathname.startsWith(Item.path + "/"));
  const Options = Visible_Items.map((Item) => ({ Value: Item.path, Label: Item.label }));

  return (
    <nav aria-label="Primary navigation" dir={Is_RTL ? "rtl" : "ltr"}
      className="fixed inset-x-0 bottom-0 z-[60] bg-background/95 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-screen-xl justify-center px-3 py-2">
        <div className="w-full max-w-3xl">
          <Segmented_Control Options={Options} Value={Active?.path ?? Visible_Items[0]?.path ?? "/Quran"}
            On_Change={(Value) => Navigate(Value)} Variant="Primary" />
        </div>
      </div>
    </nav>
  );
}

export default Navigation_Bar;
