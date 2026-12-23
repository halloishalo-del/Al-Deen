import React, {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";
import { Class_Names } from "@/Library/Utility";
import { Button } from "@Web/Component/UI/Button/Index";
import { Use_Animated_Height, Use_Dropdown_State } from "./Use_Dropdown";
import type {
  Dropdown_Content_API,
  Dropdown_Properties,
} from "./Types";

export type {
  Dropdown_Content,
  Dropdown_Content_API,
  Dropdown_Properties,
  Dropdown_Spring,
} from "./Types";

export const Dropdown: React.FC<Dropdown_Properties> = ({
  Title,
  Icon,
  Show_Chevron = true,
  Content,
  children,
  Width,
  Expanded_Width,
  Height,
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
  Spring,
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

  // Doelhoogte: gemeten ("auto") of vast, begrensd door Max_Panel_Height.
  const Natural_Height = Is_Auto ? Measured_Height : Panel_Height;
  const Capped_Height =
    Max_Panel_Height !== undefined
      ? Math.min(Natural_Height, Max_Panel_Height)
      : Natural_Height;
  const Target_Height = Open ? Capped_Height : 0;

  const Visible_Height = Use_Animated_Height(Target_Height, Spring);

  // De inhoud blijft gemount tot de sluit-animatie klaar is.
  const Is_Mounted = Open || Visible_Height > 0.5;
  // Zolang het paneel beweegt blijft Fluid in zijn actieve staat, anders
  // verdwijnt het lichaam al terwijl het paneel nog inklapt.
  const Is_Active = Open || Visible_Height > 0.5;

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
  // Gememoïseerd: tijdens de animatie verandert Visible_Height elk frame, maar
  // de inhoud van de parent hoeft dan niet opnieuw te renderen.
  const Rendered_Content = useMemo(() => {
    if (typeof Content_Source === "function") {
      const API: Dropdown_Content_API = { Close };
      return Content_Source(API);
    }
    return Content_Source;
  }, [Content_Source, Close]);

  const Resolved_Label =
    Aria_Label ?? (typeof Title === "string" ? Title : undefined);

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

  const Expanded_Content = Is_Mounted ? (
    <div
      ref={Content_Reference}
      id={Panel_ID}
      role="region"
      aria-label={Resolved_Label}
      className={Panel_Class_Name_String}
      style={{
        boxSizing: "border-box",
        width: "100%",
        padding: 12,
        height: Is_Auto ? undefined : Panel_Height,
        maxHeight: Max_Panel_Height,
        overflowX: "hidden",
        overflowY: "auto",
        ...Panel_Style_Properties,
      }}
    >
      {Rendered_Content}
    </div>
  ) : undefined;

  return (
    <div
      ref={Root_Reference}
      className={Class_Names("relative", Class_Name_String)}
      style={{
        display: "inline-block",
        width: Width !== undefined ? `${Width}px` : "100%",
      }}
    >
      <Button
        Label={Label_Node}
        Icon={Icon}
        Width={Width}
        Height={Height}
        Variant={Variant}
        Theme={Theme}
        Size={Size}
        Disabled={Disabled}
        Style_Properties={Style_Properties}
        aria-label={Resolved_Label}
        aria-expanded={Open}
        aria-controls={Is_Mounted ? Panel_ID : undefined}
        Active={Is_Active}
        On_Click={() => Set_Open(!Open)}
        Expanded_Height={Visible_Height}
        Expanded_Content={Expanded_Content}
        Expanded_Content_Width={Expanded_Width}
      />
    </div>
  );
};

export default Dropdown;
