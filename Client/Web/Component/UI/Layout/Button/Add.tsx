import { useLocation, useNavigate } from "react-router-dom";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Minus, Plus, Search, X } from "lucide-react";

import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { Use_App } from "@Web/Context/App";
import { Use_UI } from "@Web/Context/UI/Index";
import { Button } from "@Web/Component/UI/Button/Index";
import { Dropdown } from "@Web/Component/UI/Dropdown/Index";
import { SlidingPill } from "@Web/Component/UI/Sliding-Pill";

type Mode_Type = "add" | "delete";

const Add_Dropdown_Max_Width = 480;
const Header_Button_Size = 48;
const Header_Padding = 16;

function Get_Panel_Width() {
  return Math.min(
    window.innerWidth - Header_Padding * 2,
    Add_Dropdown_Max_Width
  );
}

interface Add_Properties {
  On_Open_Change?: (Is_Open: boolean) => void;
}

/**
 * Language toevoegen/verwijderen vanuit de Header.
 *
 * Deze knop wordt uitsluitend getoond op /Ilm/Language.
 * Subroutes zoals /Ilm/Language/Arabic en /Ilm zelf tonen de knop niet.
 */
export function Add({ On_Open_Change }: Add_Properties) {
  const { t } = Use_Course_Language();
  const navigate = useNavigate();
  const location = useLocation();
  const { Resolved_Theme } = Use_UI();

  const {
    Set_Learning_Language,
    Remove_Course,
    Inactive_Languages = [],
    Active_Languages = [],
  } = Use_App();

  const [Is_Open, Set_Is_Open] = useState(false);
  const [Is_Searching, Set_Is_Searching] = useState(false);
  const [Search_Query, Set_Search_Query] = useState("");
  const [Mode, Set_Mode] = useState<Mode_Type>("add");

  const Search_Input_Ref = useRef<HTMLInputElement>(null);

  // Net als de footnote: een vaste, gemeten breedte voor het paneel.
  const [Panel_Width, Set_Panel_Width] = useState(Get_Panel_Width);

  useEffect(() => {
    const Update = () => Set_Panel_Width(Get_Panel_Width());
    window.addEventListener("resize", Update);
    return () => window.removeEventListener("resize", Update);
  }, []);

  useEffect(() => {
    On_Open_Change?.(Is_Open);
  }, [Is_Open, On_Open_Change]);

  // Alleen de exacte overzichtspagina. Geen /Ilm en geen geneste routes.
  const Current_Path = location.pathname
    .replace(/\/+$/, "")
    .toLowerCase();

  const Is_Language_Overview = Current_Path === "/ilm/language";

  const Has_Active = Active_Languages.length > 0;
  const Has_Inactive = Inactive_Languages.length > 0;

  useEffect(() => {
    if (!Is_Open) {
      Set_Is_Searching(false);
      Set_Search_Query("");
      return;
    }

    if (Inactive_Languages.length > 0) {
      Set_Mode("add");
    } else if (Active_Languages.length > 0) {
      Set_Mode("delete");
    }
  }, [
    Is_Open,
    Inactive_Languages.length,
    Active_Languages.length,
  ]);

  useEffect(() => {
    if (Is_Searching) {
      Search_Input_Ref.current?.focus();
    }
  }, [Is_Searching]);

  const Current_List = Mode === "add"
    ? Inactive_Languages
    : Active_Languages;

  const Filtered_Languages = useMemo(() => {
    const Query = Search_Query.trim().toLowerCase();

    if (!Query) return Current_List;

    return Current_List.filter((Language) =>
      Language.toLowerCase().includes(Query)
    );
  }, [Current_List, Search_Query]);

  const Handle_Pick = (
    Name: string,
    Close: () => void
  ) => {
    Close();
    Set_Is_Searching(false);
    Set_Search_Query("");

    if (Mode === "add") {
      Set_Learning_Language(Name);
      navigate(`/Ilm/Language/${Name}`);
    } else {
      Remove_Course(Name);
      navigate("/Ilm/Language");
    }
  };

  const Pill_Options = [
    {
      value: "add" as Mode_Type,
      label: "",
      icon: <Plus className="h-4 w-4 stroke-[2.5]" />,
    },
    {
      value: "delete" as Mode_Type,
      label: "",
      icon: <Minus className="h-4 w-4 stroke-[2.5]" />,
    },
  ];

  const Trigger_Icon = !Has_Inactive
    ? <Minus className="h-5 w-5" />
    : <Plus className="h-5 w-5" />;

  if (!Is_Language_Overview) {
    return null;
  }

  return (
    <Dropdown
      Title=""
      Icon={Trigger_Icon}
      Show_Chevron={false}
      Width={Header_Button_Size}
      Expanded_Width={Panel_Width}
      Expand_As_Container
      Height={Header_Button_Size}
      Max_Panel_Height={320}
      Size="icon"
      Variant="Primary"
      Theme={Resolved_Theme}
      Is_Open={Is_Open}
      On_Open_Change={Set_Is_Open}
      Class_Name_String="shrink-0"
      Style_Properties={{
        minHeight: Header_Button_Size,
        padding: 0,
      }}
      aria-label="Add or remove language"
      // Inhoud begint bovenaan, op dezelfde hoogte als de X (8px van de rand)
      // Per zijde: de korte "padding" overschrijft de paddingTop van Dropdown niet
      Panel_Style_Properties={{
        paddingTop: 8,
        paddingRight: 8,
        paddingBottom: 8,
        paddingLeft: 8,
      }}
      Content={({ Close }) => (
        // Vaste breedte: de inhoud verspringt niet tijdens de animatie
        <div
          className="flex flex-col gap-3 text-left"
          style={{ width: Math.max(0, Panel_Width - 16) }}
        >
          {/* Eén rij: [X van Dropdown] [titel / toggle / zoekveld] [zoeken] */}
          <div
            className="grid items-center gap-2"
            style={{
              height: Header_Button_Size,
              gridTemplateColumns: `${Header_Button_Size}px minmax(0, 1fr) ${Header_Button_Size}px`,
            }}
          >
            {/* Vrije plek waar de X-knop van Dropdown ligt */}
            <span aria-hidden="true" />

            <div className="flex min-w-0 justify-center">
              {Is_Searching ? (
                <div className="flex h-9 w-full min-w-0 items-center gap-2 rounded-full border border-border px-3">
                  <input
                    ref={Search_Input_Ref}
                    type="text"
                    value={Search_Query}
                    onChange={(Event) => Set_Search_Query(Event.target.value)}
                    placeholder="Search language..."
                    className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                  {Search_Query.length > 0 && (
                    <button
                      type="button"
                      onClick={() => Set_Search_Query("")}
                      className="shrink-0 text-muted-foreground"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : Has_Active && Has_Inactive ? (
                <SlidingPill
                  options={Pill_Options}
                  selectedValue={Mode}
                  onChange={(Value) => {
                    Set_Mode(Value as Mode_Type);
                    Set_Search_Query("");
                  }}
                  width="w-20"
                  height="h-8"
                />
              ) : (
                <span className="truncate text-sm font-semibold">
                  {Mode === "add" ? "Add language" : "Remove language"}
                </span>
              )}
            </div>

            {/* Zoeken aan/uit: dezelfde knop, dus geen tweede X */}
            <Button
              Size="icon"
              Width={Header_Button_Size}
              Height={Header_Button_Size}
              Icon={<Search className="h-4 w-4" />}
              On_Click={() => {
                Set_Is_Searching(!Is_Searching);
                Set_Search_Query("");
              }}
              aria-label={Is_Searching ? "Close search" : "Search languages"}
              aria-pressed={Is_Searching}
            />
          </div>

          <div className="flex max-h-60 flex-col gap-1.5 overflow-y-auto">
            {Filtered_Languages.map((Language) => (
              <Button
                key={Language}
                Label={Language}
                Height={40}
                Width={Math.max(0, Panel_Width - 16)}
                On_Click={() => Handle_Pick(Language, Close)}
                Icon={
                  Mode === "add" &&
                  Language.toLowerCase() === "pashto"
                    ? (
                      <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        Preview
                      </span>
                    )
                    : undefined
                }
              />
            ))}

            {Filtered_Languages.length === 0 && (
              <p className="p-5 text-center text-xs text-muted-foreground">
                {Mode === "add"
                  ? (t("noInactive") || "No remaining tracks to add.")
                  : (t("noActive") || "No active courses found.")}
              </p>
            )}
          </div>
        </div>
      )}
    />
  );
}

export default Add;