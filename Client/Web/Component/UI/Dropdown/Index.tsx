import React, {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChevronDown, X } from "lucide-react";
import { Class_Names } from "@/Library/Utility";
import { Button } from "@Web/Component/UI/Button/Index";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import { Cover_Surface_Slot } from "@Web/Component/UI/Page_Transition/Cover_Surface";
import { Use_Dropdown_State, Use_Timed_Progress } from "./Use_Dropdown";
import { Use_UI } from "@Web/Context/UI/Provider";
import { Default_Dropdown_Transition } from "./Transition";
import type {
  Dropdown_Configuration,
  Dropdown_Content_API,
  Dropdown_Properties,
} from "./Types";

export type {
  Dropdown_Configuration,
  Dropdown_Content,
  Dropdown_Content_API,
  Dropdown_Properties,
  Dropdown_Spring,
} from "./Types";

// Uiterlijk van de trigger op het moment van openen (het startpunt).
interface Trigger_Look {
  Width: number;
  Height: number;
  Radius: number;
  BG_Color: string;
  Text_Color: string;
  Border_Width: number;
  Border_Color: string;
  Shadow: string;
  Icon_Size: number;
  Font: React.CSSProperties;
  Theme_Key: Theme_Mode | null;
}

const Is_Transparent = (Color: string) =>
  Color === "transparent" || /rgba\(.*,\s*0\)$/.test(Color);

function Read_Look(Button_Element: HTMLElement): Trigger_Look {
  // Het zichtbare lichaam kan op de knop zelf zitten of op een element erin.
  const Body =
    [Button_Element, ...Array.from(Button_Element.querySelectorAll<HTMLElement>("*"))]
      .find((Element) => !Is_Transparent(getComputedStyle(Element).backgroundColor)) ??
    Button_Element;
  const Style = getComputedStyle(Body);
  // Button kleurt icon en titel op een eigen span, niet op de knop zelf.
  const Label = getComputedStyle(
    Button_Element.querySelector("svg")?.parentElement ??
      Button_Element.querySelector("span span") ??
      Button_Element
  );
  const Width = Button_Element.offsetWidth;
  const Height = Button_Element.offsetHeight;

  return {
    Width,
    Height,
    Radius: Math.min(parseFloat(Style.borderTopLeftRadius) || 0, Width / 2, Height / 2),
    BG_Color: Style.backgroundColor,
    Theme_Key: Button_Element.getAttribute("data-button-theme") as Theme_Mode | null,
    Text_Color: Label.color,
    Font: {
      fontFamily: Label.fontFamily,
      fontWeight: Label.fontWeight,
      letterSpacing: Label.letterSpacing,
      textTransform: Label.textTransform as React.CSSProperties["textTransform"],
    },
    Border_Width: parseFloat(Style.borderTopWidth) || 0,
    Border_Color: Style.borderTopColor,
    Shadow: Style.boxShadow,
    Icon_Size:
      Button_Element.querySelector("svg")?.getBoundingClientRect().width || 20,
  };
}

const Mix = (From: number, To: number, Progress: number) =>
  From + (To - From) * Progress;

const Mix_Color = (From: string, To: string, Progress: number) =>
  `color-mix(in srgb, ${To} ${Progress * 100}%, ${From})`;

// 0 vóór Start, 1 na End, daartussen lineair.
const Range = (Progress: number, Start: number, End: number) =>
  Math.min(1, Math.max(0, (Progress - Start) / (End - Start)));

