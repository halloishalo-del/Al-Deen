import React, { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import type { Toggle_Switch_Appearance } from "@Web/Component/UI/Toggle_Switch/Types";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";

const Number_Fields: [keyof Toggle_Switch_Appearance, string][] = [
  ["Width", "Width"], ["Height", "Height"], ["Padding", "Padding"], ["Thumb_Size", "Thumb size"],
  ["Animation_Duration", "Animation duration (ms)"], ["Active_Scale_X", "Active scale X"],
  ["Active_Scale_Y", "Active scale Y"], ["Disabled_Opacity", "Disabled opacity"],
];
const Color_Fields: [keyof Toggle_Switch_Appearance, string][] = [
  ["Track_On", "Track on"], ["Track_Off", "Track off"], ["Thumb_On", "Thumb on"], ["Thumb_Off", "Thumb off"],
  ["Focus_Color", "Focus color"], ["Border_On", "Border on"], ["Border_Off", "Border off"],
];

/*
 * Let op: Toggle_Switch_Customization is één configuratie zonder Light/Dark-splitsing.
 * Beide thema-accordions bewerken daarom dezelfde waarden. Voor echt
 * aparte Light/Dark-instellingen moet de context per thema opslaan.
 */
function Settings({ Title }: { Title: string }) {
  const UI = Use_UI();
  const Config = UI.Toggle_Switch_Customization;
  const update = <K extends keyof Toggle_Switch_Appearance>(Key: K, Value: Toggle_Switch_Appearance[K]) => UI.Update_Toggle_Switch_Property(Key, Value);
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
        <span className="font-medium">Shadow</span>
        <input value={Config.Shadow ?? "none"} onChange={(E) => update("Shadow", E.target.value)} className="w-48 rounded border border-border bg-transparent p-1 text-xs" />
      </label>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">Easing</span>
        <input value={Config.Easing} onChange={(E) => update("Easing", E.target.value)} className="w-48 rounded border border-border bg-transparent p-1 text-xs" />
      </label>
    </div>
  );
}

function Preview({ Title }: { Title: string }) {
  const UI = Use_UI();
  const [On, Set_On] = useState(false);
  const Config = UI.Toggle_Switch_Customization;
  return (
    <div className="flex items-center justify-center rounded-lg border border-border p-4" aria-label={`${Title} preview`}>
      <button
        type="button"
        role="switch"
        aria-checked={On}
        onClick={() => Set_On((P) => !P)}
        style={{
          width: Config.Width,
          height: Config.Height,
          padding: Config.Padding,
          borderRadius: Config.Height,
          background: On ? Config.Track_On : Config.Track_Off,
          border: `1px solid ${On ? Config.Border_On : Config.Border_Off}`,
          boxShadow: Config.Shadow ?? "none",
          transition: `all ${Config.Animation_Duration}ms ${Config.Easing}`,
        }}
        className="relative"
      >
        <span
          style={{
            display: "block",
            width: Config.Thumb_Size,
            height: Config.Thumb_Size,
            borderRadius: "50%",
            background: On ? Config.Thumb_On : Config.Thumb_Off,
            transform: `translateX(${On ? Config.Width - Config.Thumb_Size - Config.Padding * 2 : 0}px)`,
            transition: `transform ${Config.Animation_Duration}ms ${Config.Easing}`,
          }}
        />
      </button>
    </div>
  );
}

export const Toggle_Switch_Appearance_Settings: React.FC = () => {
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
              Value={String(UI.Toggle_Switch_Selection.Design)}
              On_Change={(V) => UI.Set_Toggle_Switch_Selection({ Design: V as never })}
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
        <Custom_Button Variant="Secondary" Label="Reset Toggle Switch" On_Click={UI.Reset_Toggle_Switch_To_Defaults} />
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

export default Toggle_Switch_Appearance_Settings;
