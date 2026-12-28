import React, { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Slider_Appearance } from "@Web/Component/UI/Slider/Types";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";

type Field_Kind = "number" | "color" | "text";
const Number_Fields: [keyof Slider_Appearance, string][] = [
  ["Track_Height", "Track height"], ["Thumb_Size", "Thumb size"], ["Track_Radius", "Track radius"],
  ["Thumb_Border_Width", "Thumb border width"], ["Focus_Width", "Focus width"],
  ["Animation_Duration", "Animation duration (ms)"], ["Value_Font_Size", "Value font size"],
  ["Label_Font_Size", "Label font size"], ["Mark_Size", "Mark size"], ["Disabled_Opacity", "Disabled opacity"],
];
const Color_Fields: [keyof Slider_Appearance, string][] = [
  ["Track_Active", "Active track"], ["Track_Inactive", "Inactive track"], ["Thumb_Color", "Thumb"],
  ["Thumb_Border", "Thumb border"], ["Focus_Color", "Focus color"], ["Value_Color", "Value color"],
  ["Mark_Color", "Mark color"], ["Label_Color", "Label color"],
];

/*
 * Let op: Slider_Customization is één configuratie zonder Light/Dark-splitsing.
 * Beide thema-accordions bewerken daarom dezelfde waarden. Voor echt
 * aparte Light/Dark-instellingen moet de context per thema opslaan.
 */
function Settings({ Title }: { Title: string }) {
  const UI = Use_UI();
  const Config = UI.Slider_Customization;
  const update = <K extends keyof Slider_Appearance>(Key: K, Value: Slider_Appearance[K]) => UI.Update_Slider_Property(Key, Value);
  return (
    <div className="flex flex-col gap-3" aria-label={`${Title} settings`}>
      {Number_Fields.map(([Key, Label]) => (
        <label key={String(Key)} className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium">{Label}</span>
          <input type="number" value={Config[Key] as number} onChange={(E) => update(Key, Number(E.target.value) as never)} className="w-28 rounded border border-border bg-transparent p-1 text-right text-xs" />
        </label>
      ))}
      {Color_Fields.map(([Key, Label]) => (
        <label key={String(Key)} className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium">{Label}</span>
          <input type="color" value={Config[Key] as string} onChange={(E) => update(Key, E.target.value as never)} className="h-6 w-7 cursor-pointer border-0 bg-transparent" />
        </label>
      ))}
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">Thumb shadow</span>
        <input value={Config.Thumb_Shadow} onChange={(E) => update("Thumb_Shadow", E.target.value)} className="w-48 rounded border border-border bg-transparent p-1 text-xs" />
      </label>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">Show value</span>
        <input type="checkbox" checked={Config.Show_Value} onChange={(E) => update("Show_Value", E.target.checked)} />
      </label>
    </div>
  );
}

function Preview({ Title }: { Title: string }) {
  const UI = Use_UI();
  const [Value, Set_Value] = useState(40);
  const Config = UI.Slider_Customization;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-4" aria-label={`${Title} preview`}>
      <input
        type="range"
        min={0}
        max={100}
        value={Value}
        onChange={(E) => Set_Value(Number(E.target.value))}
        style={{ accentColor: Config.Track_Active, height: Config.Track_Height }}
        className="w-full"
      />
      {Config.Show_Value && <span className="text-xs" style={{ color: Config.Value_Color, fontSize: Config.Value_Font_Size }}>{Value}</span>}
    </div>
  );
}

export const Slider_Appearance_Settings: React.FC = () => {
  const UI = Use_UI();
  const [Open, Set_Open] = useState<Record<string, boolean>>({ Design: true, Light: true, Dark: true });
  const [Light_Preview_Open, Set_Light_Preview_Open] = useState(true);
  const [Dark_Preview_Open, Set_Dark_Preview_Open] = useState(true);
  const Toggle = (Key: string) => Set_Open((P) => ({ ...P, [Key]: !P[Key] }));

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item Title="Design" IsOpen={!!Open.Design} On_Toggle={() => Toggle("Design")}>
          <div className="space-y-3">
            <Segmented_Control
              Options={[{ Value: "System", Label: "System" }, { Value: "Default", Label: "Default" }]}
              Value={String(UI.Slider_Selection.Design)}
              On_Change={(V) => UI.Set_Slider_Selection({ Design: V as never })}
              Variant="Secondary"
            />
          </div>
        </Accordion_Item>
        <Accordion_Item Title="Light Theme" IsOpen={!!Open.Light} On_Toggle={() => Toggle("Light")}>
          <Settings Title="Light Theme" />
        </Accordion_Item>
        <Accordion_Item Title="Dark Theme" IsOpen={!!Open.Dark} On_Toggle={() => Toggle("Dark")}>
          <Settings Title="Dark Theme" />
        </Accordion_Item>
        <Custom_Button Variant="Secondary" Label="Reset Slider" On_Click={UI.Reset_Slider_To_Defaults} />
      </div>
      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        <Accordion_Item Title="Light Theme" Theme="Light" IsOpen={Light_Preview_Open} On_Toggle={() => Set_Light_Preview_Open((P) => !P)}>
          <Preview Title="Light Theme" />
        </Accordion_Item>
        <Accordion_Item Title="Dark Theme" Theme="Dark" IsOpen={Dark_Preview_Open} On_Toggle={() => Set_Dark_Preview_Open((P) => !P)}>
          <Preview Title="Dark Theme" />
        </Accordion_Item>
      </div>
    </div>
  );
};

export default Slider_Appearance_Settings;
