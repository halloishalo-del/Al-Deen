import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Settings,
  ArrowLeft,
  Search,
  Home,
  X,
  LogIn,
} from "lucide-react";
import { Use_Scroll_Direction } from "@/Hook/Use-Scroll-Direction";
import { Use_UI } from "@Web/Context/UI/Index";
import { Use_App } from "@Web/Context/App";
import { Use_Translation } from "@/Hook/Use-Translation";
import { Use_Is_Mobile } from "@/Hook/Use-Mobile";
import { Class_Names } from "@/Library/Utility";
import { Button } from "@Web/Component/UI/Button/Index";
import { Input } from "@Web/Component/UI/Input";
import { Container } from "@Web/Component/UI/Container";
import { Search_Input } from "@Web/Component/UI/Layout/Button/Search/Input";
import { Add } from "@Web/Component/UI/Layout/Button/Add";
import { Use_Search } from "@/Hook/Use-Search";
import { Quran_Navigator } from "@Web/Component/UI/Layout/Header/Navigator/Quran";
import {
  Aid_Navigator,
  Is_Aid_Path,
} from "@Web/Component/UI/Layout/Header/Navigator/Aid";
import {
  Hadith_Navigator,
  Is_Hadith_Path,
} from "@Web/Component/UI/Layout/Header/Navigator/Hadith";
import {
  Nav_History,
  Use_Nav_History_Tracker,
} from "@/Hook/Use-Nav-History";
import { Mobile_Settings_Store, Settings_Origin } from "@Web/Page/Settings/Layout/Mobile";
import { Try_Handle_Back } from "@/Hook/Use-Back-Handler";
import {
  Header_Transition_Easing,
  Header_Transition_Ms,
  Header_Visibility,
  Use_Container_Scroll,
} from "@Web/Component/UI/Page_Transition/Header_Offset";
import {
  Use_Page_Transition_Optional,
  Use_Transition_Close_Section,
  Use_Transition_Navigate,
} from "@Web/Component/UI/Page_Transition/Provider";

interface Header_Properties {
  On_Height_Change?: (height: number) => void;
}

const Header_Button_Height = 48;
const Header_Button_Width = 48;
const Header_Icon_Size = 20;

interface Header_Button_Properties {
  Icon?: React.ReactNode;
  Label?: string;
  On_Click?: (Event?: React.MouseEvent<HTMLElement>) => void;
  Width?: number;
  Title?: string;
  "aria-label"?: string;
}

const Header_Button = ({
  Icon,
  Label,
  On_Click,
  Width = Header_Button_Width,
  Title,
  "aria-label": Aria_Label,
}: Header_Button_Properties) => {
  const { Resolved_Theme } = Use_UI();

  return (
    <div
      className="shrink-0"
      style={{ width: Label ? Width : Header_Button_Width }}
      title={Title}
    >
      <Button
        Icon={Icon}
        Label={Label}
        On_Click={On_Click}
        Height={Header_Button_Height}
        Width={Label ? Width : undefined}
        Theme={Resolved_Theme}
        aria-label={Aria_Label}
      />
    </div>
  );
};

function Get_Page_Title(pathname: string): string {
  const Segments = pathname.replace(/\/$/, "").split("/").filter(Boolean);

  if (Segments.length === 0) return "";

  const lastSegment = Segments[Segments.length - 1];

  return lastSegment
    .split("-")
    .map(
      (Kalimah) =>
        Kalimah.charAt(0).toUpperCase() + Kalimah.slice(1)
    )
    .join(" ");
}

function Use_Is_Quran_Path() {
  const Location_Data = useLocation();

  return /^\/Quran\/Surah\/\d+(\/Ayah\/\d+)?/.test(
    Location_Data.pathname
  );
}

