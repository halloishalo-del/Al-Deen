import { useCallback, useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type {
  Accordion_Configuration,
  Accordion_Gooey_Configuration,
  Accordion_Spacing,
  Accordion_Title_Align,
} from "@Web/Component/UI/Accordion/Types";
import { Default_Accordion_Configuration } from "@Web/Component/UI/Accordion/Preset/Default";
import type { UI_Custom_Design_ID, UI_Design_Selection } from "@Web/Context/UI/Types";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const Directions = ["Top", "Right", "Bottom", "Left"] as const;
type Direction = (typeof Directions)[number];
const Fallback_Shadow = "0 4px 12px rgba(0, 0, 0, 0.15)";

function Color_Field({
  Label,
  Value,
  Fallback,
  On_Change,
}: {
  Label: string;
  Value: string;
  Fallback: string;
  On_Change: (Value: string) => void;
}) {
  const Picker_Value = HEX_REGEX.test(Value) ? Value : Fallback;
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm font-medium">{Label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={Value}
          onChange={(E) => On_Change(E.target.value)}
          className="w-40 min-w-0 p-1 border border-border rounded bg-transparent text-xs"
        />
        <input
          type="color"
          value={Picker_Value}
          onChange={(E) => On_Change(E.target.value)}
          aria-label={`${Label} color picker`}
          className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
        />
      </div>
    </div>
  );
}

function Number_Field({
  Label,
  Value,
  On_Change,
  Min,
  Max,
  Step = 1,
}: {
  Label: string;
  Value: number;
  On_Change: (Value: number) => void;
  Min?: number;
  Max?: number;
  Step?: number;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium">{Label}</span>
      <input
        type="number"
        value={Value}
        min={Min}
        max={Max}
        step={Step}
        onChange={(E) => On_Change(Number(E.target.value))}
        className="w-28 p-1 border border-border rounded bg-transparent text-xs text-right"
      />
    </label>
  );
}

