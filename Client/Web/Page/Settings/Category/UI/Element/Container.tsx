import { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type { Container_Configuration, Container_Spacing } from "@Web/Component/UI/Container/Types";
import { Container } from "@Web/Component/UI/Container/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import type { UI_Custom_Design_ID, UI_Design_Selection } from "@Web/Context/UI/Types";

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const Directions = ["Top", "Right", "Bottom", "Left"] as const;
type Direction = (typeof Directions)[number];

function Color_Field({ Label, Value, Fallback, On_Change }: { Label: string; Value: string; Fallback: string; On_Change: (V: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm font-medium">{Label}</label>
      <div className="flex items-center gap-2">
        <input type="text" value={Value} onChange={(E) => On_Change(E.target.value)} className="w-40 min-w-0 rounded border border-border bg-transparent p-1 text-xs" />
        <input type="color" value={HEX_REGEX.test(Value) ? Value : Fallback} onChange={(E) => On_Change(E.target.value)} aria-label={`${Label} color picker`} className="h-6 w-6 cursor-pointer rounded border-none bg-transparent" />
      </div>
    </div>
  );
}

function Spacing_Fields({ Value, On_Change }: { Value: Container_Spacing; On_Change: (Side: Direction, Next: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {Directions.map((Side) => (
        <label key={Side} className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground">{Side}</span>
          <input type="number" value={Value[Side]} onChange={(E) => On_Change(Side, Number(E.target.value))} className="w-full rounded border border-border bg-transparent p-1 text-xs" />
        </label>
      ))}
    </div>
  );
}

/* Instellingen per thema: één set velden, gekoppeld aan het thema */
function Theme_Settings({
  Config,
  On_Update,
  Open,
  On_Toggle,
  Prefix,
}: {
  Config: Container_Configuration;
  On_Update: <K extends keyof Container_Configuration>(Key: K, Value: Container_Configuration[K]) => void;
  Open: Record<string, boolean>;
  On_Toggle: (Key: string) => void;
  Prefix: string;
}) {
  const Section = (Key: string) => `${Prefix}_${Key}`;
  const Has_Shadow = !!Config.Shadow && Config.Shadow !== "none";
  return (
    <div className="flex flex-col gap-3">
      <Accordion_Item Title="Style" IsOpen={!!Open[Section("Style")]} On_Toggle={() => On_Toggle(Section("Style"))}>
        <div className="space-y-3">
          <Color_Field Label="BG Color" Value={Config.BG_Color} Fallback="#ffffff" On_Change={(V) => On_Update("BG_Color", V)} />
          <Color_Field Label="Text Color" Value={Config.Text_Color} Fallback="#09090b" On_Change={(V) => On_Update("Text_Color", V)} />
          <div className="space-y-1">
            <div className="flex justify-between text-sm font-medium"><span>Border Radius</span><span>{Config.Border_Radius}</span></div>
            <input type="range" min={0} max={60} value={Config.Border_Radius} onChange={(E) => On_Update("Border_Radius", Number(E.target.value))} className="w-full accent-foreground" />
          </div>
          <label className="flex items-center justify-between text-sm">
            <span>Has Border</span>
            <input type="checkbox" checked={Config.Has_Border} onChange={(E) => On_Update("Has_Border", E.target.checked)} />
          </label>
          {Config.Has_Border && <Color_Field Label="Border Color" Value={Config.Border_Color} Fallback="#000000" On_Change={(V) => On_Update("Border_Color", V)} />}
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Shadow & Glass" IsOpen={!!Open[Section("Glass")]} On_Toggle={() => On_Toggle(Section("Glass"))}>
        <div className="space-y-3">
          <label className="flex items-center justify-between text-sm">
            <span>Has Shadow</span>
            <input type="checkbox" checked={Has_Shadow} onChange={(E) => On_Update("Shadow", E.target.checked ? "0 4px 12px rgba(0,0,0,0.15)" : "none")} />
          </label>
          {Has_Shadow && (
            <input value={Config.Shadow} onChange={(E) => On_Update("Shadow", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
          )}
          <label className="flex items-center justify-between text-sm">
            <span>Has Inner Shadow</span>
            <input type="checkbox" checked={!!Config.Glass_Inner_Shadow} onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.checked ? "inset 0 1px 3px rgba(255,255,255,0.35)" : "")} />
          </label>
          {!!Config.Glass_Inner_Shadow && (
            <textarea rows={3} value={Config.Glass_Inner_Shadow} onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
          )}
          <label className="flex items-center justify-between text-sm">
            <span>Has Backdrop Blur</span>
            <input type="checkbox" checked={!!Config.Glass_Backdrop_Filter} onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.checked ? "blur(10px)" : "")} />
          </label>
          {!!Config.Glass_Backdrop_Filter && (
            <input value={Config.Glass_Backdrop_Filter} onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.value)} className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
          )}
        </div>
      </Accordion_Item>

      <Accordion_Item Title="Padding (Inner)" IsOpen={!!Open[Section("Padding")]} On_Toggle={() => On_Toggle(Section("Padding"))}>
        <Spacing_Fields Value={Config.Padding} On_Change={(Side, Next) => On_Update("Padding", { ...Config.Padding, [Side]: Next })} />
      </Accordion_Item>

      <Accordion_Item Title="Margin (Outer)" IsOpen={!!Open[Section("Margin")]} On_Toggle={() => On_Toggle(Section("Margin"))}>
        <Spacing_Fields Value={Config.Margin} On_Change={(Side, Next) => On_Update("Margin", { ...Config.Margin, [Side]: Next })} />
      </Accordion_Item>
    </div>
  );
}