export const Header = memo(function Header({
  On_Height_Change,
}: Header_Properties) {
  const { Scroll_Direction } = Use_Scroll_Direction();
  const { Resolved_Theme } = Use_UI();
  const { User } = Use_App();
  const { t, Is_RTL } = Use_Translation();
  const navigate = useNavigate();
  const Transition_Navigate = Use_Transition_Navigate();
  const Close_Transition_Section = Use_Transition_Close_Section();
  const Page_Transition_State = Use_Page_Transition_Optional();
  const Location_Data = useLocation();
  const Is_Mobile = Use_Is_Mobile();

  Use_Nav_History_Tracker();

  const [Is_Search_Mode, Set_Is_Search_Mode] = useState(false);

  const {
    query,
    Set_Query,
    Category,
    Set_Category,
    Results,
    Selected_Index,
    Set_Selected_Index,
  } = Use_Search();

  const [Mobile_Settings, Set_Mobile_Settings] = useState(
    () => Mobile_Settings_Store.getState()
  );

  const [Settings_Search_Active, Set_Settings_Search_Active] =
    useState(false);

  const [Settings_Search_Value, Set_Settings_Search_Value] =
    useState("");

  const [Is_Aid_Open, Set_Is_Aid_Open] = useState(false);
  const [Is_Add_Open, Set_Is_Add_Open] = useState(false);

  const Left_Ref = useRef<HTMLDivElement>(null);
  const Right_Ref = useRef<HTMLDivElement>(null);
  const Add_Box_Ref = useRef<HTMLDivElement>(null);

  const Header_Ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const Element = Header_Ref.current;

    if (!Element) return;

    const Update_Height = () => {
      const Height = Element.getBoundingClientRect().height;
      On_Height_Change?.(Height);
    };

    Update_Height();

    const Observer = new ResizeObserver(Update_Height);
    Observer.observe(Element);

    return () => Observer.disconnect();
  }, [On_Height_Change]);

  useEffect(() => {
    const unsub = Mobile_Settings_Store.subscribe(() => {
      const state = Mobile_Settings_Store.getState();
      Set_Mobile_Settings(state);
      Set_Settings_Search_Active(state.Is_Search_Mode);
    });

    return unsub;
  }, []);

  const Search_Container_Ref = useRef<HTMLDivElement>(null);
  const Search_Input_Ref = useRef<HTMLInputElement>(null);
  const Settings_Search_Input_Ref = useRef<HTMLInputElement>(null);
  const Dropdown_Menu_Ref = useRef<HTMLDivElement>(null);

  const Container_Direction = Use_Container_Scroll();
  const Should_Hide = Scroll_Direction === "down";
  const Is_Home = Location_Data.pathname === "/";
  const Is_Settings_Path = Location_Data.pathname
    .toLowerCase()
    .startsWith("/settings");
  const Is_Mobile_Settings_Open = Is_Mobile && Is_Settings_Path;

  const Is_Quran_Path = Use_Is_Quran_Path();
  const Aid_Path = Is_Aid_Path(Location_Data.pathname);
  const Hadith_Path = Is_Hadith_Path(Location_Data.pathname);

  const Uses_Container_Scroll = Is_Settings_Path && !Is_Mobile;

  const Is_Header_Hidden = Uses_Container_Scroll
    ? Container_Direction === "down"
    : Should_Hide && !(Aid_Path && Is_Aid_Open) && !Is_Add_Open;

  useEffect(() => {
    Header_Visibility.Set_Hidden(Is_Header_Hidden);
  }, [Is_Header_Hidden]);

  useEffect(() => () => Header_Visibility.Reset(), []);

  useEffect(() => {
    Set_Is_Aid_Open(false);
    Set_Is_Add_Open(false);
  }, [Location_Data.pathname]);

  useEffect(() => {
    if (!Is_Settings_Path) {
      Settings_Origin.Set(Location_Data.pathname + Location_Data.search);
    }
  }, [Is_Settings_Path, Location_Data.pathname, Location_Data.search]);

  useEffect(() => {
    const Handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();

        if (Is_Mobile_Settings_Open) return;

        Set_Is_Search_Mode((prev) => !prev);
      }
    };

    document.addEventListener("keydown", Handler);

    return () => document.removeEventListener("keydown", Handler);
  }, [Is_Mobile_Settings_Open]);

  useEffect(() => {
    if (Is_Search_Mode && Search_Input_Ref.current) {
      Search_Input_Ref.current.focus();
    }
  }, [Is_Search_Mode]);

  useEffect(() => {
    if (
      Settings_Search_Active &&
      Settings_Search_Input_Ref.current
    ) {
      Settings_Search_Input_Ref.current.focus();
    }

    if (!Settings_Search_Active) {
      Set_Settings_Search_Value("");
    }
  }, [Settings_Search_Active]);

  useEffect(() => {
    if (!Is_Settings_Path && Settings_Search_Active) {
      Mobile_Settings_Store.Exit_Search_Mode();
    }
  }, [Is_Settings_Path, Settings_Search_Active]);

  useEffect(() => {
    if (!Is_Search_Mode) return;

    const Handle_Click_Outside = (e: MouseEvent) => {
      const target = e.target as Node;

      if (Search_Container_Ref.current?.contains(target)) return;
      if (Dropdown_Menu_Ref.current?.contains(target)) return;

      Close_Search_Mode();
    };

    document.addEventListener("mousedown", Handle_Click_Outside);

    return () =>
      document.removeEventListener(
        "mousedown",
        Handle_Click_Outside
      );
  }, [Is_Search_Mode]);

  const Close_Search_Mode = () => {
    Set_Is_Search_Mode(false);
    Set_Query("");
    Set_Category("Pages");
  };

  const Handle_Back = useCallback(() => {
    if (Is_Search_Mode) {
      Close_Search_Mode();
      return;
    }

    if (Page_Transition_State?.Is_Transitioning) return;

    if (Try_Handle_Back()) return;

    if (Is_Mobile_Settings_Open) {
      Mobile_Settings_Store.Go_Back();
      return;
    }

    if (Is_Settings_Path) {
      Close_Transition_Section(() => navigate(Settings_Origin.Get() ?? "/"));
      return;
    }

    if (Is_Home) return;

    const target = Nav_History.Pop_Distinct(
      Location_Data.pathname
    );

    if (target) {
      navigate(target);
      return;
    }

    const Segments = Location_Data.pathname
      .replace(/\/$/, "")
      .split("/")
      .filter(Boolean);

    if (Segments.length <= 1) {
      navigate("/");
      return;
    }

    Segments.pop();
    navigate("/" + Segments.join("/"));
  }, [
    Is_Search_Mode,
    Is_Mobile_Settings_Open,
    Is_Settings_Path,
    Is_Home,
    navigate,
    Close_Transition_Section,
    Page_Transition_State?.Is_Transitioning,
    Location_Data.pathname,
  ]);

  const Show_Regular_Back = !Is_Home || Is_Settings_Path;
  const Show_Back_Button = Show_Regular_Back || Is_Search_Mode;

  const Handle_Result_Click = (path: string) => {
    navigate(path);
    Close_Search_Mode();
  };

  const Handle_See_All = () => {
    navigate(
      `/Search?q=${encodeURIComponent(query)}&Category=${Category}`
    );

    Close_Search_Mode();
  };

  const Handle_Key_Down = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();

      Set_Selected_Index((prev) =>
        Math.min(prev + 1, Results.length - 1)
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();

      Set_Selected_Index((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      if (Results.length > 0 && Selected_Index >= 0) {
        Handle_Result_Click(Results[Selected_Index].path);
      } else if (query.trim()) {
        Handle_See_All();
      }
    } else if (e.key === "Escape") {
      Close_Search_Mode();
    }
  };

  const Handle_Search_Click = () => {
    if (Is_Mobile_Settings_Open) {
      Mobile_Settings_Store.Enter_Search_Mode(() => {
        Set_Settings_Search_Value("");
      });

      return;
    }

    Set_Is_Search_Mode(true);
  };

  const Handle_Settings_Search_Change = (v: string) => {
    Set_Settings_Search_Value(v);
    Mobile_Settings_Store.Set_Search_Query(v);
  };

  const Exit_Settings_Search = () => {
    Mobile_Settings_Store.Exit_Search_Mode();
  };

  const Handle_Settings_Click = useCallback(
    (Event?: React.MouseEvent<HTMLElement>) => {
      const Element = Event?.currentTarget ?? null;
      Transition_Navigate("/Settings", Element, "", {
        Theme: Resolved_Theme,
        Icon: <Settings size={Header_Icon_Size} />,
      });
    },
    [Transition_Navigate, Resolved_Theme]
  );

  const Back_Icon = (
    <ArrowLeft
      size={Header_Icon_Size}
      className={Class_Names(Is_RTL && "rotate-180")}
    />
  );

  const Is_Ilm_Language_Overview =
    Location_Data.pathname.replace(/\/+$/, "").toLowerCase() ===
    "/ilm/language";

  // Zoals in de AYAH card: de groeiende Add-container duwt zijn buren weg.
  // Eerst groeit hij tot de schermrand, daarna schuift ook links eruit.
  useLayoutEffect(() => {
    const Left = Left_Ref.current;
    const Right = Right_Ref.current;
    const Box = Add_Box_Ref.current;
    if (!Left || !Right || !Box) return;

    const Update = () => {
      const Screen = document.documentElement.clientWidth;
      const Direction = Is_RTL ? -1 : 1;
      // Afstand vanaf de startrand (links, of rechts bij RTL)
      const Start = (Element: HTMLElement) =>
        Is_RTL
          ? Screen - Element.offsetLeft - Element.offsetWidth
          : Element.offsetLeft;

      const Box_Start =
        Start(Left) +
        (Is_RTL
          ? Left.offsetWidth - Box.offsetLeft - Box.offsetWidth
          : Box.offsetLeft);

      const Left_Shift = Math.max(
        0,
        Box_Start + Box.offsetWidth - (Screen - 16)
      );
      const Right_Shift = Math.max(
        0,
        Box_Start - Left_Shift + Box.offsetWidth + 8 - Start(Right)
      );

      Left.style.transform = `translateX(${-Left_Shift * Direction}px)`;
      Right.style.transform = `translateX(${Right_Shift * Direction}px)`;
    };

    const Reset = () => {
      Left.style.transform = "";
      Right.style.transform = "";
    };

    // Alleen verschuiven wanneer Add breder is dan zijn knop
    const Apply = () => (Box.offsetWidth > 48 ? Update() : Reset());

    Apply();
    const Observer = new ResizeObserver(Apply);
    Observer.observe(Box);
    window.addEventListener("resize", Apply);

    return () => {
      Observer.disconnect();
      window.removeEventListener("resize", Apply);
      Reset();
    };
  }, [
    Is_Ilm_Language_Overview,
    Is_Search_Mode,
    Is_Mobile_Settings_Open,
    Is_RTL,
  ]);

  const Render_Left_Content = () => {
    if (Is_Mobile_Settings_Open) {
      if (Settings_Search_Active) {
        return (
          <>
            <Header_Button
              On_Click={Exit_Settings_Search}
              aria-label="Back"
              Icon={Back_Icon}
            />

            <div className="flex-1 min-w-0">
              <Input
                ref={Settings_Search_Input_Ref}
                placeholder="Search Settings"
                value={Settings_Search_Value}
                On_Change={(e) =>
                  Handle_Settings_Search_Change(e.target.value)
                }
                className="h-8 sm:h-9 text-sm"
              />
            </div>
          </>
        );
      }

      return (
        <>
          <Header_Button
            On_Click={Handle_Back}
            aria-label={
              Mobile_Settings.Show_Back_Button ? "Back" : "Close"
            }
            Icon={
              Mobile_Settings.Show_Back_Button ? (
                Back_Icon
              ) : (
                <X size={Header_Icon_Size} />
              )
            }
          />

          <Container
            Theme={Resolved_Theme}
            className="!py-1 !px-3 inline-flex w-auto max-w-[70%]"
          >
            <span className="text-sm font-medium truncate">
              {Mobile_Settings.title}
            </span>
          </Container>
        </>
      );
    }

    if (!Show_Back_Button) {
      if (!Is_Home && !Is_Search_Mode) {
        return (
          <Header_Button
            On_Click={() => navigate("/")}
            aria-label="Home"
            Icon={<Home size={Header_Icon_Size} />}
          />
        );
      }

      return null;
    }

    return (
      <>
        {!(Aid_Path && Is_Mobile && Is_Aid_Open) && (
          <Header_Button
            On_Click={Handle_Back}
            aria-label="Back"
            Icon={Back_Icon}
          />
        )}

        {!Is_Search_Mode &&
          (Is_Quran_Path ? (
            <Quran_Navigator />
          ) : Aid_Path ? (
            <Aid_Navigator
              On_Open_Change={Set_Is_Aid_Open}
            />
          ) : Hadith_Path ? (
            <Hadith_Navigator />
          ) : (
            <>
              <Header_Button
                Label={Get_Page_Title(Location_Data.pathname)}
                Width={Is_Mobile ? 160 : 200}
              />

              {Is_Ilm_Language_Overview && (
                // self-start: het paneel groeit naar beneden, niet naar boven
                <div
                  ref={Add_Box_Ref}
                  className="flex h-12 w-fit shrink-0 items-start self-start"
                >
                  <Add On_Open_Change={Set_Is_Add_Open} />
                </div>
              )}
            </>
          ))}
      </>
    );
  };

  const Hide_Right_Settings_Buttons = Is_Settings_Path;

  return (
    <header
      ref={Header_Ref}
      data-app-header
      className={Class_Names(
        "fixed top-0 left-0 right-0 z-50 transition-all flex justify-between items-center px-4 pt-4 isolate",
        Aid_Path && Is_Aid_Open && "max-sm:px-0 max-sm:pt-0 max-sm:pb-0",
        Is_Header_Hidden
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      )}
      style={{
        transitionDuration: `${Header_Transition_Ms}ms`,
        transitionTimingFunction: Header_Transition_Easing,
      }}
      dir={Is_RTL ? "rtl" : "ltr"}
    >
      <div
        ref={Left_Ref}
        className={Class_Names(
          "relative flex items-center min-w-0 flex-1 z-10",
          Aid_Path && Is_Aid_Open
            ? "max-sm:gap-0 max-sm:h-auto"
            : "gap-2 h-12"
        )}
      >
        {Render_Left_Content()}
      </div>

      <div
        ref={Right_Ref}
        className="relative z-10 flex items-center gap-2 shrink-0 ml-2"
      >
        {Is_Search_Mode && !Is_Mobile_Settings_Open ? (
          <div
            ref={Search_Container_Ref}
            className={Class_Names(
              "transition-all duration-300 ease-out",
              Is_Mobile
                ? "w-[calc(100vw-96px)]"
                : "w-[340px]"
            )}
          >
            <Search_Input
              query={query}
              Set_Query={Set_Query}
              Category={Category}
              Set_Category={Set_Category}
              On_Search={Handle_See_All}
              Input_Reference={Search_Input_Ref}
              onKeyDown={Handle_Key_Down}
              Results={Results}
              Selected_Index={Selected_Index}
              On_Result_Click={Handle_Result_Click}
              On_See_All={Handle_See_All}
              Dropdown_Menu_Ref={Dropdown_Menu_Ref}
              Is_Mobile={false}
            />
          </div>
        ) : (
          !(Aid_Path && Is_Aid_Open) && (
            <div className="flex items-center gap-2 h-12">
              {!(Is_Mobile_Settings_Open && Settings_Search_Active) && (
                <Header_Button
                  On_Click={Handle_Search_Click}
                  aria-label="Search"
                  Icon={<Search size={Header_Icon_Size} />}
                />
              )}

              {!Hide_Right_Settings_Buttons && (
                <>
                  <Header_Button
                    On_Click={Handle_Settings_Click}
                    aria-label="Settings"
                    Icon={<Settings size={Header_Icon_Size} />}
                  />

                  {!User && (
                    <Header_Button
                      On_Click={() => navigate("/Sign-In")}
                      aria-label="Sign In"
                      Title="Sign In"
                      Icon={<LogIn size={Header_Icon_Size} />}
                    />
                  )}
                </>
              )}
            </div>
          )
        )}
      </div>
    </header>
  );
});