function Range_Field({
  Label,
  Value,
  Min,
  Max,
  Step = 1,
  On_Change,
}: {
  Label: string;
  Value: number;
  Min: number;
  Max: number;
  Step?: number;
  On_Change: (Value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-3 text-sm font-medium">
        <span>{Label}</span>
        <span className="text-muted-foreground tabular-nums">{Value}</span>
      </div>
      <input
        type="range"
        min={Min}
        max={Max}
        step={Step}
        value={Value}
        onChange={(E) => On_Change(Number(E.target.value))}
        className="w-full accent-foreground"
      />
    </div>
  );
}

function Toggle_Field({
  Label,
  Value,
  On_Change,
}: {
  Label: string;
  Value: boolean;
  On_Change: (Value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm font-medium">{Label}</label>
      <input
        type="checkbox"
        checked={Value}
        onChange={(E) => On_Change(E.target.checked)}
        className="h-4 w-4 rounded accent-foreground cursor-pointer"
      />
    </div>
  );
}

/* ---------- Instellingen per thema ---------- */

type Theme_Settings_Props = {
  Config: Accordion_Configuration;
  Mode: Theme_Mode;
  On_Update: <K extends keyof Accordion_Configuration>(
    Key: K,
    Value: Accordion_Configuration[K]
  ) => void;
  Open_Sections: Record<string, boolean>;
  On_Toggle: (Key: string) => void;
};

function Theme_Settings({ Config, Mode, On_Update, Open_Sections, On_Toggle }: Theme_Settings_Props) {
  const Section = (Key: string) => `${Mode}_${Key}`;

  const Has_Shadow = !!Config.Shadow && Config.Shadow !== "none";
  const Title_In_Container = Config.Title_In_Container ?? false;
  const Title_Align: Accordion_Title_Align = Config.Title_Align ?? "Left";
  const Has_Divider = Config.Has_Divider ?? false;

  const Defaults = Default_Accordion_Configuration[Mode]["default"];

  const Update_Gooey = <K extends keyof Accordion_Gooey_Configuration>(
    Key: K,
    Value: Accordion_Gooey_Configuration[K]
  ) => On_Update("Gooey", { ...Config.Gooey, [Key]: Value });

  const Update_Spacing = (Key: "Body_Padding" | "Margin", Side: Direction, Value: number) => {
    const Current: Accordion_Spacing = Config[Key];
    On_Update(Key, { ...Current, [Side]: Value });
  };

  return (
    <div className="flex flex-col gap-3">
      <Accordion_Item Title="Title" IsOpen={!!Open_Sections[Section("Title")]} On_Toggle={() => On_Toggle(Section("Title"))}>
        <div className="space-y-3">
          <Toggle_Field
            Label="Title in Container"
            Value={Title_In_Container}
            On_Change={(Value) => On_Update("Title_In_Container", Value)}
          />
          <div className="space-y-1">
            <span className="text-sm font-medium">Title Align</span>
            <Segmented_Control
              Options={[
                { Value: "Left", Label: "Left" },
                { Value: "Center", Label: "Center" },
                { Value: "Right", Label: "Right" },
              ]}
              Value={Title_Align}
              On_Change={(Value) => On_Update("Title_Align", Value as Accordion_Title_Align)}
              Variant="Secondary"
            />
          </div>
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Style" IsOpen={!!Open_Sections[Section("Style")]} On_Toggle={() => On_Toggle(Section("Style"))}>
        <div className="space-y-3">
          <Color_Field Label="BG Color" Value={Config.BG_Color} Fallback="#ffffff" On_Change={(Value) => On_Update("BG_Color", Value)} />
          <Color_Field Label="Text Color" Value={Config.Text_Color} Fallback="#09090b" On_Change={(Value) => On_Update("Text_Color", Value)} />
          <Range_Field Label="Border Radius" Value={Config.Border_Radius} Min={0} Max={60} On_Change={(Value) => On_Update("Border_Radius", Value)} />
          <Toggle_Field Label="Has Border" Value={Config.Has_Border} On_Change={(Value) => On_Update("Has_Border", Value)} />
          {Config.Has_Border && (
            <Color_Field Label="Border Color" Value={Config.Border_Color} Fallback="#000000" On_Change={(Value) => On_Update("Border_Color", Value)} />
          )}
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Shadow & Glass" IsOpen={!!Open_Sections[Section("Glass")]} On_Toggle={() => On_Toggle(Section("Glass"))}>
        <div className="space-y-3">
          <Toggle_Field
            Label="Has Shadow"
            Value={Has_Shadow}
            On_Change={(Enabled) =>
              On_Update("Shadow", Enabled ? (Defaults.Shadow !== "none" ? Defaults.Shadow : Fallback_Shadow) : "none")
            }
          />
          {Has_Shadow && (
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Shadow Value</span>
              <input
                type="text"
                value={Config.Shadow}
                onChange={(E) => On_Update("Shadow", E.target.value)}
                placeholder="0 4px 12px rgba(0,0,0,0.12)"
                className="w-full p-1.5 border border-border rounded bg-transparent text-xs"
              />
            </label>
          )}

          <Toggle_Field
            Label="Has Inner Shadow"
            Value={!!Config.Glass_Inner_Shadow}
            On_Change={(Enabled) =>
              On_Update("Glass_Inner_Shadow", Enabled ? Defaults.Glass_Inner_Shadow ?? "inset 0 1px 3px rgba(255,255,255,0.35)" : "")
            }
          />
          {!!Config.Glass_Inner_Shadow && (
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Inner Shadow Value</span>
              <textarea
                rows={3}
                value={Config.Glass_Inner_Shadow}
                onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.value)}
                className="w-full p-1.5 border border-border rounded bg-transparent text-xs"
              />
            </label>
          )}

          <Toggle_Field
            Label="Has Backdrop Blur"
            Value={!!Config.Glass_Backdrop_Filter}
            On_Change={(Enabled) =>
              On_Update("Glass_Backdrop_Filter", Enabled ? Defaults.Glass_Backdrop_Filter || "blur(10px)" : "")
            }
          />
          {!!Config.Glass_Backdrop_Filter && (
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Backdrop Filter Value</span>
              <input
                type="text"
                value={Config.Glass_Backdrop_Filter}
                onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.value)}
                placeholder="blur(10px)"
                className="w-full p-1.5 border border-border rounded bg-transparent text-xs"
              />
            </label>
          )}
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Header" IsOpen={!!Open_Sections[Section("Header")]} On_Toggle={() => On_Toggle(Section("Header"))}>
        <div className="space-y-3">
          <Number_Field Label="Header Height" Value={Config.Header_Height} Min={24} Max={120} On_Change={(Value) => On_Update("Header_Height", Value)} />
          <Number_Field Label="Header Font Size" Value={Config.Header_Font_Size} Min={8} Max={40} On_Change={(Value) => On_Update("Header_Font_Size", Value)} />
          <Number_Field Label="Header Padding X" Value={Config.Header_Padding_X} Min={0} Max={80} On_Change={(Value) => On_Update("Header_Padding_X", Value)} />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Body" IsOpen={!!Open_Sections[Section("Body")]} On_Toggle={() => On_Toggle(Section("Body"))}>
        <div className="space-y-3">
          <Toggle_Field Label="Break Line" Value={Has_Divider} On_Change={(Value) => On_Update("Has_Divider", Value)} />
          <div className="grid grid-cols-2 gap-2">
            {Directions.map((Side) => (
              <div key={Side} className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-semibold text-muted-foreground">{Side}</span>
                <input
                  type="number"
                  value={Config.Body_Padding[Side]}
                  onChange={(E) => Update_Spacing("Body_Padding", Side, Number(E.target.value))}
                  className="w-full p-1 border border-border rounded bg-transparent text-xs"
                />
              </div>
            ))}
          </div>
          <Number_Field Label="Body Gap" Value={Config.Body_Gap} Min={0} Max={80} On_Change={(Value) => On_Update("Body_Gap", Value)} />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Margin (Outer)" IsOpen={!!Open_Sections[Section("Margin")]} On_Toggle={() => On_Toggle(Section("Margin"))}>
        <div className="grid grid-cols-2 gap-2">
          {Directions.map((Side) => (
            <div key={Side} className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-semibold text-muted-foreground">{Side}</span>
              <input
                type="number"
                value={Config.Margin[Side]}
                onChange={(E) => Update_Spacing("Margin", Side, Number(E.target.value))}
                className="w-full p-1 border border-border rounded bg-transparent text-xs"
              />
            </div>
          ))}
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Gooey — General" IsOpen={!!Open_Sections[Section("Gooey")]} On_Toggle={() => On_Toggle(Section("Gooey"))}>
        <div className="space-y-3">
          <Toggle_Field Label="Enable Gooey" Value={Config.Gooey.Enabled} On_Change={(Value) => Update_Gooey("Enabled", Value)} />
          <Toggle_Field Label="Draw Body" Value={Config.Gooey.Draw_Body} On_Change={(Value) => Update_Gooey("Draw_Body", Value)} />
          <Number_Field Label="Blur" Value={Config.Gooey.Blur} Min={0} Max={30} Step={0.1} On_Change={(Value) => Update_Gooey("Blur", Value)} />
          <Number_Field Label="Contrast" Value={Config.Gooey.Contrast} Min={1} Max={40} Step={0.1} On_Change={(Value) => Update_Gooey("Contrast", Value)} />
          <Number_Field Label="Canvas Padding" Value={Config.Gooey.Canvas_Padding} Min={0} Max={100} On_Change={(Value) => Update_Gooey("Canvas_Padding", Value)} />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Gooey — Shape & Spring" IsOpen={!!Open_Sections[Section("Shape")]} On_Toggle={() => On_Toggle(Section("Shape"))}>
        <div className="space-y-3">
          <Number_Field Label="Wave Frequency" Value={Config.Gooey.Wave_Frequency} Step={0.001} On_Change={(V) => Update_Gooey("Wave_Frequency", V)} />
          <Number_Field Label="Wave Amplitude" Value={Config.Gooey.Wave_Amplitude} Step={0.1} On_Change={(V) => Update_Gooey("Wave_Amplitude", V)} />
          <Number_Field Label="Rest Outline Amplitude" Value={Config.Gooey.Rest_Outline_Amplitude} Step={0.1} On_Change={(V) => Update_Gooey("Rest_Outline_Amplitude", V)} />
          <Number_Field Label="Scale Breathe Amplitude" Value={Config.Gooey.Scale_Breathe_Amplitude} Step={0.001} On_Change={(V) => Update_Gooey("Scale_Breathe_Amplitude", V)} />
          <Number_Field Label="Press Scale X" Value={Config.Gooey.Press_Scale_X} Step={0.01} On_Change={(V) => Update_Gooey("Press_Scale_X", V)} />
          <Number_Field Label="Press Scale Y" Value={Config.Gooey.Press_Scale_Y} Step={0.01} On_Change={(V) => Update_Gooey("Press_Scale_Y", V)} />
          <Number_Field Label="Spring Stiffness" Value={Config.Gooey.Spring_Stiffness} Step={0.01} On_Change={(V) => Update_Gooey("Spring_Stiffness", V)} />
          <Number_Field Label="Spring Damping" Value={Config.Gooey.Spring_Damping} Step={0.01} On_Change={(V) => Update_Gooey("Spring_Damping", V)} />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Gooey — Physics & Droplets" IsOpen={!!Open_Sections[Section("Physics")]} On_Toggle={() => On_Toggle(Section("Physics"))}>
        <div className="space-y-3">
          <Number_Field Label="Friction" Value={Config.Gooey.Friction} Step={0.01} On_Change={(V) => Update_Gooey("Friction", V)} />
          <Number_Field Label="Attraction" Value={Config.Gooey.Attraction} Step={0.001} On_Change={(V) => Update_Gooey("Attraction", V)} />
          <Number_Field Label="Attraction Jitter" Value={Config.Gooey.Attraction_Jitter} Step={0.001} On_Change={(V) => Update_Gooey("Attraction_Jitter", V)} />
          <Number_Field Label="Droplet Min Radius" Value={Config.Gooey.Droplet_Min_Radius} Min={0} Step={0.5} On_Change={(V) => Update_Gooey("Droplet_Min_Radius", V)} />
          <Number_Field Label="Droplet Max Radius" Value={Config.Gooey.Droplet_Max_Radius} Min={0} Step={0.5} On_Change={(V) => Update_Gooey("Droplet_Max_Radius", V)} />
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Gooey — Splash" IsOpen={!!Open_Sections[Section("Splash")]} On_Toggle={() => On_Toggle(Section("Splash"))}>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">Hover Splash</p>
            <Number_Field Label="Min" Value={Config.Gooey.Hover_Splash_Min} Min={0} On_Change={(V) => Update_Gooey("Hover_Splash_Min", V)} />
            <Number_Field Label="Max" Value={Config.Gooey.Hover_Splash_Max} Min={0} On_Change={(V) => Update_Gooey("Hover_Splash_Max", V)} />
            <Number_Field Label="Intensity" Value={Config.Gooey.Hover_Splash_Intensity} Min={0} Step={0.1} On_Change={(V) => Update_Gooey("Hover_Splash_Intensity", V)} />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">Press Splash</p>
            <Number_Field Label="Min" Value={Config.Gooey.Press_Splash_Min} Min={0} On_Change={(V) => Update_Gooey("Press_Splash_Min", V)} />
            <Number_Field Label="Max" Value={Config.Gooey.Press_Splash_Max} Min={0} On_Change={(V) => Update_Gooey("Press_Splash_Max", V)} />
            <Number_Field Label="Intensity" Value={Config.Gooey.Press_Splash_Intensity} Min={0} Step={0.1} On_Change={(V) => Update_Gooey("Press_Splash_Intensity", V)} />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">Release Splash</p>
            <Number_Field Label="Min" Value={Config.Gooey.Release_Splash_Min} Min={0} On_Change={(V) => Update_Gooey("Release_Splash_Min", V)} />
            <Number_Field Label="Max" Value={Config.Gooey.Release_Splash_Max} Min={0} On_Change={(V) => Update_Gooey("Release_Splash_Max", V)} />
            <Number_Field Label="Intensity" Value={Config.Gooey.Release_Splash_Intensity} Min={0} Step={0.1} On_Change={(V) => Update_Gooey("Release_Splash_Intensity", V)} />
          </div>
        </div>
      </Accordion_Item>
    </div>
  );
}

