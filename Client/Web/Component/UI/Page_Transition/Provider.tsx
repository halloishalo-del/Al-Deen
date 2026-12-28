import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Use_UI } from "@Web/Context/UI/Index";
import { Page_Transition_Types } from "./Type/Index";
import { Default_Page_Transition_Configuration } from "./Preset/Default";
import type {
  Overlay_Extra_Style,
  Overlay_Mode,
  Page_Transition_Origin,
  Page_Transition_Route_Entry,
  Transition_Look,
} from "./Types";

import type {
  Button_State,
  Button_Variant,
  Theme_Mode,
} from "@Web/Component/UI/Button/Types";
import { Default_Button_Configuration } from "@Web/Component/UI/Button/Preset/Default";

export type { Transition_Look };

const Preview_Hold_Ms = 600;
// Elke top-level route vormt automatisch een persistente sectie. Daardoor
// werkt dezelfde coverhiërarchie voor alle modules, waaronder Ilm.
const Get_Sticky_Prefix = (Path: string): string | null => {
  const Normalized = Normalize_Path(Path).toLowerCase();
  if (Normalized === "/") return null;
  const First_Segment = Normalized.split("/").filter(Boolean)[0];
  return First_Segment ? `/${First_Segment}` : null;
};

/* ------------------------------ Types ------------------------------ */

interface Page_Transition_Entry extends Page_Transition_Route_Entry {
  Origin: Page_Transition_Origin;
  Origin_Element?: HTMLElement | null;
  Origin_Key?: string | null;
  Sidebar_Scroll_Container?: HTMLElement | null;
  Sidebar_Scroll_Top?: number | null;
  Target_Position?: Page_Transition_Origin | null;
  Clip_Rect?: Page_Transition_Origin | null;
  Label: string;
  Look: Transition_Look;
}

interface Overlay_State {
  // Uniek per transitie: als key zorgt dit dat elke overlay opnieuw mount.
  Id: number;
  To_Path?: string;
  Origin: Page_Transition_Origin;
  Target_Position?: Page_Transition_Origin | null;
  Clip_Rect?: Page_Transition_Origin | null;
  Label: string;
  Icon?: ReactNode;
  Start_Color: string;
  Start_Text_Color: string;
  Start_Extra: Overlay_Extra_Style;
  Theme: Theme_Mode;
  Target_Theme: Theme_Mode;
  // true = de cover heeft het tegenovergestelde van het app-thema.
  Opposite?: boolean;
  Mode: Overlay_Mode;
  Persist_In_Section?: boolean;
  Settled?: boolean;
  // Een reverse-overlay representeert een bestaande cover die terugklapt.
  // Die blijft de zichtbare surface totdat de sluitanimatie volledig klaar is.
  Is_Back_Transition?: boolean;
  // De originele knop en scrollpositie waarop deze cover is gestart.
  Origin_Element?: HTMLElement | null;
  // Stabiele sidebar-key: de originele subcategorie kan bij inklappen
  // unmounten en na tijdelijk openklappen als nieuw DOM-element terugkomen.
  Origin_Key?: string | null;
  Sidebar_Scroll_Container?: HTMLElement | null;
  Sidebar_Scroll_Top?: number | null;
}

interface Queued_Transition_Item {
  Path: string;
  Origin: Page_Transition_Origin;
  Origin_Element?: HTMLElement | null;
  Sidebar_Scroll_Container?: HTMLElement | null;
  // Scrollpositie op het moment dat de volgende knop wordt aangeklikt.
  Click_Scroll_Top?: number | null;
  Label: string;
  Navigate: () => void;
  Look_Request: Transition_Look;
  On_Previous_Close_Done?: () => void;
}

interface Actions_Type {
  Navigate_With_Transition: (
    Path: string,
    Origin: Page_Transition_Origin,
    Label: string,
    Navigate: () => void,
    Look: Transition_Look,
    Origin_Element?: HTMLElement | null,
    Sidebar_Scroll_Container?: HTMLElement | null,
    On_Previous_Close_Done?: () => void
  ) => void;
  Preview_Transition: (
    Origin: Page_Transition_Origin,
    Label: string,
    Look: Transition_Look
  ) => void;
  Close_Section_Before_Navigation: (
    Navigate: () => void,
    Intermediate_Path?: string
  ) => void;
}

interface State_Type {
  Is_Transitioning: boolean;
  Is_Covered: boolean;
  Cover_Is_Dark: boolean;
  // Of de hoofdcover visueel donker is. Dit is onafhankelijk van de nested cover.
  Main_Cover_Is_Dark: boolean;
  // Thema van de momenteel zichtbare bovenste cover. Cover_Theme blijft als
  // compatibele alias bestaan voor bestaande consumenten.
  Cover_Theme: Theme_Mode;
  Active_Cover_Theme: Theme_Mode;
  // Thema van de eerste/main cover; dit verandert niet wanneer een nested cover opent.
  Main_Cover_Theme: Theme_Mode;
  Active_Transition_Theme: Theme_Mode | null;
  Overlay_Mode: Overlay_Mode | null;
  Is_Settled: boolean;
  // Uiterlijk van het contentvlak binnen een sectie (null = geen vlak).
  Panel: { Is_Dark: boolean; Text_Color: string } | null;
  Cover_Stack_Depth: number;
}

/* ----------------------------- Contexten ---------------------------- */

const Actions_Context = createContext<Actions_Type | undefined>(undefined);
const State_Context = createContext<State_Type | undefined>(undefined);

export const Use_Page_Transition = () => {
  const Context = useContext(State_Context);
  if (!Context) {
    throw new Error("Use_Page_Transition moet binnen Page_Transition_Provider.");
  }
  return Context;
};

export const Use_Page_Transition_Optional = () => useContext(State_Context);

const To_Origin = (Element: HTMLElement): Page_Transition_Origin | null => {
  const Rect = Element.getBoundingClientRect();

  if (Rect.width <= 0 || Rect.height <= 0) return null;

  // Read the radius from the actual rendered origin (the clicked button).
  const Radius_Value = window.getComputedStyle(Element).borderTopLeftRadius;
  const Radius_Parts = Radius_Value.trim().split(/\s+/);
  const To_Pixels = (Value: string, Size: number) => {
    const Parsed = Number.parseFloat(Value);
    if (!Number.isFinite(Parsed)) return 0;
    return Value.endsWith("%") ? (Parsed / 100) * Size : Parsed;
  };
  const Radius_X = To_Pixels(Radius_Parts[0] || "0", Rect.width);
  const Radius_Y = To_Pixels(
    Radius_Parts[1] || Radius_Parts[0] || "0",
    Rect.height
  );
  const Border_Radius = Math.max(
    0,
    Math.min(Radius_X, Radius_Y, Rect.width / 2, Rect.height / 2)
  );

  return {
    X: Rect.left,
    Y: Rect.top,
    Width: Rect.width,
    Height: Rect.height,
    Border_Radius,
  };
};

export const Use_Transition_Navigate = () => {
  const Navigate = useNavigate();
  const Actions = useContext(Actions_Context);

  return useCallback(
    (
      Path: string,
      Element: HTMLElement | null,
      Label = "",
      Look: Transition_Look = {},
      Sidebar_Scroll_Container: HTMLElement | null = null,
      On_Previous_Close_Done?: () => void
    ) => {
      const Go = () => Navigate(Path);
      const Origin = Element ? To_Origin(Element) : null;

      if (!Actions || !Origin) {
        Go();
        return;
      }

      Actions.Navigate_With_Transition(
        Path,
        Origin,
        Label,
        Go,
        Look,
        Element,
        Sidebar_Scroll_Container,
        On_Previous_Close_Done
      );
    },
    [Actions, Navigate]
  );
};

/**
 * Closes an active Expand From Element section cover before leaving section.
 * Other transition types keep their existing router-driven behavior.
 */
export const Use_Transition_Close_Section = () => {
  const Actions = useContext(Actions_Context);

  return useCallback(
    (Navigate: () => void, Intermediate_Path?: string) => {
      if (!Actions) {
        Navigate();
        return;
      }
      Actions.Close_Section_Before_Navigation(Navigate, Intermediate_Path);
    },
    [Actions]
  );
};

