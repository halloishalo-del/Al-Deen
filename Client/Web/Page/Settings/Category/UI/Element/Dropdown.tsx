import { useState } from "react";
import { Plus } from "lucide-react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import { Dropdown } from "@Web/Component/UI/Dropdown/Index";
import type { Dropdown_Configuration } from "@Web/Component/UI/Dropdown/Types";
import { Default_Dropdown_Transition } from "@Web/Component/UI/Dropdown/Transition";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import type { UI_Custom_Design_ID, UI_Design_Selection } from "@Web/Context/UI/Types";

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const Sides = ["Top", "Right", "Bottom", "Left"] as const;
const Easings = [
  { Label: "Smooth", Value: "cubic-bezier(0.65, 0, 0.35, 1)" },
  { Label: "Ease out", Value: "cubic-bezier(0.22, 1, 0.36, 1)" },
  { Label: "Bounce", Value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
  { Label: "Linear", Value: "linear" },
];
const Input_Class = "w-full rounded border border-border bg-transparent p-1.5 text-xs";

type Update_Function = <K extends keyof Dropdown_Configuration>(
  Key: K,
  Value: Dropdown_Configuration[K]
) => void;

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

function Range_Field({ Label, Value, Min, Max, Step = 1, Unit = "", On_Change }: { Label: string; Value: number; Min: number; Max: number; Step?: number; Unit?: string; On_Change: (V: number) => void }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm font-medium"><span>{Label}</span><span>{Value}{Unit}</span></div>
      <input type="range" min={Min} max={Max} step={Step} value={Value} aria-label={Label} onChange={(E) => On_Change(Number(E.target.value))} className="w-full accent-foreground" />
    </div>
  );
}

function Check_Field({ Label, Checked, On_Change }: { Label: string; Checked: boolean; On_Change: (V: boolean) => void }) {
  return (
    <label className="flex items-center justify-between text-sm">
      <span>{Label}</span>
      <input type="checkbox" checked={Checked} onChange={(E) => On_Change(E.target.checked)} />
    </label>
  );
}

function Theme_Settings({ Config, On_Update, Open, On_Toggle, Prefix }: { Config: Dropdown_Configuration; On_Update: Update_Function; Open: Record<string, boolean>; On_Toggle: (Key: string) => void; Prefix: string }) {
  const Section = (Title: string) => ({
    Title,
    IsOpen: !!Open[`${Prefix}_${Title}`],
    On_Toggle: () => On_Toggle(`${Prefix}_${Title}`),
  });

  return (
    <div className="flex flex-col gap-3">
      <Accordion_Item {...Section("Style")}>
        <div className="space-y-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            {`Panel theme when the button is ${Prefix}`}
            <select value={Config.Panel_Theme ?? "Same"} onChange={(E) => On_Update("Panel_Theme", E.target.value as Dropdown_Configuration["Panel_Theme"])} className={Input_Class}>
              <option value="Same">Same as button</option>
              <option value="Opposite">Opposite of button</option>
            </select>
          </label>
          <Color_Field Label="BG Color" Value={Config.BG_Color} Fallback="#ffffff" On_Change={(V) => On_Update("BG_Color", V)} />
          <Color_Field Label="Text Color" Value={Config.Text_Color} Fallback="#09090b" On_Change={(V) => On_Update("Text_Color", V)} />
          <Range_Field Label="Border Radius" Value={Config.Border_Radius} Min={0} Max={60} On_Change={(V) => On_Update("Border_Radius", V)} />
          <Check_Field Label="Has Border" Checked={Config.Has_Border} On_Change={(V) => On_Update("Has_Border", V)} />
          {Config.Has_Border && <Color_Field Label="Border Color" Value={Config.Border_Color} Fallback="#000000" On_Change={(V) => On_Update("Border_Color", V)} />}
        </div>
      </Accordion_Item>

      <Accordion_Item {...Section("Animation")}>
        <div className="space-y-3">
          <Range_Field Label="Duration" Unit=" ms" Value={Config.Duration ?? Default_Dropdown_Transition.Duration} Min={100} Max={2000} Step={50} On_Change={(V) => On_Update("Duration", V)} />
          <label className="flex flex-col gap-1 text-sm font-medium">
            Easing
            <select value={Config.Easing ?? Default_Dropdown_Transition.Easing} onChange={(E) => On_Update("Easing", E.target.value)} className={Input_Class}>
              {Easings.map((Option) => <option key={Option.Value} value={Option.Value}>{Option.Label}</option>)}
            </select>
          </label>
        </div>
      </Accordion_Item>

      <Accordion_Item {...Section("Shadow & Glass")}>
        <div className="space-y-3">
          <Check_Field Label="Has Shadow" Checked={Config.Has_Shadow} On_Change={(V) => On_Update("Has_Shadow", V)} />
          {Config.Has_Shadow && <input value={Config.Shadow} onChange={(E) => On_Update("Shadow", E.target.value)} className={Input_Class} />}
          <Check_Field Label="Has Inner Shadow" Checked={!!Config.Glass_Inner_Shadow} On_Change={(V) => On_Update("Glass_Inner_Shadow", V ? "inset 0 1px 3px rgba(255,255,255,0.35)" : "")} />
          {!!Config.Glass_Inner_Shadow && <textarea rows={3} value={Config.Glass_Inner_Shadow} onChange={(E) => On_Update("Glass_Inner_Shadow", E.target.value)} className={Input_Class} />}
          <Check_Field Label="Has Backdrop Blur" Checked={!!Config.Glass_Backdrop_Filter} On_Change={(V) => On_Update("Glass_Backdrop_Filter", V ? "blur(10px)" : "")} />
          {!!Config.Glass_Backdrop_Filter && <input value={Config.Glass_Backdrop_Filter} onChange={(E) => On_Update("Glass_Backdrop_Filter", E.target.value)} className={Input_Class} />}
        </div>
      </Accordion_Item>

      <Accordion_Item {...Section("Padding (Inner)")}>
        <div className="grid grid-cols-2 gap-2">
          {Sides.map((Side) => (
            <label key={Side} className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-semibold text-muted-foreground">{Side}</span>
              <input type="number" value={Config.Padding?.[Side] ?? 12} onChange={(E) => On_Update("Padding", { ...Config.Padding, [Side]: Number(E.target.value) })} className={Input_Class} />
            </label>
          ))}
        </div>
      </Accordion_Item>
    </div>
  );
}