/* ---------- Hoofdcomponent ---------- */

function Accordion_Appearance_Content() {
  const UI = Use_UI();
  const {
    Storage,
    Accordion_Selection,
    Set_Accordion_Selection,
    Create_Accordion_Custom_Design,
    Rename_Accordion_Custom_Design,
    Delete_Accordion_Custom_Design,
    Update_Accordion_Design_Property,
    Reset_Accordion_To_Defaults,
  } = UI;

  const [Open_Sections, Set_Open_Sections] = useState<Record<string, boolean>>({
    Design: true,
    Light_Settings: true,
    Dark_Settings: true,
    Light_Title: true,
    Light_Style: true,
    Dark_Title: true,
    Dark_Style: true,
  });
  const [Light_Preview_Open, Set_Light_Preview_Open] = useState(true);
  const [Dark_Preview_Open, Set_Dark_Preview_Open] = useState(true);
  const [New_Design_Name, Set_New_Design_Name] = useState("");
  const [Rename_Design_Name, Set_Rename_Design_Name] = useState("");

  const Design = Accordion_Selection.Design;
  const Is_System_Design = Design === "System";
  const Design_ID: "Default" | UI_Custom_Design_ID = Design === "System" ? "Default" : Design;
  const Design_Config =
    Design === "System" || Design === "Default"
      ? Storage.Element.Accordion.Default
      : Storage.Element.Accordion.Custom[Design] ?? Storage.Element.Accordion.Default;

  const Light_Config: Accordion_Configuration = Design_Config.Light["default"];
  const Dark_Config: Accordion_Configuration = Design_Config.Dark["default"];

  const Design_Options = [
    { Value: "System", Label: "System" },
    { Value: "Default", Label: "Default" },
    ...Object.entries(Storage.Element.Accordion.Custom).map(([ID, Entry]) => ({ Value: ID, Label: Entry.Name })),
  ];

  const Update_Light = useCallback(
    <K extends keyof Accordion_Configuration>(Key: K, Value: Accordion_Configuration[K]) => {
      if (Is_System_Design) return;
      Update_Accordion_Design_Property(Design_ID, "Light", "default", Key, Value);
    },
    [Is_System_Design, Design_ID, Update_Accordion_Design_Property]
  );

  const Update_Dark = useCallback(
    <K extends keyof Accordion_Configuration>(Key: K, Value: Accordion_Configuration[K]) => {
      if (Is_System_Design) return;
      Update_Accordion_Design_Property(Design_ID, "Dark", "default", Key, Value);
    },
    [Is_System_Design, Design_ID, Update_Accordion_Design_Property]
  );

  const Handle_Create_Design = () => {
    if (!New_Design_Name.trim()) return;
    Create_Accordion_Custom_Design(New_Design_Name);
    Set_New_Design_Name("");
  };

  const Toggle_Section = useCallback((Key: string) => {
    Set_Open_Sections((Prev) => ({ ...Prev, [Key]: !Prev[Key] }));
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full bg-transparent">
      <div className="md:col-span-7 flex flex-col gap-3 min-w-0">
        <Accordion_Item Title="Design" IsOpen={!!Open_Sections.Design} On_Toggle={() => Toggle_Section("Design")}>
          <div className="space-y-3">
            <Segmented_Control
              Options={Design_Options}
              Value={String(Design)}
              On_Change={(Value) => Set_Accordion_Selection({ Design: Value as UI_Design_Selection })}
              Variant="Secondary"
            />
            <div className="flex gap-2">
              <input
                value={New_Design_Name}
                onChange={(E) => Set_New_Design_Name(E.target.value)}
                placeholder="New design name"
                className="min-w-0 flex-1 p-1.5 border border-border rounded bg-transparent text-xs"
              />
              <Custom_Button Variant="Secondary" Label="Create" On_Click={Handle_Create_Design} Disabled={!New_Design_Name.trim()} />
            </div>
            {Design !== "System" && Design !== "Default" && (
              <div className="space-y-2 border-t border-border pt-2">
                <input
                  value={Rename_Design_Name}
                  onChange={(E) => Set_Rename_Design_Name(E.target.value)}
                  placeholder="Rename current design"
                  className="w-full p-1.5 border border-border rounded bg-transparent text-xs"
                />
                <div className="flex gap-2">
                  <Custom_Button
                    Variant="Secondary"
                    Label="Rename"
                    On_Click={() => {
                      Rename_Accordion_Custom_Design(Design as UI_Custom_Design_ID, Rename_Design_Name);
                      Set_Rename_Design_Name("");
                    }}
                    Disabled={!Rename_Design_Name.trim()}
                  />
                  <Custom_Button
                    Variant="Secondary"
                    Label="Delete Design"
                    On_Click={() => Delete_Accordion_Custom_Design(Design as UI_Custom_Design_ID)}
                  />
                </div>
              </div>
            )}
          </div>
        </Accordion_Item>

        <Accordion_Item Title="Light Theme" IsOpen={!!Open_Sections.Light_Settings} On_Toggle={() => Toggle_Section("Light_Settings")}>
          <Theme_Settings
            Config={Light_Config}
            Mode="Light"
            On_Update={Update_Light}
            Open_Sections={Open_Sections}
            On_Toggle={Toggle_Section}
          />
        </Accordion_Item>

        <Accordion_Item Title="Dark Theme" IsOpen={!!Open_Sections.Dark_Settings} On_Toggle={() => Toggle_Section("Dark_Settings")}>
          <Theme_Settings
            Config={Dark_Config}
            Mode="Dark"
            On_Update={Update_Dark}
            Open_Sections={Open_Sections}
            On_Toggle={Toggle_Section}
          />
        </Accordion_Item>

        <div className="pt-2">
          <Custom_Button Variant="Secondary" Label="Reset to Default" On_Click={Reset_Accordion_To_Defaults} />
        </div>
      </div>

      <div className="md:col-span-5 flex flex-col gap-4 h-fit sticky top-4 bg-transparent">
        <Accordion_Item
          Title="Light Theme"
          Theme="Light"
          Size="default"
          IsOpen={Light_Preview_Open}
          On_Toggle={() => Set_Light_Preview_Open((Prev) => !Prev)}
        >
          <p className="text-sm">
            Light theme accordion preview. Change the settings on the left to see the result immediately.
          </p>
        </Accordion_Item>

        <Accordion_Item
          Title="Dark Theme"
          Theme="Dark"
          Size="default"
          IsOpen={Dark_Preview_Open}
          On_Toggle={() => Set_Dark_Preview_Open((Prev) => !Prev)}
        >
          <p className="text-sm">
            Dark theme accordion preview. Change the settings on the left to see the result immediately.
          </p>
        </Accordion_Item>
      </div>
    </div>
  );
}

export function Accordion_Appearance() {
  return <Accordion_Appearance_Content />;
}

export default Accordion_Appearance;