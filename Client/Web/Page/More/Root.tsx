import { Button } from "@Web/Component/UI/Button/Index";
import { UI, Use_UI } from "@Web/Context/UI/Index";
import { Use_Translation } from "@/Hook/Use-Translation";
import {
  Get_Navigation_Items,
  Get_Unpinned_Navigation_Items,
} from "@Web/Component/UI/Page/Navigation";

/** `/More` lists every navigation destination that is not currently pinned. */
export default function More_Root() {
  const { t, Is_RTL } = Use_Translation();
  const { pinnedIds, navMode, startPage } = Use_UI();
  const Nav_Translations = (t as unknown as { nav?: unknown }).nav;
  const Items = Get_Navigation_Items(Nav_Translations);
  const Unpinned_Items = Get_Unpinned_Navigation_Items(pinnedIds, Items).filter((Item) => !(navMode === "bar" && startPage === Item.id));

  return (
    <UI>
      <div className="w-full" dir={Is_RTL ? "rtl" : "ltr"}>
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {Unpinned_Items.map((Item) => (
            <div key={Item.id} className="w-full min-w-0">
              <Button
                Label={Item.label}
                Navigate_To={Item.path}
                Height={64}
              />
            </div>
          ))}
          {Unpinned_Items.length === 0 && (
            <p className="col-span-full text-center text-sm text-muted-foreground">
              All navigation items are pinned.
            </p>
          )}
        </div>
      </div>
    </UI>
  );
}