/* Voorbeeld: alleen de Dropdown zelf, zonder Container eromheen */
function Preview_Block({ Theme }: { Theme: Theme_Mode }) {
  return (
    <div className="flex min-h-64 items-start justify-center">
      <Dropdown Theme={Theme} Title="" Icon={<Plus className="h-5 w-5" />} Show_Chevron={false} Size="icon" Width={48} Height={48} Expanded_Width={240} Expand_As_Container aria-label={`${Theme} preview`}>
        <p className="p-2 text-center text-sm">Dropdown content</p>
      </Dropdown>
    </div>
  );
}

export function Dropdown_Appearance() {
  const {
    Storage,
    Dropdown_Selection,
    Set_Dropdown_Selection,
    Create_Dropdown_Custom_Design,
    Rename_Custom_Design,
    Delete_Dropdown_Custom_Design,
    Update_Dropdown_Design_Property,
    Reset_Dropdown_To_Defaults,
  } = Use_UI();

  const [Open, Set_Open] = useState<Record<string, boolean>>({
    Design: true,
    Light: true,
    Dark: true,
    Light_Style: true,
    Dark_Style: true,
    Light_Preview: true,
    Dark_Preview: true,
  });
  const [New_Name, Set_New_Name] = useState("");
  const [Rename_Name, Set_Rename_Name] = useState("");

  const Design = Dropdown_Selection.Design as UI_Design_Selection;
  const Is_System = Design === "System";
  const Is_Custom = Design !== "System" && Design !== "Default";
  const Design_ID = (Is_System ? "Default" : Design) as "Default" | UI_Custom_Design_ID;
  const Design_Config = Is_Custom
    ? Storage.Element.Dropdown.Custom[Design as UI_Custom_Design_ID] ?? Storage.Element.Dropdown.Default
    : Storage.Element.Dropdown.Default;

  const Design_Options = [
    { Value: "System", Label: "System" },
    { Value: "Default", Label: "Default" },
    ...Object.entries(Storage.Catalog.Designs)
      .filter(([ID]) => Boolean(Storage.Element.Dropdown.Custom[ID as UI_Custom_Design_ID]))
      .map(([ID, Entry]) => ({ Value: ID, Label: Entry.Name })),
  ];

  const Toggle = (Key: string) => Set_Open((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));
  const Item = (Key: string, Title: string) => ({
    Title,
    IsOpen: !!Open[Key],
    On_Toggle: () => Toggle(Key),
  });

  const Update = (Mode: Theme_Mode): Update_Function => (Key, Value) => {
    if (!Is_System) Update_Dropdown_Design_Property(Design_ID, Mode, Key, Value);
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item {...Item("Design", "Design")}>
          <div className="space-y-3">
            <Segmented_Control Options={Design_Options} Value={String(Design)} On_Change={(V) => Set_Dropdown_Selection({ Design: V as UI_Design_Selection })} Variant="Secondary" />
            <div className="flex gap-2">
              <input value={New_Name} onChange={(E) => Set_New_Name(E.target.value)} placeholder="New design name" className={`min-w-0 flex-1 ${Input_Class}`} />
              <Custom_Button Variant="Secondary" Label="Create" Disabled={!New_Name.trim()} On_Click={() => { Create_Dropdown_Custom_Design(New_Name.trim()); Set_New_Name(""); }} />
            </div>
            {Is_Custom && (
              <div className="space-y-2 border-t border-border pt-2">
                <input value={Rename_Name} onChange={(E) => Set_Rename_Name(E.target.value)} placeholder="Rename current design" className={Input_Class} />
                <div className="flex gap-2">
                  <Custom_Button Variant="Secondary" Label="Rename" Disabled={!Rename_Name.trim()} On_Click={() => { Rename_Custom_Design(Design as UI_Custom_Design_ID, Rename_Name.trim()); Set_Rename_Name(""); }} />
                  <Custom_Button Variant="Secondary" Label="Delete Design" On_Click={() => Delete_Dropdown_Custom_Design(Design as UI_Custom_Design_ID)} />
                </div>
              </div>
            )}
          </div>
        </Accordion_Item>

        {Is_System ? (
          <p className="text-xs text-muted-foreground">The System design has no Dropdown settings.</p>
        ) : (
          (["Light", "Dark"] as const).map((Mode) => (
            <Accordion_Item key={Mode} {...Item(Mode, `${Mode} Theme`)}>
              <Theme_Settings Config={Design_Config[Mode]} On_Update={Update(Mode)} Open={Open} On_Toggle={Toggle} Prefix={Mode} />
            </Accordion_Item>
          ))
        )}
        {Design === "Default" && <Custom_Button Variant="Primary" Label="Reset to Default" On_Click={Reset_Dropdown_To_Defaults} />}
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        {!Is_System && (["Light", "Dark"] as const).map((Mode) => (
          <Accordion_Item key={Mode} Theme={Mode} {...Item(`${Mode}_Preview`, `${Mode} Theme`)}>
            <Preview_Block Theme={Mode} />
          </Accordion_Item>
        ))}
      </div>
    </div>
  );
}

export default Dropdown_Appearance;