import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Minus, Search, X } from "lucide-react";
import { Use_Course_Language } from "@/Hook/Use-Course-Language";
import { Use_App } from "@Web/Context/App";
import { Use_UI } from "@Web/Context/UI";
import { Button } from "@Web/Component/UI/Button/Index";
import { SlidingPill } from "@Web/Component/UI/Sliding-Pill";

type Mode_Type = "add" | "delete";

// Alle taalpagina's: /Ilm/Language, /Ilm/Language/English, ...
export const Is_Ilm_Language_Path = (Pathname: string) =>
  /^\/ilm\/language(\/|$)/i.test(Pathname);

const Button_Size = 48;
const Open_Width = 288;

const Pill_Options = [
  { id: "add", icon: <Plus className="h-4 w-4 stroke-[2.5]" /> },
  { id: "delete", icon: <Minus className="h-4 w-4 stroke-[2.5]" /> },
];

export function Add() {
  const navigate = useNavigate();
  const { t } = Use_Course_Language();
  const { Resolved_Theme } = Use_UI();
  const {
    Set_Learning_Language,
    Remove_Course,
    Inactive_Languages = [],
    Active_Languages = [],
  } = Use_App();

  const Root_Reference = useRef<HTMLDivElement>(null);
  const [Is_Open, Set_Is_Open] = useState(false);
  const [Is_Search_Open, Set_Is_Search_Open] = useState(false);
  const [Search_Query, Set_Search_Query] = useState("");
  const [Mode, Set_Mode] = useState<Mode_Type>("add");

  const Has_Active = Active_Languages.length > 0;
  const Has_Inactive = Inactive_Languages.length > 0;
  const Has_Both_Modes = Has_Active && Has_Inactive;
  const Is_Dark = Resolved_Theme === "Dark";

  // Items hebben het tegenovergestelde thema van het paneel.
  const Item_Theme = Is_Dark ? "Light" : "Dark";

  // Kies bij openen de juiste modus. Sluiten reset ook de zoekinterface.
  useEffect(() => {
    if (Is_Open) {
      if (Has_Inactive) Set_Mode("add");
      else if (Has_Active) Set_Mode("delete");
    } else {
      Set_Search_Query("");
      Set_Is_Search_Open(false);
    }
  }, [Is_Open, Has_Inactive, Has_Active]);

  // Buiten klikken of Escape sluit het menu. Hover verandert de open-status niet.
  useEffect(() => {
    if (!Is_Open) return;

    const Handle_Pointer_Down = (Event: PointerEvent) => {
      if (!Root_Reference.current?.contains(Event.target as Node)) {
        Set_Is_Open(false);
      }
    };
    const Handle_Key_Down = (Event: KeyboardEvent) => {
      if (Event.key === "Escape") Set_Is_Open(false);
    };

    document.addEventListener("pointerdown", Handle_Pointer_Down);
    document.addEventListener("keydown", Handle_Key_Down);
    return () => {
      document.removeEventListener("pointerdown", Handle_Pointer_Down);
      document.removeEventListener("keydown", Handle_Key_Down);
    };
  }, [Is_Open]);

  const Current_List = Mode === "add" ? Inactive_Languages : Active_Languages;
  const Query = Search_Query.toLowerCase().trim();
  const Filtered_Languages = Current_List.filter(
    (Language) => !Query || Language.toLowerCase().includes(Query)
  );

  const Handle_Pick = (Name: string) => {
    Set_Is_Open(false);
    if (Mode === "add") {
      Set_Learning_Language(Name);
      navigate(`/Ilm/Language/${encodeURIComponent(Name)}`);
    } else {
      Remove_Course(Name);
      navigate("/Ilm/Language");
    }
  };

  const Trigger_Icon = Is_Open ? (
    <X className="h-5 w-5" />
  ) : Has_Inactive ? (
    <Plus className="h-5 w-5" />
  ) : (
    <Minus className="h-5 w-5" />
  );

  return (
    <div
      ref={Root_Reference}
      dir="ltr"
      className="relative z-[60] inline-flex shrink-0"
      style={{
        width: Is_Open ? Open_Width : Button_Size,
        height: Button_Size,
      }}
    >
      {Is_Open && (
        <div
          className="absolute left-0 top-0 z-[61] flex h-12 items-center gap-2"
          style={{ right: Button_Size }}
        >
          {Has_Both_Modes && (
            <div className="shrink-0">
              <SlidingPill
                options={Pill_Options}
                value={Mode}
                On_Change={(Value) => Set_Mode(Value as Mode_Type)}
                size="sm"
              />
            </div>
          )}

          <div
            className="min-w-0 overflow-hidden transition-[flex-basis,opacity] duration-300 ease-out"
            style={{
              flex: Is_Search_Open ? "1 1 0%" : "0 0 0px",
              opacity: Is_Search_Open ? 1 : 0,
            }}
            aria-hidden={!Is_Search_Open}
          >
            <div
              className="flex h-9 w-full min-w-0 items-center rounded-full border px-3 shadow-sm"
              style={{
                backgroundColor: Is_Dark ? "#0f172a" : "#ffffff",
                borderColor: Is_Dark ? "rgba(148,163,184,0.28)" : "#e2e8f0",
                color: Is_Dark ? "#f8fafc" : "#0f172a",
              }}
            >
              <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
              <input
                autoFocus={Is_Search_Open}
                tabIndex={Is_Search_Open ? 0 : -1}
                type="text"
                placeholder="Search language..."
                value={Search_Query}
                onChange={(Event) => Set_Search_Query(Event.target.value)}
                className="h-full w-full min-w-0 bg-transparent text-xs placeholder:text-slate-400 focus:outline-none"
                aria-label="Search languages"
              />
              {Search_Query.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => Set_Search_Query("")}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-500"
                  style={{ transition: "none" }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <Button
            Icon={<Search className="h-5 w-5" />}
            On_Click={() => {
              Set_Is_Search_Open((Previous) => !Previous);
              if (Is_Search_Open) Set_Search_Query("");
            }}
            aria-label={Is_Search_Open ? "Collapse search" : "Search languages"}
            aria-expanded={Is_Search_Open}
          />
        </div>
      )}

      {/* Close blijft op de rechterrand; het paneel is onafhankelijk gepositioneerd. */}
      <div className="absolute right-0 top-0 z-[63]">
        <Button
          Icon={Trigger_Icon}
          On_Click={() => Set_Is_Open((Previous) => !Previous)}
          aria-label={Is_Open ? "Close menu" : "Open menu"}
          aria-expanded={Is_Open}
          aria-controls="language-picker-panel"
        />
      </div>

      <div
        id="language-picker-panel"
        role="region"
        aria-label="Languages"
        aria-hidden={!Is_Open}
        className="absolute right-0 top-12 z-[62] flex flex-col gap-1.5 rounded-2xl border p-3 shadow-xl transition-[opacity,transform] duration-200 ease-out"
        style={{
          width: Open_Width,
          maxWidth: "min(288px, calc(100vw - 32px))",
          maxHeight: 320,
          overflowY: "auto",
          boxSizing: "border-box",
          backgroundColor: Is_Dark ? "#0f172a" : "#ffffff",
          borderColor: Is_Dark ? "rgba(148,163,184,0.24)" : "rgba(15,23,42,0.10)",
          opacity: Is_Open ? 1 : 0,
          transform: Is_Open ? "translateY(0)" : "translateY(-4px)",
          visibility: Is_Open ? "visible" : "hidden",
          pointerEvents: Is_Open ? "auto" : "none",
        }}
      >
        {Filtered_Languages.map((Language) => (
          <Button
            key={Language}
            Theme={Item_Theme}
            Height={36}
            On_Click={() => Handle_Pick(Language)}
            Label={
              <span className="flex w-full items-center gap-2">
                <span>{Language}</span>
                {Mode === "add" && Language.toLowerCase() === "pashto" && (
                  <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-800">
                    Preview
                  </span>
                )}
              </span>
            }
          />
        ))}

        {Filtered_Languages.length === 0 && (
          <p className="p-6 text-center text-xs opacity-60">
            {Mode === "add"
              ? t("noInactive") || "No remaining tracks to add."
              : t("noActive") || "No active courses found."}
          </p>
        )}
      </div>
    </div>
  );
}
