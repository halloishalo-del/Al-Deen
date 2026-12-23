import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import type { Dropdown_Spring } from "./Types";

interface Dropdown_State_Options {
  Is_Open?: boolean;
  Default_Open: boolean;
  Disabled: boolean;
  Close_On_Outside_Click: boolean;
  Close_On_Escape: boolean;
  On_Open_Change?: (Next_Open: boolean) => void;
}

/**
 * Open-state (controlled of uncontrolled), klik buiten en Escape.
 */
export function Use_Dropdown_State({
  Is_Open,
  Default_Open,
  Disabled,
  Close_On_Outside_Click,
  Close_On_Escape,
  On_Open_Change,
}: Dropdown_State_Options) {
  const Is_Controlled = Is_Open !== undefined;
  const [Internal_Open, Set_Internal_Open] = useState(Default_Open);
  const Open = !Disabled && (Is_Controlled ? Boolean(Is_Open) : Internal_Open);

  const Root_Reference = useRef<HTMLDivElement>(null);
  const Open_Reference = useRef(Open);
  Open_Reference.current = Open;
  const Controlled_Reference = useRef(Is_Controlled);
  Controlled_Reference.current = Is_Controlled;
  const Change_Reference = useRef(On_Open_Change);
  Change_Reference.current = On_Open_Change;

  const Set_Open = useCallback((Next: boolean) => {
    if (Next === Open_Reference.current) return;
    if (!Controlled_Reference.current) Set_Internal_Open(Next);
    Change_Reference.current?.(Next);
  }, []);

  useEffect(() => {
    if (!Open) return;

    const On_Pointer_Down = (Event: PointerEvent) => {
      if (!Close_On_Outside_Click) return;
      const Root = Root_Reference.current;
      if (Root && !Root.contains(Event.target as Node)) Set_Open(false);
    };

    const On_Key_Down = (Event: KeyboardEvent) => {
      if (Event.key !== "Escape" || !Close_On_Escape) return;
      const Root = Root_Reference.current;
      const Focus_Is_Inside =
        !!Root &&
        (Root.contains(document.activeElement) ||
          document.activeElement === document.body);
      Set_Open(false);
      // Focus terug naar de trigger zodat toetsenbordgebruikers niet verdwalen.
      if (Focus_Is_Inside) Root?.querySelector<HTMLButtonElement>("button")?.focus();
    };

    document.addEventListener("pointerdown", On_Pointer_Down);
    document.addEventListener("keydown", On_Key_Down);
    return () => {
      document.removeEventListener("pointerdown", On_Pointer_Down);
      document.removeEventListener("keydown", On_Key_Down);
    };
  }, [Open, Close_On_Outside_Click, Close_On_Escape, Set_Open]);

  return { Open, Set_Open, Root_Reference };
}

const Default_Stiffness = 240;
const Default_Damping = 20;
const Default_Mass = 1;

/**
 * Eén spring-waarde die zowel het Fluid-lichaam als het paneel aanstuurt, zodat
 * vorm en inhoud nooit uit de pas lopen.
 */
export function Use_Animated_Height(Target: number, Spring?: Dropdown_Spring) {
  const Reduced_Motion = useReducedMotion();
  const [Value, Set_Value] = useState(0);
  const Value_Reference = useRef(0);

  const Stiffness = Spring?.Stiffness ?? Default_Stiffness;
  const Damping = Spring?.Damping ?? Default_Damping;
  const Mass = Spring?.Mass ?? Default_Mass;

  useEffect(() => {
    if (Reduced_Motion) {
      Value_Reference.current = Target;
      Set_Value(Target);
      return;
    }

    const Controls = animate(Value_Reference.current, Target, {
      type: "spring",
      stiffness: Stiffness,
      damping: Damping,
      mass: Mass,
      restDelta: 0.5,
      restSpeed: 0.5,
      onUpdate: (Next: number) => {
        Value_Reference.current = Next;
        Set_Value(Math.max(0, Next));
      },
      onComplete: () => {
        Value_Reference.current = Target;
        Set_Value(Target);
      },
    });
    return () => Controls.stop();
  }, [Target, Stiffness, Damping, Mass, Reduced_Motion]);

  return Value;
}
