import { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type {
  Button_Configuration_Map,
  Button_State,
  Button_Variant,
  Spacing_Configuration,
  Theme_Mode,
} from "@Web/Component/UI/Button/Types";
import { Default_Button_Configuration } from "@Web/Component/UI/Button/Preset/Default";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import { Container } from "@Web/Component/UI/Container/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import type { UI_Custom_Design_ID, UI_Design_Selection } from "@Web/Context/UI/Types";

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const Variants: Button_Variant[] = ["Primary", "Secondary"];
const States: Button_State[] = ["Default", "Hover", "Active"];
const Directions = ["Top", "Right", "Bottom", "Left"] as const;
type Direction = (typeof Directions)[number];
type Button_State_Config = Button_Configuration_Map["Light"][Button_Variant][Button_State];

function Color_Input({ Value, Fallback, On_Change }: { Value: string; Fallback: string; On_Change: (V: string) => void }) {
  return (
    <input
      type="color"
      value={HEX_REGEX.test(Value) ? Value : Fallback}
      onChange={(E) => On_Change(E.target.value)}
      className="h-6 w-6 cursor-pointer rounded border-none bg-transparent"
    />
  );
}

function Spacing_Fields({ Value, On_Change }: { Value: Spacing_Configuration; On_Change: (Side: Direction, Next: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {Directions.map((Side) => (
        <label key={Side} className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground">{Side}</span>
          <input
            type="number"
            value={Value[Side]}
            onChange={(E) => On_Change(Side, Number(E.target.value))}
            className="w-full rounded border border-border bg-transparent p-1 text-xs"
          />
        </label>
      ))}
    </div>
  );
}

/* Velden van één state (Default / Hover / Active) van één variant */
function State_Fields({
  Config,
  On_Update,
}: {
  Config: Button_State_Config;
  On_Update: (Key: string, Value: unknown) => void;
}) {
  const Gooey = Config.Gooey as Record<string, unknown>;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">BG Color</label>
        <Color_Input Value={Config.BG_Color} Fallback="#000000" On_Change={(V) => On_Update("BG_Color", V)} />
      </div>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Text Color</label>
        <Color_Input Value={Config.Text_Color} Fallback="#ffffff" On_Change={(V) => On_Update("Text_Color", V)} />
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-sm font-medium"><span>Border Radius</span><span>{Config.Border_Radius}px</span></div>
        <input type="range" min={0} max={50} value={Config.Border_Radius} onChange={(E) => On_Update("Border_Radius", Number(E.target.value))} className="w-full accent-foreground" />
      </div>
      <label className="flex items-center justify-between text-sm">
        <span>Has Border</span>
        <input type="checkbox" checked={Config.Has_Border} onChange={(E) => On_Update("Has_Border", E.target.checked)} />
      </label>
      {Config.Has_Border && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Border Color</label>
          <Color_Input Value={Config.Border_Color} Fallback="#000000" On_Change={(V) => On_Update("Border_Color", V)} />
        </div>
      )}
      <label className="flex items-center justify-between text-sm">
        <span>Has Shadow</span>
        <input type="checkbox" checked={Config.Has_Shadow} onChange={(E) => On_Update("Has_Shadow", E.target.checked)} />
      </label>
      {Config.Has_Shadow && (
        <label className="flex flex-col gap-1 text-sm">
          <span>Shadow Value</span>
          <input value={Config.Shadow} onChange={(E) => On_Update("Shadow", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
        </label>
      )}
      <label className="flex items-center justify-between text-sm">
        <span>Has Inner Shadow</span>
        <input type="checkbox" checked={!!Config.Glass_Inner_Shadow} onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.checked ? "inset 0 1px 3px rgba(255,255,255,0.35)" : "")} />
      </label>
      {!!Config.Glass_Inner_Shadow && (
        <textarea rows={2} value={Config.Glass_Inner_Shadow} onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
      )}
      <label className="flex items-center justify-between text-sm">
        <span>Has Backdrop Blur</span>
        <input type="checkbox" checked={!!Config.Glass_Backdrop_Filter} onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.checked ? "blur(10px)" : "")} />
      </label>
      {!!Config.Glass_Backdrop_Filter && (
        <input value={Config.Glass_Backdrop_Filter} onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
      )}
      <div className="space-y-1">
        <div className="flex justify-between text-sm font-medium"><span>Transparency</span><span>{Config.Transparency}</span></div>
        <input type="range" min={0} max={1} step={0.05} value={Config.Transparency} onChange={(E) => On_Update("Transparency", Number(E.target.value))} className="w-full accent-foreground" />
      </div>
      <label className="flex items-center justify-between text-sm">
        <span>Cursor</span>
        <select value={Config.Cursor} onChange={(E) => On_Update("Cursor", E.target.value)} className="rounded border border-border bg-transparent p-1 text-xs">
          <option value="pointer">pointer</option>
          <option value="default">default</option>
          <option value="not-allowed">not-allowed</option>
          <option value="wait">wait</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Transform</span>
        <input value={Config.Transform} onChange={(E) => On_Update("Transform", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Font Size</span>
        <input value={String(Config.Typography?.Font_Size ?? "14px")} onChange={(E) => On_Update("Typography", { ...Config.Typography, Font_Size: E.target.value })} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Font Weight</span>
        <input type="number" value={Number(Config.Typography?.Font_Weight ?? 700)} onChange={(E) => On_Update("Typography", { ...Config.Typography, Font_Weight: Number(E.target.value) })} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
      </label>
      <div className="space-y-2 border-t border-border pt-2">
        <span className="text-xs font-semibold text-muted-foreground">Gooey</span>
        {Object.entries(Gooey).map(([Key, Value]) => {
          if (typeof Value === "boolean") {
            return (
              <label key={Key} className="flex items-center justify-between text-sm">
                <span>{Key.replaceAll("_", " ")}</span>
                <input type="checkbox" checked={Value} onChange={(E) => On_Update("Gooey", { ...Gooey, [Key]: E.target.checked })} />
              </label>
            );
          }
          if (typeof Value === "number") {
            return (
              <label key={Key} className="flex items-center justify-between gap-3 text-sm">
                <span>{Key.replaceAll("_", " ")}</span>
                <input type="number" step={0.01} value={Value} onChange={(E) => On_Update("Gooey", { ...Gooey, [Key]: Number(E.target.value) })} className="w-28 rounded border border-border bg-transparent p-1 text-right text-xs" />
              </label>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}

/* Instellingen per thema: state-keuze + per variant de state-velden */
function Theme_Settings({
  Mode,
  Config,
  On_Update,
  Open,
  On_Toggle,
}: {
  Mode: Theme_Mode;
  Config: Button_Configuration_Map[Theme_Mode];
  On_Update: (Variant: Button_Variant, State: Button_State, Key: string, Value: unknown) => void;
  Open: Record<string, boolean>;
  On_Toggle: (Key: string) => void;
}) {
  const [State, Set_State] = useState<Button_State>("Default");
  return (
    <div className="flex flex-col gap-3">
      <Segmented_Control
        Options={States.map((S) => ({ Value: S, Label: S }))}
        Value={State}
        On_Change={(V) => Set_State(V as Button_State)}
        Variant="Secondary"
      />
      {Variants.map((Variant) => {
        const Key = `${Mode}-${Variant}`;
        return (
          <Accordion_Item key={Key} Title={`${Variant} Variant`} IsOpen={!!Open[Key]} On_Toggle={() => On_Toggle(Key)}>
            <State_Fields
              Config={Config[Variant][State]}
              On_Update={(K, V) => On_Update(Variant, State, K, V)}
            />
          </Accordion_Item>
        );
      })}
    </div>
  );
}

function Button_Appearance_Content() {
  const UI = Use_UI();
  const {
    Storage,
    Button_Selection,
    Set_Button_Selection,
    Update_Button_Design_Property,
    Update_Button_System_Override,
    Reset_Button_System_Overrides,
    Reset_Button_To_Defaults,
    Create_Button_Custom_Design,
    Rename_Custom_Design,
    Delete_Button_Custom_Design,
  } = UI;

  const [Open, Set_Open] = useState<Record<string, boolean>>({
    Design: true,
    Light_Settings: true,
    Dark_Settings: true,
    "Light-Primary": true,
    "Dark-Primary": true,
  });
  const [Light_Preview_Open, Set_Light_Preview_Open] = useState(true);
  const [Dark_Preview_Open, Set_Dark_Preview_Open] = useState(true);
  const [New_Design_Name, Set_New_Design_Name] = useState("");
  const [Rename_Design_Name, Set_Rename_Design_Name] = useState("");

  const Design = Button_Selection.Design as UI_Design_Selection;
  const Is_System_Design = Design === "System";
  const Design_ID: "Default" | UI_Custom_Design_ID = Is_System_Design ? "Default" : (Design as "Default" | UI_Custom_Design_ID);
  const Button_Design =
    Design === "System" || Design === "Default"
      ? Storage.Element.Button.Default
      : Storage.Element.Button.Custom[Design] ?? Storage.Element.Button.Default;
  const System_Overrides = Storage.Element.Button.System.Overrides;

  const Design_Options = [
    { Value: "System", Label: "System" },
    { Value: "Default", Label: "Default" },
    ...Object.entries(Storage.Catalog.Designs)
      .filter(([ID]) => Boolean(Storage.Element.Button.Custom[ID]))
      .map(([ID, Entry]) => ({ Value: ID, Label: Entry.Name })),
  ];

  const Toggle_Section = (Key: string) => Set_Open((Prev) => ({ ...Prev, [Key]: !Prev[Key] }));

  const Update = (Mode: Theme_Mode) => (Variant: Button_Variant, State: Button_State, Key: string, Value: unknown) => {
    if (Is_System_Design) return;
    Update_Button_Design_Property(Design_ID, Mode, Variant, State, Key as never, Value as never);
  };

  const Handle_Save_New_Design = () => {
    const Name = New_Design_Name.trim();
    if (!Name) return;
    Create_Button_Custom_Design(Name);
    Set_New_Design_Name("");
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item Title="Design" IsOpen={!!Open.Design} On_Toggle={() => Toggle_Section("Design")}>
          <div className="space-y-3">
            <Segmented_Control Options={Design_Options} Value={String(Design)} On_Change={(V) => Set_Button_Selection({ Design: V as UI_Design_Selection })} Variant="Secondary" />
            <div className="flex gap-2">
              <input value={New_Design_Name} onChange={(E) => Set_New_Design_Name(E.target.value)} placeholder="New Button design name" className="min-w-0 flex-1 rounded border border-border bg-transparent p-2 text-xs" />
              <Custom_Button Label="Create Design" Size="sm" Variant="Secondary" On_Click={Handle_Save_New_Design} Disabled={!New_Design_Name.trim()} />
            </div>
            {Design !== "System" && Design !== "Default" && (
              <div className="flex flex-wrap gap-2">
                <input value={Rename_Design_Name} onChange={(E) => Set_Rename_Design_Name(E.target.value)} placeholder="Rename current design" className="min-w-0 flex-1 rounded border border-border bg-transparent p-2 text-xs" />
                <Custom_Button Label="Rename Design" Size="sm" Variant="Secondary" Disabled={!Rename_Design_Name.trim()} On_Click={() => { Rename_Custom_Design(Design as UI_Custom_Design_ID, Rename_Design_Name.trim()); Set_Rename_Design_Name(""); }} />
                <Custom_Button Label="Delete Design" Size="sm" Variant="Secondary" On_Click={() => Delete_Button_Custom_Design(Design as UI_Custom_Design_ID)} />
              </div>
            )}
          </div>
        </Accordion_Item>

        {Is_System_Design ? (
          <Accordion_Item Title="System Button" IsOpen={!!Open["System-Button"]} On_Toggle={() => Toggle_Section("System-Button")}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                The browser draws the native button. Only spacing can be overridden here.
              </p>
              {(["Padding", "Margin"] as const).map((Key) => {
                const Value = System_Overrides[Key] ?? Default_Button_Configuration.Light.Primary.Default[Key];
                return (
                  <Accordion_Item key={Key} Title={`${Key} (${Key === "Padding" ? "Inner" : "Outer"})`} IsOpen={!!Open[`System-${Key}`]} On_Toggle={() => Toggle_Section(`System-${Key}`)}>
                    <Spacing_Fields Value={Value} On_Change={(Side, Next) => Update_Button_System_Override(Key, { ...Value, [Side]: Next })} />
                  </Accordion_Item>
                );
              })}
              <Custom_Button Label="Reset System Overrides" Size="sm" Variant="Primary" On_Click={Reset_Button_System_Overrides} />
            </div>
          </Accordion_Item>
        ) : (
          <>
            <Accordion_Item Title="Light Theme" IsOpen={!!Open.Light_Settings} On_Toggle={() => Toggle_Section("Light_Settings")}>
              <Theme_Settings Mode="Light" Config={Button_Design.Light} On_Update={Update("Light")} Open={Open} On_Toggle={Toggle_Section} />
            </Accordion_Item>
            <Accordion_Item Title="Dark Theme" IsOpen={!!Open.Dark_Settings} On_Toggle={() => Toggle_Section("Dark_Settings")}>
              <Theme_Settings Mode="Dark" Config={Button_Design.Dark} On_Update={Update("Dark")} Open={Open} On_Toggle={Toggle_Section} />
            </Accordion_Item>
            {Design === "Default" && (
              <Custom_Button Label="Reset Default Button Settings" Size="sm" Variant="Primary" On_Click={Reset_Button_To_Defaults} />
            )}
          </>
        )}
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        <Accordion_Item Title="Light Theme" Theme="Light" IsOpen={Light_Preview_Open} On_Toggle={() => Set_Light_Preview_Open((P) => !P)}>
          <PreviewBlock Config={Is_System_Design ? Default_Button_Configuration.Light : Button_Design.Light} Title="Light Theme" />
        </Accordion_Item>
        <Accordion_Item Title="Dark Theme" Theme="Dark" IsOpen={Dark_Preview_Open} On_Toggle={() => Set_Dark_Preview_Open((P) => !P)}>
          <PreviewBlock Config={Is_System_Design ? Default_Button_Configuration.Dark : Button_Design.Dark} Title="Dark Theme" />
        </Accordion_Item>
      </div>
    </div>
  );
}

function PreviewBlock({ Config, Title }: { Config: Button_Configuration_Map[Theme_Mode]; Title: string }) {
  return (
    <Container aria-label={`${Title} Button Preview`} Class_Name_String="w-full flex flex-col items-center gap-4 rounded-lg border border-border p-4" Style_Properties={{ margin: 0 }}>
      {Variants.map((Variant) => {
        const B = Config[Variant].Default;
        return (
          <button
            key={Variant}
            type="button"
            className="px-4 py-2 font-semibold transition-colors"
            style={{
              backgroundColor: B.BG_Color,
              color: B.Text_Color,
              borderRadius: `${B.Border_Radius}px`,
              border: B.Has_Border ? `1px solid ${B.Border_Color}` : "none",
              boxShadow: B.Has_Shadow ? B.Shadow : "none",
              opacity: 1 - (B.Transparency ?? 0),
              cursor: B.Cursor,
              transform: B.Transform,
            }}
          >
            {Variant} Button
          </button>
        );
      })}
    </Container>
  );
}

export function Button_Appearance() {
  return <Button_Appearance_Content />;
}

export default Button_Appearance;