export const Use_Transition_Preview = () => {
  const Actions = useContext(Actions_Context);

  return useCallback(
    (Element: HTMLElement | null, Label = "Test", Look: Transition_Look = {}) => {
      const Origin = Element ? To_Origin(Element) : null;

      if (!Actions || !Origin) return;

      Actions.Preview_Transition(Origin, Label, Look);
    },
    [Actions]
  );
};

/* ----------------------------- Helpers ------------------------------ */

const Normalize_Path = (Path: string) =>
  Path.split("?")[0].replace(/\/+$/, "") || "/";


// Na een reload is er geen klik en dus geen transitie geweest. Daarom onthouden
// we in sessionStorage welke pagina bedekt is, zodat de cover er na het laden
// meteen weer staat (zonder animatie). Alleen voor dit tabblad.
const Covered_Storage_Key = "Page_Transition_Covered_Path";

const Read_Covered_Path = (): string | null => {
  try {
    return window.sessionStorage.getItem(Covered_Storage_Key);
  } catch {
    return null;
  }
};

const Write_Covered_Path = (Path: string | null) => {
  try {
    if (Path === null) window.sessionStorage.removeItem(Covered_Storage_Key);
    else window.sessionStorage.setItem(Covered_Storage_Key, Path);
  } catch {
    // sessionStorage kan geblokkeerd zijn; dan is er gewoon geen herstel.
  }
};

const Is_Same_Covered_Page = (Current: string, Stored: string) => {
  const A = Normalize_Path(Current).toLowerCase();
  const B = Normalize_Path(Stored).toLowerCase();
  if (A === B || A.startsWith(B + "/")) return true;
  const Section = Get_Sticky_Prefix(A);
  return Section !== null && Section === Get_Sticky_Prefix(B);
};

// De History-entries van de hoofdcover (pagina -> section of -> /More) worden
// ook onthouden, zodat de cover na een refresh nog met animatie terugklapt naar
// de knop waar hij uit kwam. DOM-elementen en icons kunnen niet opgeslagen worden;
// de positie van de knop (Origin) wel. Entries van sidebar-rijen (Origin_Key)
// worden na een refresh door section zelf opnieuw aangemaakt.
const History_Storage_Key = "Page_Transition_History";

const Persisted_Look_Keys = [
  "Theme",
  "Target_Theme",
  "Variant",
  "State",
  "Color",
  "Text_Color",
  "Border_Radius",
  "Opposite_Theme",
  "Target_Position",
  "Clip_Rect",
] as const;

const Pick_Look = (Look: Transition_Look | undefined): Transition_Look => {
  const Source = (Look ?? {}) as Record<string, unknown>;
  const Result: Record<string, unknown> = {};
  for (const Key of Persisted_Look_Keys) {
    if (Source[Key] !== undefined) Result[Key] = Source[Key];
  }
  return Result as Transition_Look;
};

const Write_Stored_History = (Entries: Page_Transition_Entry[]) => {
  try {
    const Persistable = Entries.filter((Entry) => !Entry.Origin_Key).map(
      (Entry) => ({
        From_Path: Entry.From_Path,
        To_Path: Entry.To_Path,
        Origin: Entry.Origin,
        Target_Position: Entry.Target_Position ?? null,
        Clip_Rect: Entry.Clip_Rect ?? null,
        Label: Entry.Label,
        Look: Pick_Look(Entry.Look),
      })
    );
    if (Persistable.length === 0) {
      window.sessionStorage.removeItem(History_Storage_Key);
    } else {
      window.sessionStorage.setItem(
        History_Storage_Key,
        JSON.stringify(Persistable)
      );
    }
  } catch {
    // Niet kunnen opslaan betekent alleen: geen animatie na een refresh.
  }
};

const Read_Stored_History = (): Page_Transition_Entry[] => {
  try {
    const Raw = window.sessionStorage.getItem(History_Storage_Key);
    if (!Raw) return [];
    const Parsed: unknown = JSON.parse(Raw);
    if (!Array.isArray(Parsed)) return [];
    return Parsed.filter(
      (Entry): Entry is Page_Transition_Entry =>
        Boolean(Entry) &&
        typeof Entry.From_Path === "string" &&
        typeof Entry.To_Path === "string" &&
        Boolean(Entry.Origin) &&
        typeof Entry.Origin.X === "number"
    ).map((Entry) => ({
      ...Entry,
      Look: Entry.Look ?? {},
      Origin_Element: null,
      Origin_Key: null,
    }));
  } catch {
    return [];
  }
};

const Flip_Theme = (Theme: Theme_Mode): Theme_Mode =>
  Theme === "Dark" ? "Light" : "Dark";

/**
 * Bepaalt het thema van de bestemmingscover.
 * - Een expliciete Target_Theme heeft altijd voorrang.
 * - De tweede transitionlaag binnen Settings gebruikt het tegenovergestelde
 *   thema van de actieve parent-cover.
 * - Een gewone/eerste transition behoudt Light als standaarddoelthema.
 */
const Resolve_Target_Theme = (
  Request: Transition_Look | undefined,
  Is_Second_Settings_Transition: boolean,
  Active_Parent: Overlay_State | null | undefined
): Theme_Mode => {
  if (Request?.Target_Theme === "Dark" || Request?.Target_Theme === "Light") {
    return Request.Target_Theme;
  }

  if (Is_Second_Settings_Transition && Active_Parent) {
    return Flip_Theme(Active_Parent.Target_Theme);
  }

  return "Light";
};

const Frames = (Count: number) =>
  new Promise<void>((Resolve) => {
    const Step = (Remaining: number) =>
      requestAnimationFrame(() =>
        Remaining <= 1 ? Resolve() : Step(Remaining - 1)
      );
    Step(Count);
  });

const Restore_Sidebar_Scroll = (
  Container?: HTMLElement | null,
  Scroll_Top?: number | null,
  Anchor_Element?: HTMLElement | null,
  Anchor_Position?: Page_Transition_Origin | null
) => {
  if (!Container || Scroll_Top === null || Scroll_Top === undefined) return;
  if (!Container.isConnected) return;

  const Set_Instantly = (Next_Top: number) => {
    // Voorkom dat een eventuele CSS scroll-behavior:smooth de twee fasen laat
    // overlappen. Het scrollen moet vóór de volgende meting direct klaar zijn.
    const Previous_Behavior = Container.style.scrollBehavior;
    Container.style.scrollBehavior = "auto";
    Container.scrollTop = Math.max(
      0,
      Math.min(Next_Top, Container.scrollHeight - Container.clientHeight)
    );
    Container.style.scrollBehavior = Previous_Behavior;
  };

  Set_Instantly(Scroll_Top);

  // Als de hoogte van de sidebar sinds de momentopname veranderde, kan dezelfde
  // scrollTop niet exact dezelfde schermpositie opleveren. Gebruik daarom de
  // oorspronkelijke knop als anker en corrigeer alleen het resterende verschil.
  if (Anchor_Element?.isConnected && Anchor_Position) {
    const Current_Rect = Anchor_Element.getBoundingClientRect();
    const Delta_Y = Current_Rect.top - Anchor_Position.Y;
    if (Math.abs(Delta_Y) > 0.5) {
      Set_Instantly(Container.scrollTop + Delta_Y);
    }
  }
};

const Get_Origin_Key = (
  Origin_Element?: HTMLElement | null
): string | null => {
  const Wrapper = Origin_Element?.closest(
    "[data-settings-key]"
  ) as HTMLElement | null;
  return Wrapper?.getAttribute("data-settings-key") ?? null;
};

// Zoek een opnieuw gemounte sidebar-knop op basis van zijn stabiele key.
// Een ingeklapte oudercategorie kan de oorspronkelijke DOM-node verwijderen;
// de tijdelijke uitbreiding maakt dezelfde rij opnieuw aan, maar met een
// andere HTMLElement-referentie.
const Resolve_Origin_Element = (
  Origin_Element?: HTMLElement | null,
  Origin_Key?: string | null
): HTMLElement | null => {
  if (Origin_Element?.isConnected) return Origin_Element;
  if (!Origin_Key || typeof document === "undefined") return null;

  const Wrapper = Array.from(
    document.querySelectorAll<HTMLElement>("[data-settings-key]")
  ).find((Element) => Element.getAttribute("data-settings-key") === Origin_Key);

  if (!Wrapper) return null;

  return (
    (Wrapper.querySelector(
      "button, [role='button'], a"
    ) as HTMLElement | null) ?? Wrapper
  );
};

