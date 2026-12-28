import React, { useCallback, useMemo, useState } from "react";
import { Default_Toggle_Switch_Configuration } from "./Preset/Default";
import type { Toggle_Switch_Appearance, Toggle_Switch_Properties, Toggle_Switch_Theme } from "./Types";

export type { Toggle_Switch_Appearance, Toggle_Switch_Design, Toggle_Switch_Properties, Toggle_Switch_Theme } from "./Types";

export const Toggle_Switch: React.FC<Toggle_Switch_Properties> = ({
  Checked,
  Default_Checked = false,
  On_Checked_Change,
  Disabled = false,
  Label,
  On_Label,
  Off_Label,
  Theme = "System",
  Design = "Default",
  Designs = {},
  Appearance,
  Width,
  Height,
  Class_Name_String,
  Style_Properties,
  "aria-label": Aria_Label,
}) => {
  const [Internal_Checked, Set_Internal_Checked] = useState(Default_Checked);
  const Is_Controlled = Checked !== undefined;
  const Is_Checked = Is_Controlled ? Boolean(Checked) : Internal_Checked;
  const Resolved_Theme: Toggle_Switch_Theme = Theme === "System"
    ? (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "Dark" : "Light")
    : Theme;
  const Selected_Design = Design === "System" || Design === "Default" ? undefined : Designs[Design];
  const Base = Selected_Design?.Themes[Resolved_Theme] ?? Default_Toggle_Switch_Configuration[Resolved_Theme];
  const Config: Toggle_Switch_Appearance = { ...Base, ...Appearance };
  const Track_Width = Width ?? Config.Width;
  const Track_Height = Height ?? Config.Height;
  const Thumb_Size = Math.min(Config.Thumb_Size, Track_Height - Config.Padding * 2);
  const Travel = Math.max(0, Track_Width - Config.Padding * 2 - Thumb_Size);
  const [Is_Pressing, Set_Is_Pressing] = useState(false);
  const [Is_Focused, Set_Is_Focused] = useState(false);

  const Change = useCallback(() => {
    if (Disabled) return;
    const Next = !Is_Checked;
    if (!Is_Controlled) Set_Internal_Checked(Next);
    On_Checked_Change?.(Next);
  }, [Disabled, Is_Checked, Is_Controlled, On_Checked_Change]);

  const Track_Style = useMemo<React.CSSProperties>(() => ({
    position: "relative",
    display: "inline-flex",
    flex: "0 0 auto",
    alignItems: "center",
    width: Track_Width,
    height: Track_Height,
    padding: Config.Padding,
    border: `1px solid ${Is_Checked ? Config.Border_On : Config.Border_Off}`,
    borderRadius: 999,
    background: Is_Checked ? Config.Track_On : Config.Track_Off,
    boxShadow: Config.Shadow ?? "none",
    cursor: Disabled ? "not-allowed" : "pointer",
    opacity: Disabled ? Config.Disabled_Opacity : 1,
    outline: Is_Focused ? `2px solid ${Config.Focus_Color}` : "none",
    outlineOffset: Is_Focused ? 4 : 0,
    transition: `background-color ${Config.Animation_Duration}ms ease, border-color ${Config.Animation_Duration}ms ease, outline-offset 120ms ease`,
    WebkitTapHighlightColor: "transparent",
    ...Style_Properties,
  }), [Track_Width, Track_Height, Config, Is_Checked, Disabled, Is_Focused, Style_Properties]);

  const Thumb_Style: React.CSSProperties = {
    position: "absolute",
    left: Config.Padding,
    top: "50%",
    width: Thumb_Size,
    height: Thumb_Size,
    borderRadius: Is_Pressing ? (Is_Checked ? "57% 43% 48% 52% / 45% 50% 50% 55%" : "43% 57% 52% 48% / 50% 45% 55% 50%") : "50%",
    background: Is_Checked ? Config.Thumb_On : Config.Thumb_Off,
    transform: `translate(${Is_Checked ? Travel : 0}px, -50%)${Is_Pressing ? ` scale(${Config.Active_Scale_X}, ${Config.Active_Scale_Y})` : ""}`,
    transition: `transform ${Config.Animation_Duration}ms ${Config.Easing}, border-radius 280ms ease, background-color ${Config.Animation_Duration}ms ease`,
    willChange: "transform",
    pointerEvents: "none",
  };

  return (
    <label className={Class_Name_String} style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: Disabled ? "not-allowed" : "pointer" }}>
      <button
        type="button"
        role="switch"
        aria-checked={Is_Checked}
        aria-label={Aria_Label ?? (typeof Label === "string" ? Label : "Toggle")}
        aria-disabled={Disabled || undefined}
        disabled={Disabled}
        onClick={Change}
        onPointerDown={() => Set_Is_Pressing(true)}
        onPointerUp={() => Set_Is_Pressing(false)}
        onPointerLeave={() => Set_Is_Pressing(false)}
        onBlur={() => { Set_Is_Focused(false); Set_Is_Pressing(false); }}
        onFocus={() => Set_Is_Focused(true)}
        style={Track_Style}
      >
        <span aria-hidden="true" style={Thumb_Style} />
      </button>
      {Label !== undefined && <span>{Label}</span>}
      {(On_Label || Off_Label) && <span aria-hidden="true">{Is_Checked ? On_Label : Off_Label}</span>}
    </label>
  );
};

export default Toggle_Switch;
