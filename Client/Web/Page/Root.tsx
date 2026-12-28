import { Button } from "@Web/Component/UI/Button/Index";
import { Navigate } from "react-router-dom";
import { UI, Use_UI } from "@Web/Context/UI/Index";
import { Use_Translation } from "@/Hook/Use-Translation";
import {
  Get_Navigation_Items,
  Get_Pinned_Navigation_Items,
  Get_Start_Page_Path,
} from "@Web/Component/UI/Page/Navigation";

const Root = () => {
  const { t, Is_RTL } = Use_Translation();
  const { navMode, pinnedIds, startPage } = Use_UI();
  const Nav_Translations = (t as unknown as { nav?: unknown }).nav;
  const Items = Get_Navigation_Items(Nav_Translations);
  const Pinned_Items = Get_Pinned_Navigation_Items(pinnedIds, Items);
  const More_Item = Items.find((Item) => Item.id === "more");
  const Home_Items = More_Item ? [...Pinned_Items, More_Item] : Pinned_Items;

  // In bar mode, the shared UI wrapper renders navigation on every page.
  // The home-page button grid is only used in buttons mode.
  return (
    <UI>
      {navMode === "bar" ? <Navigate to={Get_Start_Page_Path(startPage === "home" ? "quran" : startPage)} replace /> : (
        <div className="w-full" dir={Is_RTL ? "rtl" : "ltr"}>
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {Home_Items.map((Item) => (
              <div key={Item.id} className="w-full min-w-0">
                <Button
                  Label={Item.label}
                  Navigate_To={Item.path}
                  Height={64}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </UI>
  );
};

export default Root;

// Re-export the shared registry for other page-level navigation consumers.
export { Navigation_Items } from "@Web/Component/UI/Page/Navigation";
