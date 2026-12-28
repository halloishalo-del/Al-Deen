import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Transition_Overlay_Properties } from "../Types";
// Lokale pure helper: Move mag niet runtime afhankelijk zijn van
// Expand_From_Element. Die module importeert UI-context en kan via de
// transition-provider terug naar deze registry leiden (circular dependency).
const Get_Contrast_Color = (Color: string): string => {
  const Hex = Color.replace("#", "");
  const Full = Hex.length === 3
    ? Hex.split("").map((Char) => Char + Char).join("")
    : Hex;
  if (!/^[0-9a-fA-F]{6}$/.test(Full)) return "#FFFFFF";

  const R = parseInt(Full.slice(0, 2), 16);
  const G = parseInt(Full.slice(2, 4), 16);
  const B = parseInt(Full.slice(4, 6), 16);
  const Luminance = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
  return Luminance > 0.5 ? "#000000" : "#FFFFFF";
};

/* ---------------------------------------------------------- */
/* Configuratie                                               */
/* ---------------------------------------------------------- */

export type Move_Direction =
  | "Move_To_Left_From_Right"
  | "Move_To_Right_From_Left"
  | "Move_To_Top_From_Bottom"
  | "Move_To_Bottom_From_Top";

export interface Move_Configuration {
  Duration: number;
  Easing: string;
  Direction: Move_Direction;
  BG_Color: string;
  Text_Color: string; // leeg = automatisch contrast
}

const Default_Easing = "cubic-bezier(0.65, 0, 0.35, 1)";

export const Default_Move_Configuration = {
  Light: {
    Duration: 800,
    Easing: Default_Easing,
    Direction: "Move_To_Left_From_Right",
    BG_Color: "#ffffff",
    Text_Color: "",
  },
  Dark: {
    Duration: 800,
    Easing: Default_Easing,
    Direction: "Move_To_Left_From_Right",
    BG_Color: "#09090b",
    Text_Color: "",
  },
} satisfies Record<"Light" | "Dark", Move_Configuration>;

/* ---------------------------------------------------------- */
/* Helpers                                                    */
/* ---------------------------------------------------------- */

export const Resolve_Move_Text_Color = (
  Configuration: Move_Configuration = Default_Move_Configuration.Light
) => Configuration.Text_Color || Get_Contrast_Color(Configuration.BG_Color);

export const Is_Move_Cover_Dark = (
  Configuration: Move_Configuration = Default_Move_Configuration.Light
) =>
  Get_Contrast_Color(Resolve_Move_Text_Color(Configuration)) === "#000000";

const Get_Entry_Transform = (Direction: Move_Direction) => {
  switch (Direction) {
    case "Move_To_Left_From_Right":
      return "translate3d(100%, 0, 0)";
    case "Move_To_Right_From_Left":
      return "translate3d(-100%, 0, 0)";
    case "Move_To_Top_From_Bottom":
      return "translate3d(0, 100%, 0)";
    case "Move_To_Bottom_From_Top":
      return "translate3d(0, -100%, 0)";
  }
};

/* ---------------------------------------------------------- */
/* Overlay                                                    */
/* ---------------------------------------------------------- */

export const Move_Overlay = ({
  Label,
  Icon,
  Mode,
  Configuration = Default_Move_Configuration.Light,
  Enabled,
  On_Open_Done,
  On_Close_Done,
}: Transition_Overlay_Properties<Move_Configuration>) => {
  const Panel_Ref = useRef<HTMLDivElement>(null);
  const Label_Ref = useRef<HTMLSpanElement>(null);
  const Animations_Ref = useRef<{ Panel: Animation; Text: Animation } | null>(null);
  const Latest = useRef({ On_Open_Done, On_Close_Done });
  Latest.current = { On_Open_Done, On_Close_Done };

  useEffect(() => {
    if (Enabled) return;
    if (Mode === "open") Latest.current.On_Open_Done();
    else if (Mode === "close") Latest.current.On_Close_Done();
  }, [Enabled, Mode]);

  const Duration = Number.isFinite(Configuration.Duration)
    ? Math.max(1, Configuration.Duration)
    : 800;
  const Duration_Ref = useRef(Duration);
  Duration_Ref.current = Duration;
  const { Easing, Direction, BG_Color, Text_Color } = Configuration;

  useLayoutEffect(() => {
    const Panel = Panel_Ref.current;
    const Text = Label_Ref.current;
    if (!Panel || !Text) return;

    const Entry_Transform = Get_Entry_Transform(Direction);
    const Start = {
      transform: Entry_Transform,
      backgroundColor: BG_Color,
    };
    const End = {
      transform: "translate3d(0, 0, 0)",
      backgroundColor: BG_Color,
    };

    Object.assign(Panel.style, Mode === "open" ? Start : End);
    Text.style.color = Text_Color || Get_Contrast_Color(BG_Color);
    Text.style.opacity = Mode === "open" ? "1" : "0";

    if (Mode === "hold") return;

    const Options: KeyframeAnimationOptions = {
      duration: Duration_Ref.current,
      easing: Easing,
      fill: "forwards",
      direction: Mode === "close" ? "reverse" : "normal",
    };

    const Panel_Animation = Panel.animate([Start, End], Options);
    const Text_Animation = Text.animate(
      [
        { offset: 0, opacity: 1 },
        { offset: 0.2, opacity: 1 },
        { offset: 1, opacity: 0 },
      ],
      Options
    );
    Animations_Ref.current = {
      Panel: Panel_Animation,
      Text: Text_Animation,
    };

    Panel_Animation.onfinish = () => {
      if (Mode === "open") Latest.current.On_Open_Done();
      else Latest.current.On_Close_Done();
    };

    return () => {
      Panel_Animation.onfinish = null;
      Panel_Animation.cancel();
      Text_Animation.cancel();
      if (Animations_Ref.current?.Panel === Panel_Animation) {
        Animations_Ref.current = null;
      }
    };
  }, [Mode, Direction, Easing, BG_Color, Text_Color, Enabled]);

  // Apply duration edits to the running animation without resetting its
  // currentTime. This works for both the entering and reversing phases.
  useLayoutEffect(() => {
    const Active = Animations_Ref.current;
    if (!Active) return;
    Active.Panel.effect?.updateTiming({ duration: Duration });
    Active.Text.effect?.updateTiming({ duration: Duration });
  }, [Duration]);

  if (!Enabled) return null;

  return createPortal(
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        overflow: "hidden",
        pointerEvents: "auto",
      }}
    >
      <div
        ref={Panel_Ref}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "inherit",
          willChange: "transform",
          backgroundColor: Configuration.BG_Color,
        }}
      >
        <span
          ref={Label_Ref}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 14,
            fontWeight: 700,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {Icon}
          {Label && <span>{Label}</span>}
        </span>
      </div>
    </div>,
    document.body
  );
};