function Preview_Block({ Config, Title }: { Config: Container_Configuration; Title: string }) {
  return (
    <Container aria-label={`${Title} Preview`} Class_Name_String="w-full rounded-lg border border-border p-4" Style_Properties={{ margin: 0 }}>
      <div className="space-y-4">
        <Custom_Button Variant="Primary" Label="Primary Button" />
        <Custom_Button Variant="Secondary" Label="Secondary Button" />
      </div>
    </Container>
  );
}

function Container_Appearance_Content() {
  const UI = Use_UI();
  const {
    Storage,
    Container_Selection,
    Set_Container_Selection,
    Create_Container_Custom_Design,
    Rename_Container_Custom_Design,
    Delete_Container_Custom_Design,
    Update_Container_Design_Property,
    Update_Container_System_Override,
    Reset_Container_To_Defaults,
  } = UI;

  const [Open, Set_Open] = useState<Record<string, boolean>>({
    Design: true,
    Light_Settings: true,
    Dark_Settings: true,
    Light_Style: true,
    Dark_Style: true,
  });
  const [Light_Preview_Open, Set_Light_Preview_Open] = useState(true);
  const [Dark_Preview_Open, Set_Dark_Preview_Open] = useState(true);
  const [New_Design_Name, Set_New_Design_Name] = useState("");
  const [Rename_Design_Name, Set_Rename_Design_Name] = useState("");

  const Design = Container_Selection.Design as UI_Design_Selection;
  const Is_System_Design = Design === "System";
  const Design_ID: "Default" | UI_Custom_Design_ID = Is_System_Design ? "Default" : (Design as "Default" | UI_Custom_Design_ID);
  const Design_Config =
    Design === "System" || Design === "Default"
      ? Storage.Element.Container.Default
      : Storage.Element.Container.Custom[Design] ?? Storage.Element.Container.Default;

  const Design_Options = [
    { Value: "System", Label: "System" },
    { Value: "Default", Label: "Default" },
    ...Object.entries(Storage.Catalog.Designs)
      .filter(([ID]) => Boolean(Storage.Element.Container.Custom[ID]))
      .map(([ID, Entry]) => ({ Value: ID, Label: Entry.Name })),
  ];

  const Toggle_Section = (Key: string) => Set_Open((Prev) => ({ ...Prev, [Key]: !Prev[Key] }));

  const Update = (Mode: Theme_Mode) =>
    <K extends keyof Container_Configuration>(Key: K, Value: Container_Configuration[K]) => {
      if (Is_System_Design) return;
      Update_Container_Design_Property(Design_ID, Mode, Key, Value);
    };

  const Handle_Create = () => {
    const Name = New_Design_Name.trim();
    if (!Name) return;
    Create_Container_Custom_Design(Name);
    Set_New_Design_Name("");
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item Title="Design" IsOpen={!!Open.Design} On_Toggle={() => Toggle_Section("Design")}>
          <div className="space-y-3">
            <Segmented_Control Options={Design_Options} Value={String(Design)} On_Change={(V) => Set_Container_Selection({ Design: V as UI_Design_Selection })} Variant="Secondary" />
            <div className="flex gap-2">
              <input value={New_Design_Name} onChange={(E) => Set_New_Design_Name(E.target.value)} placeholder="New design name" className="min-w-0 flex-1 rounded border border-border bg-transparent p-1.5 text-xs" />
              <Custom_Button Variant="Secondary" Label="Create" On_Click={Handle_Create} Disabled={!New_Design_Name.trim()} />
            </div>
            {Design !== "System" && Design !== "Default" && (
              <div className="space-y-2 border-t border-border pt-2">
                <input value={Rename_Design_Name} onChange={(E) => Set_Rename_Design_Name(E.target.value)} placeholder="Rename current design" className="w-full rounded border border-border bg-transparent p-1.5 text-xs" />
                <div className="flex gap-2">
                  <Custom_Button Variant="Secondary" Label="Rename" On_Click={() => { Rename_Container_Custom_Design(Design as UI_Custom_Design_ID, Rename_Design_Name.trim()); Set_Rename_Design_Name(""); }} Disabled={!Rename_Design_Name.trim()} />
                  <Custom_Button Variant="Secondary" Label="Delete Design" On_Click={() => Delete_Container_Custom_Design(Design as UI_Custom_Design_ID)} />
                </div>
              </div>
            )}
          </div>
        </Accordion_Item>

        {Is_System_Design ? (
          <Accordion_Item Title="System Overrides" IsOpen={!!Open.System} On_Toggle={() => Toggle_Section("System")}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Only spacing can be overridden for the System design.</p>
              <Spacing_Fields Value={Design_Config.Padding} On_Change={(Side, Next) => Update_Container_System_Override("Padding", { ...Design_Config.Padding, [Side]: Next })} />
              <Custom_Button Variant="Secondary" Label="Reset to Default" On_Click={Reset_Container_To_Defaults} />
            </div>
          </Accordion_Item>
        ) : (
          <>
            <Accordion_Item Title="Light Theme" IsOpen={!!Open.Light_Settings} On_Toggle={() => Toggle_Section("Light_Settings")}>
              <Theme_Settings Config={Design_Config.Light} On_Update={Update("Light")} Open={Open} On_Toggle={Toggle_Section} Prefix="Light" />
            </Accordion_Item>
            <Accordion_Item Title="Dark Theme" IsOpen={!!Open.Dark_Settings} On_Toggle={() => Toggle_Section("Dark_Settings")}>
              <Theme_Settings Config={Design_Config.Dark} On_Update={Update("Dark")} Open={Open} On_Toggle={Toggle_Section} Prefix="Dark" />
            </Accordion_Item>
            {Design === "Default" && <Custom_Button Variant="Secondary" Label="Reset to Default" On_Click={Reset_Container_To_Defaults} />}
          </>
        )}
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        {!Is_System_Design && (
          <>
            <Accordion_Item Title="Light Theme" Theme="Light" IsOpen={Light_Preview_Open} On_Toggle={() => Set_Light_Preview_Open((P) => !P)}>
              <Preview_Block Config={Design_Config.Light} Title="Light Theme" />
            </Accordion_Item>
            <Accordion_Item Title="Dark Theme" Theme="Dark" IsOpen={Dark_Preview_Open} On_Toggle={() => Set_Dark_Preview_Open((P) => !P)}>
              <Preview_Block Config={Design_Config.Dark} Title="Dark Theme" />
            </Accordion_Item>
          </>
        )}
      </div>
    </div>
  );
}

export function Container_Appearance() {
  return <Container_Appearance_Content />;
}

export default Container_Appearance;