const Find_Origin_Container = (
  Origin: Page_Transition_Origin,
  Origin_Element?: HTMLElement | null
): HTMLElement | null => {
  // Wanneer een exacte bronreferentie is meegegeven, gebruik die dan uitsluitend.
  // Een losgekoppelde bron mag niet worden vervangen door een andere knop op
  // dezelfde viewportcoördinaten.
  if (Origin_Element) {
    if (!Origin_Element.isConnected) return null;
    const section_Wrapper = Origin_Element.closest(
      "[data-settings-key]"
    ) as HTMLElement | null;
    if (section_Wrapper) return section_Wrapper;

    const Interactive = Origin_Element.closest(
      "button, a, [role='button']"
    ) as HTMLElement | null;
    return (
      (Interactive?.parentElement as HTMLElement | null) ??
      Interactive ??
      Origin_Element
    );
  }

  if (typeof document === "undefined") return null;

  const Center_X = Origin.X + Origin.Width / 2;
  const Center_Y = Origin.Y + Origin.Height / 2;
  const Elements = document.elementsFromPoint(Center_X, Center_Y);

  for (const El of Elements) {
    if (!(El instanceof HTMLElement)) continue;
    const Wrapper = El.closest("[data-settings-key]") as HTMLElement | null;
    if (Wrapper) return Wrapper;
  }

  for (const El of Elements) {
    if (!(El instanceof HTMLElement)) continue;
    const Interactive = El.closest(
      "button, a, [role='button']"
    ) as HTMLElement | null;
    if (Interactive) {
      return (Interactive.parentElement as HTMLElement | null) ?? Interactive;
    }
  }

  return null;
};

/* ----------------------------- Provider ----------------------------- */