export const Dropdown: React.FC<Dropdown_Properties> = ({
  Title,
  Icon,
  Show_Chevron = true,
  Content,
  children,
  Width,
  Height,
  Expand_As_Container = false,
  Expanded_Width,
  Panel_Height = "auto",
  Max_Panel_Height,
  Variant = "Primary",
  Theme,
  Size = "default",
  Disabled = false,
  Is_Open,
  Default_Open = false,
  On_Open_Change,
  Close_On_Outside_Click = true,
  Close_On_Escape = true,
  Transition,
  Class_Name_String,
  Style_Properties,
  Panel_Class_Name_String,
  Panel_Style_Properties,
  "aria-label": Aria_Label,
}) => {
  const Panel_ID = useId();

  const { Open, Set_Open, Root_Reference } = Use_Dropdown_State({
    Is_Open,
    Default_Open,
    Disabled,
    Close_On_Outside_Click,
    Close_On_Escape,
    On_Open_Change,
  });

  const Content_Reference = useRef<HTMLDivElement>(null);
  const [Measured_Height, Set_Measured_Height] = useState(0);
  const Is_Auto = Panel_Height === "auto";

  // Doelhoogte van het paneel: gemeten ("auto") of vast, met bovengrens.
  const Natural_Height = Is_Auto ? Measured_Height : Panel_Height;
  const Capped_Height =
    Max_Panel_Height !== undefined
      ? Math.min(Natural_Height, Max_Panel_Height)
      : Natural_Height;
  const Close_Size = Height ?? 48;
  const Close_Inset = 8;

  // ---- Doel: de instellingen van de geopende Dropdown -------
  const UI = Use_UI();
  const [Look, Set_Look] = useState<Trigger_Look | null>(null);
  // Button kiest zelf zijn theme. Het paneel volgt de instelling "Panel_Theme":
  // hetzelfde als de knop, of het tegenovergestelde.
  const Trigger_Theme: Theme_Mode = Look?.Theme_Key ?? Theme ?? UI.Resolved_Theme;
  const Read_Config = (Mode: Theme_Mode): Dropdown_Configuration =>
    UI.Resolved_Dropdown_Customization[Mode];
  const Dropdown_Theme: Theme_Mode =
    Read_Config(Trigger_Theme).Panel_Theme === "Opposite"
      ? Trigger_Theme === "Light" ? "Dark" : "Light"
      : Trigger_Theme;
  const Is_System = UI.Dropdown_Selection.Design === "System";
  const Target = Read_Config(Dropdown_Theme);

  // ---- Timing: prop, anders instelling, anders standaard ----
  const Duration =
    Transition?.Duration ?? Target.Duration ?? Default_Dropdown_Transition.Duration;
  const Easing =
    Transition?.Easing ?? Target.Easing ?? Default_Dropdown_Transition.Easing;
  const Progress = Use_Timed_Progress(Open, Math.max(1, Duration), Easing);

  // ---- Start: het uiterlijk van de knop ---------------------
  const Progress_Reference = useRef(Progress);
  Progress_Reference.current = Progress;

  // Achtergrond van de knop in rust: tijdens hover tekent Fluid het lichaam.
  const Resting_BG = useRef("transparent");
  const Is_Mounted_Reference = useRef(false);
  const Remember_BG = () => {
    const Element = Root_Reference.current?.querySelector<HTMLButtonElement>("button");
    if (!Element) return;
    const Color = Read_Look(Element).BG_Color;
    if (!Is_Transparent(Color)) Resting_BG.current = Color;
  };
  useLayoutEffect(() => {
    if (!Is_Mounted_Reference.current) Remember_BG();
  });

  useLayoutEffect(() => {
    // Halverwege opnieuw openen: het oorspronkelijke startpunt behouden.
    if (!Open || Progress_Reference.current > 0) return;
    const Element = Root_Reference.current?.querySelector<HTMLButtonElement>("button");
    if (!Element) return;
    const Read = Read_Look(Element);
    Set_Look(
      Is_Transparent(Read.BG_Color)
        ? { ...Read, BG_Color: Resting_BG.current }
        : Read
    );
  }, [Open, Root_Reference]);

  const Is_Mounted = Look !== null && (Open || Progress > 0);
  Is_Mounted_Reference.current = Is_Mounted;

  useLayoutEffect(() => {
    const Element = Content_Reference.current;
    if (!Element || !Is_Auto) return;
    const Update = () => Set_Measured_Height(Math.ceil(Element.offsetHeight));
    Update();
    if (typeof ResizeObserver === "undefined") return;
    const Observer = new ResizeObserver(Update);
    Observer.observe(Element);
    return () => Observer.disconnect();
  }, [Is_Mounted, Is_Auto]);

  const Close = useCallback(() => Set_Open(false), [Set_Open]);

  const Content_Source = Content ?? children;
  // Gememoïseerd: de inhoud hoeft niet elk animatieframe opnieuw.
  const Rendered_Content = useMemo(() => {
    if (typeof Content_Source === "function") {
      const API: Dropdown_Content_API = { Close };
      return Content_Source(API);
    }
    return Content_Source;
  }, [Content_Source, Close]);

  const Resolved_Label =
    Aria_Label ?? (typeof Title === "string" ? Title : undefined);
  const Has_Label = Boolean(Title) || Show_Chevron;

  const Label_Node = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span>{Title}</span>
      {Show_Chevron && (
        <ChevronDown
          aria-hidden="true"
          size="1.2em"
          style={{
            flexShrink: 0,
            transform: Open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 250ms cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        />
      )}
    </span>
  );

  // ---- Tussenstand van begin naar doel ----------------------
  let Box_Style: React.CSSProperties | undefined;
  let End_Width = 0;
  let Box_Width = 0;
  let Box_Height = 0;

  if (Is_Mounted && Look) {
    End_Width = Expanded_Width ?? Look.Width;
    const End_Height = Expand_As_Container
      ? Math.max(Look.Height, Capped_Height)
      : Look.Height + Capped_Height;
    Box_Width = Mix(Look.Width, End_Width, Progress);
    Box_Height = Mix(Look.Height, End_Height, Progress);

    const End = Is_System
      ? Look
      : {
          BG_Color: Target.BG_Color,
          Text_Color: Target.Text_Color,
          Radius: Target.Border_Radius,
          Border_Width: Target.Has_Border ? 1 : 0,
          Border_Color: Target.Has_Border ? Target.Border_Color : "transparent",
          Shadow: Target.Has_Shadow ? Target.Shadow : "none",
        };

    Box_Style = {
      position: "relative",
      boxSizing: "border-box",
      overflow: "hidden",
      width: Box_Width,
      height: Box_Height,
      backgroundColor: Mix_Color(Look.BG_Color, End.BG_Color, Progress),
      color: Mix_Color(Look.Text_Color, End.Text_Color, Progress),
      borderRadius: Mix(Look.Radius, End.Radius, Progress),
      boxShadow: Progress < 0.5 ? Look.Shadow : End.Shadow,
      opacity: Is_System ? 1 : 1 - (Target.Transparency ?? 0) * Progress,
      backdropFilter: Is_System ? undefined : Target.Glass_Backdrop_Filter || undefined,
    };
  }

  const Border_Style: React.CSSProperties | undefined =
    Is_Mounted && Look
      ? {
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          borderStyle: "solid",
          borderRadius: "inherit",
          boxShadow:
            !Is_System && Progress > 0.5 ? Target.Glass_Inner_Shadow || undefined : undefined,
          borderWidth: Mix(
            Look.Border_Width,
            Is_System ? Look.Border_Width : Target.Has_Border ? 1 : 0,
            Progress
          ),
          borderColor: Mix_Color(
            Look.Border_Color,
            Is_System || !Target.Has_Border ? Look.Border_Color : Target.Border_Color,
            Progress
          ),
        }
      : undefined;

  return (
    <div
      ref={Root_Reference}
      data-dropdown-style={Panel_ID}
      className={Class_Names("relative", Class_Name_String)}
      style={{
        display: "inline-block",
        width: Is_Mounted ? Box_Width : Width ?? "100%",
      }}
    >
      {/* Trigger: gewoon Button, met de instellingen van Button. */}
      <div
        onPointerEnterCapture={Remember_BG}
        style={
          Is_Mounted && Look
            ? {
                position: "absolute",
                top: 0,
                left: 0,
                width: Look.Width,
                height: Look.Height,
                zIndex: 10,
                // Als container neemt de morph-laag het beeld over.
                opacity: Expand_As_Container ? 0 : 1,
                pointerEvents: Expand_As_Container ? "none" : "auto",
              }
            : undefined
        }
      >
        <Button
          Label={Has_Label ? Label_Node : undefined}
          Icon={Icon}
          Width={Width}
          Height={Height}
          Variant={Variant}
          Theme={Theme}
          Size={Size}
          Disabled={Disabled}
          Style_Properties={Style_Properties}
          Active={Is_Mounted}
          aria-label={Resolved_Label}
          aria-expanded={Open}
          aria-controls={Is_Mounted ? Panel_ID : undefined}
          On_Click={() => Set_Open(!Open)}
        />
      </div>

      {Is_Mounted && Look && (
        <div style={Box_Style}>
          {/* Titel en icon van de knop vervagen rustig, zoals de overlay. */}
          {Expand_As_Container && (
            <span
              aria-hidden="true"
              data-dropdown-ghost=""
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                zIndex: 5,
                pointerEvents: "none",
                ...Look.Font,
                color: Mix_Color(
                  Look.Text_Color,
                  Is_System ? Look.BG_Color : Target.BG_Color,
                  Range(Progress, 0, 0.7)
                ),
                opacity: 1 - Range(Progress, 0.7, 0.9),
              }}
            >
              <style>{`[data-dropdown-style="${Panel_ID}"] [data-dropdown-ghost] > svg { width:${Look.Icon_Size}px; height:${Look.Icon_Size}px }`}</style>
              {Icon}
              {Has_Label && Label_Node}
            </span>
          )}

          <div
            ref={Content_Reference}
            id={Panel_ID}
            role="region"
            aria-label={Resolved_Label}
            className={Panel_Class_Name_String}
            style={{
              boxSizing: "border-box",
              // Vaste eindbreedte: tekst verspringt niet tijdens de animatie.
              width: End_Width,
              marginTop: Expand_As_Container ? 0 : Look.Height,
              paddingTop: Expand_As_Container
                ? Close_Size + Close_Inset * 2
                : Target.Padding?.Top ?? 12,
              paddingRight: Target.Padding?.Right ?? 12,
              paddingBottom: Target.Padding?.Bottom ?? 12,
              paddingLeft: Target.Padding?.Left ?? 12,
              height: Is_Auto ? undefined : Panel_Height,
              maxHeight: Max_Panel_Height,
              overflowX: "hidden",
              overflowY: "auto",
              opacity: Range(Progress, 0.6, 1),
              pointerEvents: Open ? "auto" : "none",
              ...Panel_Style_Properties,
            }}
          >
            {/* Knoppen in het paneel contrasteren met het paneel. */}
            <Cover_Surface_Slot
              value={{
                Is_Dark: Dropdown_Theme !== "Dark",
                Is_Container: true,
                Text_Color: Is_System ? Look.Text_Color : Target.Text_Color,
              }}
            >
              {Rendered_Content}
            </Cover_Surface_Slot>
          </div>

          {Expand_As_Container && Open && (
            <div
              style={{
                position: "absolute",
                top: Close_Inset,
                left: Close_Inset,
                zIndex: 20,
                opacity: Range(Progress, 0.5, 1),
              }}
            >
              <Button
                Icon={<X />}
                Size="icon"
                Width={Close_Size}
                Height={Close_Size}
                Theme={Dropdown_Theme === "Dark" ? "Light" : "Dark"}
                Style_Properties={Style_Properties}
                aria-label="Close"
                On_Click={Close}
              />
            </div>
          )}

          <div aria-hidden="true" style={Border_Style} />
        </div>
      )}
    </div>
  );
};

export default Dropdown;