import { useCallback, useMemo, useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { UI_Navigation_ID, UI_Nav_Mode, UI_Start_Page } from "@Web/Context/UI/Types";
import { Use_Translation } from "@/Hook/Use-Translation";
import { Get_Navigation_Items, Get_Start_Page_Path } from "@Web/Component/UI/Page/Navigation";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";

export function Navigation_Section() {
  const { t, Is_RTL } = Use_Translation();
  const { navMode, pinnedIds, startPage, Set_Nav_Mode, Set_Pinned_Ids, Set_Start_Page, Reset_Navigation_Settings } = Use_UI();
  const Nav_Translations = (t as unknown as { nav?: unknown }).nav;
  const Items = Get_Navigation_Items(Nav_Translations).filter((Item) => Item.id !== "more");
  const [Open_Sections, Set_Open_Sections] = useState<Record<string, boolean>>({ Style: true, Start: true, Pinned: true });
  const Toggle_Section = useCallback((Key: string) => {
    Set_Open_Sections((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));
  }, []);
  const Mode_Options = [
    { Value: "buttons", Label: "Buttons" },
    { Value: "bar", Label: "Navigation bar" },
  ];
  const Start_Page_Options = useMemo(() => [
    ...(navMode === "buttons" ? [{ Value: "home", Label: "Home (/)" }] : []),
    ...Items.map((Item) => ({ Value: Item.id, Label: Item.label })),
  ], [navMode, Items.map((Item) => Item.id + Item.label).join("|")]);

  const Effective_Start_Page: UI_Start_Page = navMode === "bar" && startPage === "home" ? "quran" : startPage;
  const Toggle_Pinned = (ID: UI_Navigation_ID, Checked: boolean) => {
    Set_Pinned_Ids(Checked ? [...pinnedIds, ID] : pinnedIds.filter((Pinned_ID) => Pinned_ID !== ID));
  };

  return (
    <section className="w-full space-y-5" dir={Is_RTL ? "rtl" : "ltr"}>
      <Accordion_Item Title="Navigation style" IsOpen={!!Open_Sections.Style} On_Toggle={() => Toggle_Section("Style")}>
        <div className="mx-auto w-full max-w-md">
          <Segmented_Control Options={Mode_Options} Value={navMode} On_Change={(Value) => Set_Nav_Mode(Value as UI_Nav_Mode)} Variant="Secondary" />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Start page" IsOpen={!!Open_Sections.Start} On_Toggle={() => Toggle_Section("Start")}>
        <div className="w-full overflow-x-auto overscroll-x-contain">
          <div className="mx-auto w-max min-w-full max-w-none px-1">
            <Segmented_Control Options={Start_Page_Options} Value={Effective_Start_Page} On_Change={(Value) => Set_Start_Page(Value as UI_Start_Page)} Variant="Secondary" />
          </div>
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Pinned navigation items" IsOpen={!!Open_Sections.Pinned} On_Toggle={() => Toggle_Section("Pinned")}>
        <div className="space-y-2">
          {Items.map((Item) => {
            const Is_Pinned = pinnedIds.includes(Item.id);
            return <label key={Item.id} className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-md px-2 py-2 hover:bg-muted/50">
              <span className="text-sm font-medium">{Item.label}</span>
              <input type="checkbox" checked={Is_Pinned} onChange={(Event) => Toggle_Pinned(Item.id, Event.target.checked)} className="h-4 w-4 shrink-0 cursor-pointer accent-foreground" />
            </label>;
          })}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{pinnedIds.length} pinned</p>
          <Custom_Button Variant="Secondary" Label="Reset navigation" On_Click={Reset_Navigation_Settings} />
        </div>
      </Accordion_Item>
    </section>
  );
}

export default Navigation_Section;