export const Page_Transition_Provider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const { pathname } = useLocation();
  const Router_Navigate = useNavigate();

  const UI_State = Use_UI();
  const Latest_UI = useRef(UI_State);
  Latest_UI.current = UI_State;

  // Bij het laden: is deze pagina bedekt hoort te zijn? Eenmalig bepaald.
  const Initial_Covered_Ref = useRef<boolean | null>(null);
  if (Initial_Covered_Ref.current === null) {
    const Stored = typeof window === "undefined" ? null : Read_Covered_Path();
    Initial_Covered_Ref.current = Boolean(
      UI_State.Page_Transition_Enabled &&
        Page_Transition_Types[UI_State.Page_Transition_Type]?.Persists_Cover &&
        Stored &&
        Is_Same_Covered_Page(pathname, Stored)
    );
  }

  const Initial_History_Ref = useRef<Page_Transition_Entry[] | null>(null);
  if (Initial_History_Ref.current === null) {
    Initial_History_Ref.current =
      Initial_Covered_Ref.current && typeof window !== "undefined"
        ? Read_Stored_History()
        : [];
  }

  const History_Ref = useRef<Page_Transition_Entry[]>(
    Initial_History_Ref.current
  );
  const Last_Pathname = useRef(Normalize_Path(pathname));
  const Pending_Navigation = useRef<(() => void) | null>(null);
  const Pending_Path = useRef<string | null>(null);
  const Pending_Section_Navigation = useRef<(() => void) | null>(null);
  const Queued_Transition_Ref = useRef<Queued_Transition_Item | null>(null);
  const Waiting_Route = useRef(false);
  const Is_Transitioning_Ref = useRef(false);
  const Is_Preview_Ref = useRef(false);
  const Covered_Ref = useRef(Initial_Covered_Ref.current);
  const Hidden_Element_Ref = useRef<HTMLElement | null>(null);
  const Overlay_Id = useRef(0);
  const Last_Settled_Ref = useRef<Overlay_State | null>(null);
  const Current_Overlay_Ref = useRef<Overlay_State | null>(null);

  const [Overlay, Set_Overlay_State] = useState<Overlay_State | null>(null);
  // De main cover (page -> /section) blijft als vaste onderlaag staan zolang
  // er een categorie-cover boven ligt. Zo klapt de main cover nooit uit of in
  // tijdens het openen van de eerste categorie.
  // Alle eerder geopende, blijvende covers. De actieve overlay staat apart;
  // zo kan iedere route-diepte zijn eigen laag behouden.
  const [Cover_Stack, Set_Cover_Stack] = useState<Overlay_State[]>([]);
  const [Is_Transitioning, Set_Is_Transitioning] = useState(false);
  const [Is_Covered, Set_Is_Covered] = useState(Boolean(Initial_Covered_Ref.current));

  const Set_Overlay = useCallback(
    (
      Updater:
        | Overlay_State
        | null
        | ((Previous: Overlay_State | null) => Overlay_State | null)
    ) => {
      Set_Overlay_State((Previous) => {
        const Next =
          typeof Updater === "function" ? Updater(Previous) : Updater;
        Current_Overlay_Ref.current = Next;
        return Next;
      });
    },
    []
  );

  const Should_Hide_Origin = useCallback(
    () =>
      Page_Transition_Types[Latest_UI.current.Page_Transition_Type]
        ?.Hides_Origin === true,
    []
  );

  const Show_Origin = useCallback(() => {
    const Element = Hidden_Element_Ref.current;
    Hidden_Element_Ref.current = null;

    if (Element) {
      Element.style.visibility = "";
      Element.style.opacity = "";
      Element.style.pointerEvents = "";
    }
  }, []);

  const Hide_Origin = useCallback(
    (Origin: Page_Transition_Origin, Origin_Element?: HTMLElement | null) => {
      if (!Should_Hide_Origin()) return;

      Show_Origin();

      const Element = Find_Origin_Container(Origin, Origin_Element);
      if (!Element) return;

      Element.style.visibility = "hidden";
      Element.style.opacity = "0";
      Element.style.pointerEvents = "none";
      Hidden_Element_Ref.current = Element;
    },
    [Should_Hide_Origin, Show_Origin]
  );

  useEffect(() => Show_Origin, [Show_Origin]);

  // Een persistent settled cover betekent dat de inhoud zich op een
  // transition-surface bevindt. Knoppen op die surface gebruiken het thema
  // tegenovergesteld aan het applicatiethema. Een tijdelijke/openende overlay
  // telt niet als actieve cover: tijdens die fase is de onderliggende pagina
  // nog de actuele surface.
  const Has_Active_Cover = useCallback(() => {
    const Is_Active_Cover = (Layer: Overlay_State | null | undefined) =>
      Boolean(Layer?.Persist_In_Section && Layer.Settled);

    return (
      Is_Active_Cover(Current_Overlay_Ref.current) ||
      Is_Active_Cover(Cover_Stack[Cover_Stack.length - 1]) ||
      Is_Active_Cover(Last_Settled_Ref.current)
    );
  }, [Cover_Stack]);

  const Resolve_Effective_Theme = useCallback(
    (Request: Transition_Look | undefined): Theme_Mode => {
      const UI = Latest_UI.current;
      const Has_Explicit_Theme =
        Request?.Theme === "Dark" || Request?.Theme === "Light";
      const Base_Theme: Theme_Mode =
        Request?.Theme === "Dark"
          ? "Dark"
          : Request?.Theme === "Light"
            ? "Light"
            : UI.Resolved_Theme;

      // Een expliciete Theme/Opposite_Theme blijft een override. Zonder zo'n
      // override volgt de knop de app op Root en de opposite app-theme op een
      // actieve, blijvende transition-cover.
      const Should_Use_Opposite =
        Boolean(Request?.Opposite_Theme) ||
        (!Has_Explicit_Theme &&
          UI.Page_Transition_Enabled &&
          Has_Active_Cover());

      return Should_Use_Opposite ? Flip_Theme(Base_Theme) : Base_Theme;
    },
    [Has_Active_Cover]
  );

  const Get_Button_Look = useCallback(
    (Request: Transition_Look | undefined) => {
      const UI = Latest_UI.current;

      const Variant: Button_Variant =
        Request?.Variant === "Secondary" ? "Secondary" : "Primary";

      const Theme: Theme_Mode = Resolve_Effective_Theme(Request);
      const State: Button_State = Request?.State ?? "Default";

      const Config: any =
        UI.Button_Customization?.[Theme]?.[Variant]?.[State] ??
        Default_Button_Configuration[Theme][Variant][State];

      const Outer_Shadow: string = Config.Shadow || "";
      const Inner_Shadow: string = Config.Glass_Inner_Shadow || "";

      const Extra: Overlay_Extra_Style = {
        Border_Width: Config.Has_Border === true ? 2 : 0,
        Border_Color: Config.Border_Color || "transparent",
        Box_Shadow: [Outer_Shadow, Inner_Shadow]
          .filter((Part) => Part && Part !== "none")
          .join(", "),
        Backdrop_Filter: Config.Glass_Backdrop_Filter || "",
      };

      return {
        Theme,
        Color: Request?.Color || (Config.BG_Color as string),
        Text_Color: Request?.Text_Color || (Config.Text_Color as string),
        Radius: Request?.Border_Radius ?? (Config.Border_Radius as number),
        Extra,
      };
    },
    [Resolve_Effective_Theme]
  );

  // Herbouw de volledige coverstack na een refresh. Wacht eerst tot de UI-
  // instellingen geladen zijn: bij de eerste render kan Page Transition nog
  // uitgeschakeld lijken. Als we dan al "hersteld" markeren, verdwijnt de
  // cover na een refresh van bijvoorbeeld Settings permanent.
  const Did_Restore_Cover_Stack = useRef(false);
  useEffect(() => {
    if (Did_Restore_Cover_Stack.current) return;
    if (!UI_State.Page_Transition_Enabled) return;

    const Type_Module = Page_Transition_Types[UI_State.Page_Transition_Type];
    if (!Type_Module?.Persists_Cover) {
      Did_Restore_Cover_Stack.current = true;
      return;
    }

    const Stored_Path = Read_Covered_Path();
    const Should_Restore = Boolean(
      (Initial_Covered_Ref.current ||
        (Stored_Path && Is_Same_Covered_Page(pathname, Stored_Path))) &&
        Stored_Path &&
        Is_Same_Covered_Page(pathname, Stored_Path)
    );

    if (!Should_Restore) {
      Did_Restore_Cover_Stack.current = true;
      return;
    }

    const Entries =
      History_Ref.current.length > 0
        ? History_Ref.current
        : Read_Stored_History();

    // Zonder history-entry bestaat er geen betrouwbare oorsprong of thema
    // waarmee de cover kan worden opgebouwd. Laat de pagina dan normaal zien.
    if (Entries.length === 0) {
      Did_Restore_Cover_Stack.current = true;
      return;
    }

    Did_Restore_Cover_Stack.current = true;
    History_Ref.current = Entries;

    const Restore_Layer = (Entry: Page_Transition_Entry): Overlay_State => {
      const Look = Get_Button_Look({ ...Entry.Look, State: "Default" });
      const Target_Theme: Theme_Mode =
        Entry.Look?.Target_Theme === "Dark" || Entry.Look?.Target_Theme === "Light"
          ? Entry.Look.Target_Theme
          : "Light";

      return {
        Id: ++Overlay_Id.current,
        To_Path: Entry.To_Path,
        Origin: Entry.Origin,
        Target_Position: Entry.Target_Position ?? null,
        Clip_Rect: Entry.Clip_Rect ?? null,
        Label: Entry.Label,
        Icon: Entry.Look?.Icon,
        Start_Color: Look.Color,
        Start_Text_Color: Look.Text_Color,
        Start_Extra: Look.Extra,
        Theme: Look.Theme,
        Target_Theme,
        Opposite: Boolean(Entry.Look?.Opposite_Theme),
        Mode: "hold",
        Persist_In_Section: true,
        Settled: true,
        Origin_Element: null,
        Origin_Key: Entry.Origin_Key,
        Sidebar_Scroll_Container: null,
        Sidebar_Scroll_Top: Entry.Sidebar_Scroll_Top ?? null,
      };
    };

    const Restored_Layers = Entries.map(Restore_Layer);
    Set_Cover_Stack(Restored_Layers.slice(0, -1));
    const Active_Layer = Restored_Layers[Restored_Layers.length - 1];
    Last_Settled_Ref.current = Active_Layer;
    Current_Overlay_Ref.current = Active_Layer;
    Set_Overlay(Active_Layer);
    Covered_Ref.current = true;
    Set_Is_Covered(true);
  }, [
    Get_Button_Look,
    Set_Overlay,
    UI_State.Page_Transition_Enabled,
    UI_State.Page_Transition_Type,
    pathname,
  ]);

  const Set_Transitioning = useCallback((Value: boolean) => {
    Is_Transitioning_Ref.current = Value;
    Set_Is_Transitioning(Value);
  }, []);

  const Set_Covered = useCallback((Value: boolean) => {
    Covered_Ref.current = Value;
    Set_Is_Covered(Value);
    // Onthoud de bedekte pagina (of wis hem) voor een eventuele reload.
    Write_Covered_Path(Value ? Last_Pathname.current : null);
    if (!Value) Write_Stored_History([]);
  }, []);

  const Is_Destination_Path = useCallback(
    (Path: string) =>
      History_Ref.current.some(
        (Entry) =>
          Path === Entry.To_Path || Path.startsWith(Entry.To_Path + "/")
      ),
    []
  );

  const Start_Transition_Now = useCallback(
    (
      Path: string,
      Origin: Page_Transition_Origin,
      Label: string,
      Navigate: () => void,
      Look_Request: Transition_Look,
      Origin_Element?: HTMLElement | null,
      Sidebar_Scroll_Container?: HTMLElement | null,
      On_Previous_Close_Done?: () => void
    ) => {
      const Target = Normalize_Path(Path);
      const Sidebar_Scroll_Top = Sidebar_Scroll_Container?.scrollTop ?? null;

      // Resolve de actieve parent-cover in volgorde van de actuele
      // navigatiestatus. De parent is nodig om de tweede laag in Settings te
      // herkennen en om daar het doelthema van de bestaande cover te behouden.
      // Het beginthema van een nieuwe overgang wordt altijd opnieuw bepaald
      // vanuit de aangeklikte knop (app-theme zonder cover, opposite app-theme
      // met een actieve cover); het wordt dus niet van de parent overgenomen.
      const Stack_Parent = Cover_Stack[Cover_Stack.length - 1] ?? null;
      const Active_Parent =
        Current_Overlay_Ref.current?.Settled &&
        Current_Overlay_Ref.current.Persist_In_Section
          ? Current_Overlay_Ref.current
          : Stack_Parent?.Persist_In_Section
            ? Stack_Parent
            : Last_Settled_Ref.current?.Persist_In_Section
              ? Last_Settled_Ref.current
              : null;
      const Current_Section = Get_Sticky_Prefix(Last_Pathname.current);
      const Target_Section = Get_Sticky_Prefix(Target);
      const Is_Nested_Section_Navigation =
        Boolean(Active_Parent) &&
        Current_Section !== null &&
        Current_Section === Target_Section &&
        Normalize_Path(Last_Pathname.current) !== Target;

      const Current_Path = Normalize_Path(Last_Pathname.current);
      const Is_Settings_Source = /^\/settings(?:\/|$)/i.test(Current_Path);
      const Is_Settings_Target = /^\/settings(?:\/|$)/i.test(Target);
      const Is_Second_Settings_Transition = Boolean(
        Is_Settings_Source &&
          Is_Settings_Target &&
          Is_Nested_Section_Navigation &&
          Active_Parent
      );

      // Start_Theme is de werkelijke knopconfiguratie: op Root volgt die de
      // app; op een actieve cover is die de opposite van de app. Sla dit
      // opgeloste thema expliciet op en wis Opposite_Theme, zodat herstel/back
      // dezelfde configuratie gebruikt zonder het thema nogmaals om te draaien.
      const Start_Theme = Resolve_Effective_Theme(Look_Request);
      const Target_Theme = Resolve_Target_Theme(
        Look_Request,
        Is_Second_Settings_Transition,
        Active_Parent
      );
      const Effective_Look_Request: Transition_Look = {
        ...Look_Request,
        Theme: Start_Theme,
        Target_Theme,
        Opposite_Theme: false,
      };
      const Look = Get_Button_Look(Effective_Look_Request);
      const Type_Module =
        Page_Transition_Types[Latest_UI.current.Page_Transition_Type];
      const Is_Sticky_Target = Get_Sticky_Prefix(Target) !== null;
      // section is a persistent section for every Expand transition, including
      // mobile routes that do not supply a desktop Target_Position.
      const Has_Section_Target = Type_Module.Persists_Cover && Is_Sticky_Target;

      History_Ref.current.push({
        From_Path: Last_Pathname.current,
        To_Path: Target,
        Origin,
        Origin_Element,
        Origin_Key: Get_Origin_Key(Origin_Element),
        Sidebar_Scroll_Container,
        Sidebar_Scroll_Top,
        Target_Position: Effective_Look_Request?.Target_Position ?? null,
        Clip_Rect: Effective_Look_Request?.Clip_Rect ?? null,
        Label,
        Look: Effective_Look_Request,
      });
      Write_Stored_History(History_Ref.current);

      Is_Preview_Ref.current = false;
      Set_Transitioning(true);
      Pending_Navigation.current = Navigate;
      Pending_Path.current = Target;

      Hide_Origin(Origin, Origin_Element);

      Set_Overlay({
        Id: ++Overlay_Id.current,
        To_Path: Target,
        Origin: {
          ...Origin,
          Border_Radius:
            Effective_Look_Request?.Border_Radius ?? Origin.Border_Radius,
        },
        Target_Position: Effective_Look_Request?.Target_Position ?? null,
        Clip_Rect: Effective_Look_Request?.Clip_Rect ?? null,
        Label,
        Icon: Effective_Look_Request?.Icon,
        Start_Color: Look.Color,
        Start_Text_Color: Look.Text_Color,
        Start_Extra: Look.Extra,
        Theme: Look.Theme,
        Target_Theme,
        Opposite: Boolean(Effective_Look_Request?.Opposite_Theme),
        Mode: "open",
        Persist_In_Section: Has_Section_Target,
        Settled: false,
        Origin_Element,
        Origin_Key: Get_Origin_Key(Origin_Element),
        Sidebar_Scroll_Container,
        Sidebar_Scroll_Top,
      });
    },
    [
      Cover_Stack,
      Get_Button_Look,
      Hide_Origin,
      Resolve_Effective_Theme,
      Set_Transitioning,
      Set_Overlay,
    ]
  );

  const Begin_Queued_Close = useCallback(
    (Current: Overlay_State, Queued: Queued_Transition_Item) => {
      // De vorige leaf kan inmiddels unmount zijn doordat zijn oudergroep
      // dichtgeklapt werd. Desktop opent vóór deze stap tijdelijk de ancestors;
      // resolve daarom de nieuwe DOM-node via de stabiele data-settings-key.
      const Restored_Origin_Element = Resolve_Origin_Element(
        Current.Origin_Element,
        Current.Origin_Key
      );
      // Herstel met de oorspronkelijke klik-coördinaten als anker. De huidige
      // scrollpositie kan intussen sterk verschillen en mag de oude cover niet
      // naar een nieuwe, willekeurige schermpositie verplaatsen.
      Restore_Sidebar_Scroll(
        Current.Sidebar_Scroll_Container,
        Current.Sidebar_Scroll_Top,
        Restored_Origin_Element,
        Current.Origin
      );

      // Na het herstellen van scroll meten we de opnieuw gemounte rij opnieuw.
      const Measured_Origin = Restored_Origin_Element
        ? To_Origin(Restored_Origin_Element) ?? Current.Origin
        : Current.Origin;

      Last_Settled_Ref.current = null;
      Hide_Origin(Measured_Origin, Restored_Origin_Element);
      Set_Transitioning(true);
      Set_Overlay({
        ...Current,
        Origin: Measured_Origin,
        Origin_Element: Restored_Origin_Element,
        Mode: "close",
        Settled: false,
      });
      Queued_Transition_Ref.current = Queued;
    },
    [Hide_Origin, Set_Overlay, Set_Transitioning]
  );

  const Close_Section_Before_Navigation = useCallback(
    (Navigate: () => void, Intermediate_Path?: string) => {
      // Er loopt al een sluiting (fase 1: de categorie-cover klapt terug). Extra
      // kliks negeren, anders wordt er direct weg genavigeerd terwijl die cover
      // nog bezig is.
      if (Pending_Section_Navigation.current !== null) return;

      const Type_Module =
        Page_Transition_Types[Latest_UI.current.Page_Transition_Type];
      const Active = Current_Overlay_Ref.current;
      const Current_Path = Normalize_Path(Last_Pathname.current);
      const Current_Section = Get_Sticky_Prefix(Current_Path);
      const Is_In_Section = Current_Section !== null;
      const Is_Section_Root = Current_Path === Current_Section;

      // Move (and any type without a persistent cover) keeps its original
      // router-driven exit. On the section root there is no inner category
      // cover to close, so the existing main-page reverse transition is enough.
      if (
        !Latest_UI.current.Page_Transition_Enabled ||
        !Type_Module.Persists_Cover ||
        !Is_In_Section ||
        Is_Section_Root ||
        !Active?.Persist_In_Section ||
        !Active.Settled ||
        Is_Transitioning_Ref.current
      ) {
        Navigate();
        return;
      }

      // Safety net: when the most recent transition entry is the main cover
      // itself (page -> /section), there is no category/leaf cover to close
      // first. Let the normal reverse transition handle the exit instead of
      // treating the main cover as the inner (phase 1) cover.
      const Last_Entry =
        History_Ref.current[History_Ref.current.length - 1];
      if (
        Last_Entry &&
        Normalize_Path(Last_Entry.To_Path).toLowerCase() === Current_Section
      ) {
        Navigate();
        return;
      }

      // Stage the exit. The active category/subcategory cover must finish its
      // close animation before the section route changes or the main-page
      // history entry is allowed to reverse.
      Pending_Section_Navigation.current = Navigate;
      Pending_Navigation.current = null;
      Pending_Path.current = null;
      Waiting_Route.current = false;
      Queued_Transition_Ref.current = null;
      Last_Settled_Ref.current = null;
      Is_Preview_Ref.current = false;

      const Target_Path = Intermediate_Path
        ? Normalize_Path(Intermediate_Path)
        : Current_Path;
      const Should_Return_To_section_Root =
        Target_Path !== Current_Path &&
        Get_Sticky_Prefix(Target_Path) === Current_Section;

      Set_Transitioning(true);
      Set_Overlay({ ...Active, Mode: "close", Settled: false });

      // Update the route behind the cover, not before the close begins. This
      // matters on mobile: choosing a group is local state, so the actual route
      // that opened Account/Profile may still be /section/Language. Requiring
      // an exact History_Ref match here would skip this first closing phase.
      if (Should_Return_To_section_Root) {
        Router_Navigate(Target_Path, { replace: true });
      }
    },
    [Router_Navigate, Set_Overlay, Set_Transitioning]
  );

  const Finish_Open = useCallback(async () => {
    Waiting_Route.current = false;
    Pending_Path.current = null;

    await Frames(2);

    const Type_Module =
      Page_Transition_Types[Latest_UI.current.Page_Transition_Type];
    Set_Covered(Type_Module.Persists_Cover);
    Set_Transitioning(false);

    await Frames(2);

    if (!Is_Transitioning_Ref.current) {
      const Queued = Queued_Transition_Ref.current;

      Set_Overlay((Current_Overlay) => {
        if (!Current_Overlay) return null;
        if (Current_Overlay.Persist_In_Section) {
          const Settled_Overlay: Overlay_State = {
            ...Current_Overlay,
            Mode: "hold",
            Settled: true,
          };
          Last_Settled_Ref.current = Settled_Overlay;
          return Settled_Overlay;
        }
        return null;
      });

      if (Queued && Current_Overlay_Ref.current?.Persist_In_Section) {
        const Current = Current_Overlay_Ref.current;
        Begin_Queued_Close(Current, Queued);
        return;
      }

      Queued_Transition_Ref.current = null;
      if (Queued) {
        Restore_Sidebar_Scroll(
          Queued.Sidebar_Scroll_Container,
          Queued.Click_Scroll_Top,
          Queued.Origin_Element,
          Queued.Origin
        );
        await Frames(2);
        const Refreshed_Origin =
          Queued.Origin_Element?.isConnected
            ? To_Origin(Queued.Origin_Element)
            : null;
        Start_Transition_Now(
          Queued.Path,
          Refreshed_Origin ?? Queued.Origin,
          Queued.Label,
          Queued.Navigate,
          Queued.Look_Request,
          Queued.Origin_Element,
          Queued.Sidebar_Scroll_Container
        );
      }
    }
  }, [
    Begin_Queued_Close,
    Set_Covered,
    Set_Transitioning,
    Set_Overlay,
    Start_Transition_Now,
  ]);

  useEffect(() => {
    if (!Waiting_Route.current || Pending_Path.current === null) return;
    if (Normalize_Path(pathname) !== Pending_Path.current) return;

    void Finish_Open();
  }, [pathname, Finish_Open]);

  const Handle_Open_Done = useCallback(() => {
    if (Is_Preview_Ref.current) {
      Set_Overlay((Previous) => Previous && { ...Previous, Mode: "hold" });

      window.setTimeout(() => {
        Set_Overlay((Previous) => Previous && { ...Previous, Mode: "close" });
      }, Preview_Hold_Ms);

      return;
    }

    const Navigate = Pending_Navigation.current;
    Pending_Navigation.current = null;

    if (!Navigate) {
      Show_Origin();
      Set_Overlay(null);
      Set_Transitioning(false);
      return;
    }

    Set_Overlay((Previous) => Previous && { ...Previous, Mode: "hold" });

    Waiting_Route.current = true;
    Navigate();

    if (Last_Pathname.current === Pending_Path.current) {
      void Finish_Open();
    }
  }, [Finish_Open, Set_Overlay, Set_Transitioning, Show_Origin]);

  const Navigate_With_Transition = useCallback(
    (
      Path: string,
      Origin: Page_Transition_Origin,
      Label: string,
      Navigate: () => void,
      Look_Request: Transition_Look,
      Origin_Element?: HTMLElement | null,
      Sidebar_Scroll_Container?: HTMLElement | null,
      On_Previous_Close_Done?: () => void
    ) => {
      if (!Latest_UI.current.Page_Transition_Enabled) {
        Navigate();
        return;
      }

      const Target = Normalize_Path(Path);
      const Type_Module =
        Page_Transition_Types[Latest_UI.current.Page_Transition_Type];
      const Is_Sticky_Target = Get_Sticky_Prefix(Target) !== null;
      const Has_Section_Target = Type_Module.Persists_Cover && Is_Sticky_Target;

      const Active_Overlay = Current_Overlay_Ref.current;
      const Queued_Item: Queued_Transition_Item = {
        Path,
        Origin,
        Origin_Element,
        Sidebar_Scroll_Container,
        Click_Scroll_Top: Sidebar_Scroll_Container?.scrollTop ?? null,
        Label,
        Navigate,
        Look_Request,
        On_Previous_Close_Done,
      };

      const Current_Section = Get_Sticky_Prefix(Last_Pathname.current);
      const Is_Leaving_section =
        Current_Section !== null && Get_Sticky_Prefix(Target) !== Current_Section;

      if (
        Is_Leaving_section &&
        Has_Section_Target &&
        Active_Overlay?.Persist_In_Section &&
        Active_Overlay.Settled &&
        !Is_Transitioning_Ref.current
      ) {
        // Cross-section navigation is a new transition, not a request to close
        // the current section and then perform a plain router navigation.
        // Keep the current settled cover as an underlay, then animate the new
        // destination above it. This preserves the source section's cover in
        // Cover_Stack so browser Back can restore it instead of clearing it.
        Set_Cover_Stack((Previous_Stack) =>
          Previous_Stack.some((Layer) => Layer.Id === Active_Overlay.Id)
            ? Previous_Stack
            : [
                ...Previous_Stack,
                { ...Active_Overlay, Mode: "hold", Settled: true },
              ]
        );
        Last_Settled_Ref.current = null;
        Is_Preview_Ref.current = false;

        Start_Transition_Now(
          Path,
          Origin,
          Label,
          Navigate,
          Look_Request,
          Origin_Element,
          Sidebar_Scroll_Container
        );
        return;
      }

      if (
        Is_Leaving_section &&
        Type_Module.Persists_Cover &&
        Active_Overlay?.Persist_In_Section &&
        Active_Overlay.Settled &&
        !Is_Transitioning_Ref.current
      ) {
        // A non-persistent destination (for example Root) still exits by
        // reversing the current section cover. There is no new cover to stack.
        Close_Section_Before_Navigation(Navigate);
        return;
      }

      if (
        Has_Section_Target &&
        Active_Overlay &&
        Active_Overlay.Persist_In_Section &&
        Active_Overlay.Settled &&
        !Is_Transitioning_Ref.current
      ) {
        // Desktop: de actieve overlay is de main cover zelf (laatste entry is
        // page -> /section). Die mag niet terugklappen. Hij blijft als
        // onderlaag staan en de categorie-cover opent direct erboven.
        const Current_Path = Normalize_Path(Last_Pathname.current);
        const Is_Ancestor_Target = Current_Path.startsWith(Target + "/");
        const Is_Same_Section =
          Current_Section !== null &&
          Get_Sticky_Prefix(Target) === Current_Section;

        // Naar een ancestor is terugnavigatie: laat de location-effect de
        // juiste bovenste cover terugklappen. Alle andere routes binnen
        // dezelfde top-level sectie krijgen een nieuwe laag erbovenop.
        if (Is_Ancestor_Target) {
          Navigate();
          return;
        }

        if (Is_Same_Section && Target !== Current_Path) {
          Set_Cover_Stack((Previous) => [
            ...Previous,
            { ...Active_Overlay, Mode: "hold", Settled: true },
          ]);
          Last_Settled_Ref.current = null;
          Is_Preview_Ref.current = false;
          Start_Transition_Now(
            Path,
            Origin,
            Label,
            Navigate,
            Look_Request,
            Origin_Element,
            Sidebar_Scroll_Container
          );
          return;
        }

        if (
          Normalize_Path(Last_Pathname.current) === Target &&
          Math.abs(Active_Overlay.Origin.X - Origin.X) < 2 &&
          Math.abs(Active_Overlay.Origin.Y - Origin.Y) < 2
        ) {
          return;
        }

        Last_Settled_Ref.current = null;
        Is_Preview_Ref.current = false;
        Begin_Queued_Close(Active_Overlay, Queued_Item);
        return;
      }

      if (Is_Transitioning_Ref.current) {
        if (Has_Section_Target) {
          Queued_Transition_Ref.current = Queued_Item;
        }
        return;
      }

      Start_Transition_Now(
        Path,
        Origin,
        Label,
        Navigate,
        Look_Request,
        Origin_Element,
        Sidebar_Scroll_Container
      );
    },
    [
      Begin_Queued_Close,
      Close_Section_Before_Navigation,
      Set_Cover_Stack,
      Start_Transition_Now,
    ]
  );

  const Preview_Transition = useCallback(
    (
      Origin: Page_Transition_Origin,
      Label: string,
      Look_Request: Transition_Look
    ) => {
      if (Is_Transitioning_Ref.current) return;

      const Start_Theme = Resolve_Effective_Theme(Look_Request);
      const Current_Path = Normalize_Path(Last_Pathname.current);
      const Is_Settings_Section = /^\/settings(?:\/|$)/i.test(Current_Path);
      const Active_Parent =
        Current_Overlay_Ref.current?.Settled &&
        Current_Overlay_Ref.current.Persist_In_Section
          ? Current_Overlay_Ref.current
          : Cover_Stack[Cover_Stack.length - 1]?.Persist_In_Section
            ? Cover_Stack[Cover_Stack.length - 1]
            : Last_Settled_Ref.current?.Persist_In_Section
              ? Last_Settled_Ref.current
              : null;
      const Target_Theme = Resolve_Target_Theme(
        Look_Request,
        Is_Settings_Section && Boolean(Active_Parent),
        Active_Parent
      );
      const Effective_Look_Request: Transition_Look = {
        ...Look_Request,
        Theme: Start_Theme,
        Target_Theme,
        Opposite_Theme: false,
      };
      const Look = Get_Button_Look(Effective_Look_Request);

      Is_Preview_Ref.current = true;
      Pending_Navigation.current = null;
      Set_Transitioning(true);

      Hide_Origin(Origin);

      Set_Overlay({
        Id: ++Overlay_Id.current,
        Origin: {
          ...Origin,
          Border_Radius:
            Effective_Look_Request?.Border_Radius ?? Origin.Border_Radius,
        },
        Target_Position: Effective_Look_Request?.Target_Position ?? null,
        Clip_Rect: Effective_Look_Request?.Clip_Rect ?? null,
        Label,
        Icon: Effective_Look_Request?.Icon,
        Start_Color: Look.Color,
        Start_Text_Color: Look.Text_Color,
        Start_Extra: Look.Extra,
        Theme: Look.Theme,
        Target_Theme,
        Opposite: false,
        Mode: "open",
        Settled: false,
      });
    },
    [
      Get_Button_Look,
      Hide_Origin,
      Resolve_Effective_Theme,
      Cover_Stack,
      Set_Overlay,
      Set_Transitioning,
    ]
  );

  const Finish_Back = useCallback(async () => {
    const Queued = Queued_Transition_Ref.current;

    if (Queued && !Is_Preview_Ref.current) {
      Last_Settled_Ref.current = null;
      Show_Origin();
      Set_Overlay(null);

      // Dit punt wordt pas bereikt nadat de oude cover volledig is teruggevlogen.
      // Laat de sidebar nu de tijdelijk geopende ancestors sluiten, vóórdat de
      // nieuwe bestemming wordt gemeten of de nieuwe cover start.
      const Latest_Queued = Queued_Transition_Ref.current ?? Queued;
      Latest_Queued.On_Previous_Close_Done?.();

      // Nadat de oude cover volledig is ingeklapt, terug naar de positie waar
      // de gebruiker de volgende knop aanklikte. Meet daarna de knop opnieuw:
      // de oude viewport-coördinaten worden nooit blind hergebruikt.
      Queued_Transition_Ref.current = null;

      Restore_Sidebar_Scroll(
        Latest_Queued.Sidebar_Scroll_Container,
        Latest_Queued.Click_Scroll_Top,
        Latest_Queued.Origin_Element,
        Latest_Queued.Origin
      );
      await Frames(2);

      // Een tweede meting na de layout-frame vangt eventuele Radix viewport-
      // correcties op. De nieuwe origin wordt hierna opnieuw uit de DOM gelezen.
      Restore_Sidebar_Scroll(
        Latest_Queued.Sidebar_Scroll_Container,
        Latest_Queued.Click_Scroll_Top,
        Latest_Queued.Origin_Element,
        Latest_Queued.Origin
      );
      await Frames(1);

      const Refreshed_Origin =
        Latest_Queued.Origin_Element?.isConnected
          ? To_Origin(Latest_Queued.Origin_Element)
          : null;

      Start_Transition_Now(
        Latest_Queued.Path,
        Refreshed_Origin ?? Latest_Queued.Origin,
        Latest_Queued.Label,
        Latest_Queued.Navigate,
        Latest_Queued.Look_Request,
        Latest_Queued.Origin_Element,
        Latest_Queued.Sidebar_Scroll_Container
      );
      return;
    }

    const Deferred_Section_Navigation = Pending_Section_Navigation.current;
    if (Deferred_Section_Navigation && !Is_Preview_Ref.current) {
      Pending_Section_Navigation.current = null;
      Queued_Transition_Ref.current = null;
      Pending_Navigation.current = null;
      Pending_Path.current = null;
      Waiting_Route.current = false;
      Last_Settled_Ref.current = null;

      // Phase 1 (the active category/subcategory cover) has now completely
      // returned to its sidebar trigger. Remove only that transient overlay.
      // Keep the original page -> section history entry and the persistent
      // section cover alive: after navigation unmounts the sidebar, the
      // provider's location effect uses that entry to run Phase 2, the main
      // page transition back to the page that opened section.
      Show_Origin();
      Set_Overlay(null);
      Set_Transitioning(false);

      // The nested section route is changed behind the active closing cover.
      // Let that route commit before navigating outside section. The location
      // effect can then match the original page -> section history entry and
      // animate phase 2 only after phase 1 is complete.
      await Frames(2);

      // Keep History_Ref and the covered state: the next route change consumes
      // the original section history entry and animates the main page cover.
      Deferred_Section_Navigation();
      return;
    }

    const Restored =
      Is_Preview_Ref.current && Get_Sticky_Prefix(Last_Pathname.current)
        ? Last_Settled_Ref.current
        : null;

    Is_Preview_Ref.current = false;
    Queued_Transition_Ref.current = null;
    // Voorkom dat Has_Active_Cover op Root nog een oude child-cover ziet via
    // Last_Settled_Ref nadat de laatste persistente laag gesloten is.
    Last_Settled_Ref.current = Restored;
    Show_Origin();
    Set_Overlay(Restored);
    Set_Transitioning(false);
    const Type_Module =
      Page_Transition_Types[Latest_UI.current.Page_Transition_Type];
    Set_Covered(
      Type_Module.Persists_Cover &&
        Is_Destination_Path(Last_Pathname.current)
    );
  }, [
    Is_Destination_Path,
    Set_Covered,
    Set_Overlay,
    Set_Transitioning,
    Show_Origin,
    Start_Transition_Now,
  ]);

  useLayoutEffect(() => {
    const Previous = Last_Pathname.current;
    const Current = Normalize_Path(pathname);
    Last_Pathname.current = Current;

    if (Previous === Current) return;

    if (Is_Transitioning_Ref.current) return;
    if (!Latest_UI.current.Page_Transition_Enabled) return;

    const Type_Module =
      Page_Transition_Types[Latest_UI.current.Page_Transition_Type];

    const History = History_Ref.current;

    let Found_Index = -1;

    for (let Index = History.length - 1; Index >= 0; Index--) {
      const Entry = History[Index];

      const Entry_Section = Get_Sticky_Prefix(Entry.To_Path);
      const Came_From_Destination =
        Previous === Entry.To_Path ||
        Previous.startsWith(Entry.To_Path + "/") ||
        (Entry_Section !== null &&
          Get_Sticky_Prefix(Previous) === Entry_Section);

      if (Entry.From_Path === Current && Came_From_Destination) {
        Found_Index = Index;
        break;
      }
    }

    if (Found_Index === -1) {
      const Previous_Section = Get_Sticky_Prefix(Previous);
      const Current_Section = Get_Sticky_Prefix(Current);
      const Is_Leaving_Section = Previous_Section !== Current_Section;

      if (
        Covered_Ref.current &&
        Previous_Section &&
        Previous_Section === Current_Section
      ) {
        Set_Covered(true);
        return;
      }

      // Ook wanneer de boolean Covered al false is, mogen er geen oude
      // sectie-covers achterblijven zodra we naar een andere sectie/Root gaan.
      if (Covered_Ref.current || Is_Leaving_Section) {
        Show_Origin();
        Last_Settled_Ref.current = null;
        History_Ref.current = [];
        Write_Stored_History([]);
        Set_Covered(false);
        Set_Overlay(null);
        Set_Cover_Stack([]);
      }
      return;
    }

    const Entry = History[Found_Index];
    // Cover_Stack bevat precies de persistente lagen vóór de history-entry
    // die nu wordt teruggedraaid. Prune daarom op de gevonden history-index,
    // niet door To_Path met de vorige URL te vergelijken: bij een diepe route
    // (bijv. /Settings/Language -> /) zijn die paden namelijk verschillend.
    Set_Cover_Stack((Previous_Stack) =>
      Previous_Stack.slice(0, Math.min(Found_Index, Previous_Stack.length))
    );
    // De reverse-overlay hieronder is nu de actieve sluitlaag. Een oude
    // Last_Settled-referentie mag niet als extra, reeds gesloten cover meetellen.
    Last_Settled_Ref.current = null;
    History_Ref.current = History.slice(0, Found_Index);
    Write_Stored_History(History_Ref.current);

    const Look = Get_Button_Look({ ...Entry.Look, State: "Default" });
    const Still_Covered =
      Type_Module.Persists_Cover && Is_Destination_Path(Current);

    Is_Preview_Ref.current = false;
    Set_Transitioning(true);

    const Back_Origin_Element = Resolve_Origin_Element(
      Entry.Origin_Element,
      Entry.Origin_Key
    );
    Restore_Sidebar_Scroll(
      Entry.Sidebar_Scroll_Container,
      Entry.Sidebar_Scroll_Top,
      Back_Origin_Element,
      Entry.Origin
    );
    const Back_Origin = Back_Origin_Element
      ? To_Origin(Back_Origin_Element) ?? Entry.Origin
      : Entry.Origin;
    Hide_Origin(Back_Origin, Back_Origin_Element);

    Set_Overlay({
      Id: ++Overlay_Id.current,
      To_Path: Entry.To_Path,
      Origin: {
        ...Back_Origin,
        Border_Radius:
          Entry.Look?.Border_Radius ?? Back_Origin.Border_Radius,
      },
      Target_Position: Entry.Target_Position ?? null,
      Clip_Rect: Entry.Clip_Rect ?? null,
      Label: Entry.Label,
      Icon: Entry.Look?.Icon,
      Start_Color: Look.Color,
      Start_Text_Color: Look.Text_Color,
      Start_Extra: Look.Extra,
      Theme: Look.Theme,
      Target_Theme:
        Entry.Look.Target_Theme === "Dark" || Entry.Look.Target_Theme === "Light"
          ? Entry.Look.Target_Theme
          : "Light",
      Opposite: Boolean(Entry.Look.Opposite_Theme),
      Mode: "hold",
      Settled: false,
      Is_Back_Transition: true,
      Origin_Element: Back_Origin_Element,
      Origin_Key: Entry.Origin_Key,
      Sidebar_Scroll_Container: Entry.Sidebar_Scroll_Container,
      Sidebar_Scroll_Top: Entry.Sidebar_Scroll_Top,
    });

    void (async () => {
      await Frames(2);
      Set_Covered(Still_Covered);

      await Frames(3);
      Set_Overlay((Previous_State) =>
        Previous_State && { ...Previous_State, Mode: "close" }
      );
    })();
  }, [
    pathname,
    Is_Destination_Path,
    Get_Button_Look,
    Hide_Origin,
    Show_Origin,
    Set_Covered,
    Set_Overlay,
    Set_Transitioning,
  ]);

  const Type_Module = Page_Transition_Types[UI_State.Page_Transition_Type];
  const Overlay_Component = Type_Module.Overlay;

  // An element-level Selection owns its Theme, including Automatic (system).
  // With no local Selection, Page Transition follows General and preserves the
  // existing per-layer Light/Dark behavior during opposite-theme transitions.
  const Has_Local_Page_Transition_Selection = Boolean(
    UI_State.Storage.Page_Transition.Selection
  );

  // Elke cover bewaart afzonderlijk het doelthema. Het knopthema blijft alleen
  // verantwoordelijk voor de beginstijl van de animatie.
  const Get_Layer_Theme = (Layer: Overlay_State): Theme_Mode => Layer.Target_Theme;

  const Get_Configuration = (Theme: Theme_Mode) =>
    UI_State.Page_Transition_Customization[Theme]?.[
      UI_State.Page_Transition_Type
    ] ??
    Default_Page_Transition_Configuration[Theme][
      UI_State.Page_Transition_Type
    ];

  const Default_Page_Transition_Theme = Has_Local_Page_Transition_Selection
    ? UI_State.Page_Transition_Resolved_Theme
    : UI_State.Resolved_Theme;

  const Parent_Cover = Cover_Stack[Cover_Stack.length - 1] ?? null;

  const Underlay =
    Overlay && !Overlay.Settled && Is_Preview_Ref.current
      ? Last_Settled_Ref.current
      : null;

  // Bij het OPENEN blijft de parent de zichtbare surface totdat de nieuwe
  // overlay settled is. Bij het SLUITEN blijft juist de overlay zelf zichtbaar
  // tot de animatie klaar is. Zonder deze richting-check schakelt Cover_Theme
  // al bij het begin van de close terug naar de parent en lijkt de main cover
  // plotseling van thema te veranderen.
  const Overlay_Is_Visible_Surface = Boolean(
    Overlay &&
      (Overlay.Settled ||
        Overlay.Mode === "close" ||
        Overlay.Is_Back_Transition)
  );
  const Active_Cover_Layer = Overlay_Is_Visible_Surface
    ? Overlay
    : Underlay ?? Parent_Cover;

  const Active_Cover_Theme: Theme_Mode = Active_Cover_Layer
    ? Get_Layer_Theme(Active_Cover_Layer)
    : Default_Page_Transition_Theme;

  // De Main Cover blijft de eerste persistente laag (of de enige laag als er
  // nog geen nested cover is). Haar theme wordt onafhankelijk vastgehouden.
  const Main_Cover_Layer =
    Cover_Stack[0] ??
    (Overlay?.Persist_In_Section ? Overlay : null);
  const Main_Cover_Theme: Theme_Mode = Main_Cover_Layer
    ? Get_Layer_Theme(Main_Cover_Layer)
    : Default_Page_Transition_Theme;

  // Backwards-compatible veld: bestaande componenten gebruiken Cover_Theme
  // voor de momenteel zichtbare bovenste cover.
  const Cover_Theme = Active_Cover_Theme;

  const Cover_Is_Dark = Type_Module.Is_Cover_Dark(
    Get_Configuration(Active_Cover_Theme)
  );
  // De Viewport en het buitenmasker tekenen de eerste/main cover. Gebruik daar
  // altijd haar eigen thema, nooit het thema van de bovenste nested cover.
  const Main_Cover_Is_Dark = Type_Module.Is_Cover_Dark(
    Get_Configuration(Main_Cover_Theme)
  );

  if (!Overlay) Last_Settled_Ref.current = null;
  else if (Overlay.Settled) Last_Settled_Ref.current = Overlay;
  // Alle ancestor-covers blijven gemount onder de actieve overlay.
  const Layers = [...Cover_Stack, Underlay, Overlay].filter(
    (Layer): Layer is Overlay_State => Layer !== null
  );

  const Panel_Layer = Active_Cover_Layer;
  const Panel_Configuration = Panel_Layer
    ? Get_Configuration(Get_Layer_Theme(Panel_Layer))
    : null;
  const Panel_Is_Dark = Panel_Configuration
    ? Type_Module.Is_Cover_Dark(Panel_Configuration)
    : false;
  const Panel_Text_Color = Panel_Configuration
    ? Type_Module.Get_Text_Color(Panel_Configuration)
    : null;

  const Actions_Value = useMemo(
    () => ({
      Navigate_With_Transition,
      Preview_Transition,
      Close_Section_Before_Navigation,
    }),
    [
      Navigate_With_Transition,
      Preview_Transition,
      Close_Section_Before_Navigation,
    ]
  );

  const State_Value = useMemo(
    () => ({
      Is_Transitioning,
      Is_Covered: Is_Covered && Type_Module.Persists_Cover,
      Cover_Is_Dark,
      Main_Cover_Is_Dark,
      Cover_Theme,
      Active_Cover_Theme,
      Main_Cover_Theme,
      Active_Transition_Theme: Overlay?.Theme ?? null,
      Overlay_Mode: Overlay?.Mode ?? null,
      Is_Settled: Boolean(Overlay?.Settled),
      Panel:
        Panel_Text_Color === null
          ? null
          : { Is_Dark: Panel_Is_Dark, Text_Color: Panel_Text_Color },
      Cover_Stack_Depth: Cover_Stack.length + (Overlay?.Settled ? 1 : 0),
    }),
    [
      Is_Transitioning,
      Is_Covered,
      Type_Module.Persists_Cover,
      Cover_Is_Dark,
      Main_Cover_Is_Dark,
      Cover_Theme,
      Active_Cover_Theme,
      Main_Cover_Theme,
      Overlay?.Theme,
      Overlay?.Mode,
      Overlay?.Settled,
      Panel_Is_Dark,
      Panel_Text_Color,
      Cover_Stack.length,
      Overlay?.Settled,
    ]
  );

  return (
    <Actions_Context.Provider value={Actions_Value}>
      <State_Context.Provider value={State_Value}>
        {children}

        {Layers.map((Layer) => (
          <Overlay_Component
            key={Layer.Id}
            Origin={Layer.Origin}
            Target_Position={Layer.Target_Position}
            Clip_Rect={Layer.Clip_Rect}
            Settled={Layer.Settled}
            Label={Layer.Label}
            Icon={Layer.Icon}
            Start_Color={Layer.Start_Color}
            Start_Text_Color={Layer.Start_Text_Color}
            Start_Extra={Layer.Start_Extra}
            Mode={Layer.Mode}
            Configuration={Get_Configuration(Get_Layer_Theme(Layer))}
            Enabled={UI_State.Page_Transition_Enabled}
            On_Open_Done={Layer === Overlay ? Handle_Open_Done : () => {}}
            On_Close_Done={Layer === Overlay ? Finish_Back : () => {}}
          />
        ))}
      </State_Context.Provider>
    </Actions_Context.Provider>
  );
};

export default Page_Transition_Provider;