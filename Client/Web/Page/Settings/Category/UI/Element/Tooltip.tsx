import { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import {
  Tooltip as Tooltip_Root,
  Tooltip_Trigger,
  Tooltip_Content,
  Default_Tooltip_Configuration,
} from "@Web/Component/UI/Tooltip/Index";
import type {
  Tooltip_Side,
  Tooltip_Align,
} from "@Web/Component/UI/Tooltip/Types";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import { Container } from "@Web/Component/UI/Container/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";

const Sides: { Value: Tooltip_Side; Label: string }[] = [
  { Value: "top", Label: "Top" },
  { Value: "right", Label: "Right" },
  { Value: "bottom", Label: "Bottom" },
  { Value: "left", Label: "Left" },
];

const Alignments: { Value: Tooltip_Align; Label: string }[] = [
  { Value: "start", Label: "Start" },
  { Value: "center", Label: "Center" },
  { Value: "end", Label: "End" },
];

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

type Tooltip_Preview_Configuration = {
  Content: string;
  Side: Tooltip_Side;
  Align: Tooltip_Align;
  Side_Offset: number;
  BG_Color: string;
  Text_Color: string;
  Border_Color: string;
  Border_Width: number;
  Border_Radius: number;
  Padding_X: number;
  Padding_Y: number;
  Font_Size: string;
  Font_Weight: number;
  Has_Shadow: boolean;
  Shadow: string;
  Backdrop_Filter: string;
};

function Create_Default_Preview_Configuration(Theme: "Light" | "Dark"): Tooltip_Preview_Configuration {
  const Config = Default_Tooltip_Configuration[Theme];
  return {
    Content: "This is a helpful tooltip",
    Side: "top",
    Align: "center",
    Side_Offset: 6,
    BG_Color: Config.BG_Color,
    Text_Color: Config.Text_Color,
    Border_Color: Config.Border_Color,
    Border_Width: Config.Border_Width,
    Border_Radius: Config.Border_Radius,
    Padding_X: Config.Padding_X,
    Padding_Y: Config.Padding_Y,
    Font_Size: String(Config.Font_Size),
    Font_Weight: Number(Config.Font_Weight),
    Has_Shadow: Config.Has_Shadow,
    Shadow: Config.Shadow,
    Backdrop_Filter: Config.Backdrop_Filter ?? "",
  };
}

function Color_Field({
  Label,
  Value,
  Fallback,
  On_Change,
}: {
  Label: string;
  Value: string;
  Fallback: string;
  On_Change: (Next: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm font-medium">{Label}</label>
      <div className="flex min-w-0 items-center gap-2">
        <input
          type="text"
          value={Value}
          onChange={(Event) => On_Change(Event.target.value)}
          className="w-36 min-w-0 rounded border border-border bg-transparent p-1.5 text-xs"
        />
        <input
          type="color"
          value={HEX_REGEX.test(Value) ? Value : Fallback}
          onChange={(Event) => On_Change(Event.target.value)}
          aria-label={`${Label} color picker`}
          className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
        />
      </div>
    </div>
  );
}

function Number_Field({
  Label,
  Value,
  On_Change,
  Min = 0,
  Max = 100,
}: {
  Label: string;
  Value: number;
  On_Change: (Next: number) => void;
  Min?: number;
  Max?: number;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-3 text-sm font-medium">
        <span>{Label}</span>
        <span className="tabular-nums text-muted-foreground">{Value}</span>
      </div>
      <input
        type="range"
        min={Min}
        max={Max}
        value={Value}
        onChange={(Event) => On_Change(Number(Event.target.value))}
        className="w-full accent-foreground"
      />
    </div>
  );
}

function Tooltip_Appearance_Content() {
  const UI = Use_UI();
  const [Config, Set_Config] = useState<Tooltip_Preview_Configuration>(() =>
    Create_Default_Preview_Configuration(UI.Resolved_Theme)
  );
  const [Open, Set_Open] = useState<Record<string, boolean>>({
    Content: true,
    Position: true,
    Appearance: true,
    Typography: false,
    Effects: false,
    Preview: true,
  });

  const Toggle_Section = (Key: string) =>
    Set_Open((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));

  const Update = <K extends keyof Tooltip_Preview_Configuration>(
    Key: K,
    Value: Tooltip_Preview_Configuration[K]
  ) => Set_Config((Previous) => ({ ...Previous, [Key]: Value }));

  const Reset = () =>
    Set_Config(Create_Default_Preview_Configuration(UI.Resolved_Theme));

  const Preview_Style = {
    padding: `${Config.Padding_Y}px ${Config.Padding_X}px`,
    fontSize: Config.Font_Size,
    fontWeight: Config.Font_Weight,
    borderWidth: `${Config.Border_Width}px`,
    boxShadow: Config.Has_Shadow ? Config.Shadow : "none",
    backdropFilter: Config.Backdrop_Filter || "none",
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item
          Title="Content"
          IsOpen={!!Open.Content}
          On_Toggle={() => Toggle_Section("Content")}
        >
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Tooltip Text
              <input
                value={Config.Content}
                onChange={(Event) => Update("Content", Event.target.value)}
                placeholder="Enter tooltip text"
                className="w-full rounded border border-border bg-transparent p-2 text-xs"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              The text is displayed when the preview button receives hover or keyboard focus.
            </p>
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Position"
          IsOpen={!!Open.Position}
          On_Toggle={() => Toggle_Section("Position")}
        >
          <div className="space-y-3">
            <div className="space-y-2">
              <span className="text-sm font-medium">Side</span>
              <Segmented_Control
                Options={Sides}
                Value={Config.Side}
                On_Change={(Value) => Update("Side", Value as Tooltip_Side)}
                Variant="Secondary"
              />
            </div>
            <div className="space-y-2">
              <span className="text-sm font-medium">Alignment</span>
              <Segmented_Control
                Options={Alignments}
                Value={Config.Align}
                On_Change={(Value) => Update("Align", Value as Tooltip_Align)}
                Variant="Secondary"
              />
            </div>
            <Number_Field
              Label="Side Offset"
              Value={Config.Side_Offset}
              Min={0}
              Max={32}
              On_Change={(Value) => Update("Side_Offset", Value)}
            />
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Appearance"
          IsOpen={!!Open.Appearance}
          On_Toggle={() => Toggle_Section("Appearance")}
        >
          <div className="space-y-3">
            <Color_Field
              Label="Background Color"
              Value={Config.BG_Color}
              Fallback="#ffffff"
              On_Change={(Value) => Update("BG_Color", Value)}
            />
            <Color_Field
              Label="Text Color"
              Value={Config.Text_Color}
              Fallback="#09090b"
              On_Change={(Value) => Update("Text_Color", Value)}
            />
            <Color_Field
              Label="Border Color"
              Value={Config.Border_Color}
              Fallback="#d4d4d8"
              On_Change={(Value) => Update("Border_Color", Value)}
            />
            <Number_Field
              Label="Border Width"
              Value={Config.Border_Width}
              Min={0}
              Max={6}
              On_Change={(Value) => Update("Border_Width", Value)}
            />
            <Number_Field
              Label="Border Radius"
              Value={Config.Border_Radius}
              Min={0}
              Max={60}
              On_Change={(Value) => Update("Border_Radius", Value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <Number_Field
                Label="Padding X"
                Value={Config.Padding_X}
                Min={0}
                Max={40}
                On_Change={(Value) => Update("Padding_X", Value)}
              />
              <Number_Field
                Label="Padding Y"
                Value={Config.Padding_Y}
                Min={0}
                Max={30}
                On_Change={(Value) => Update("Padding_Y", Value)}
              />
            </div>
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Typography"
          IsOpen={!!Open.Typography}
          On_Toggle={() => Toggle_Section("Typography")}
        >
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Font Size
              <input
                value={Config.Font_Size}
                onChange={(Event) => Update("Font_Size", Event.target.value)}
                placeholder="12px"
                className="w-full rounded border border-border bg-transparent p-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Font Weight
              <input
                type="number"
                min={100}
                max={900}
                step={100}
                value={Config.Font_Weight}
                onChange={(Event) => Update("Font_Weight", Number(Event.target.value))}
                className="w-full rounded border border-border bg-transparent p-1.5 text-xs"
              />
            </label>
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Effects"
          IsOpen={!!Open.Effects}
          On_Toggle={() => Toggle_Section("Effects")}
        >
          <div className="space-y-3">
            <label className="flex items-center justify-between text-sm">
              <span>Has Shadow</span>
              <input
                type="checkbox"
                checked={Config.Has_Shadow}
                onChange={(Event) => Update("Has_Shadow", Event.target.checked)}
              />
            </label>
            {Config.Has_Shadow && (
              <label className="flex flex-col gap-1 text-sm font-medium">
                Shadow Value
                <input
                  value={Config.Shadow}
                  onChange={(Event) => Update("Shadow", Event.target.value)}
                  className="w-full rounded border border-border bg-transparent p-1.5 text-xs"
                />
              </label>
            )}
            <label className="flex flex-col gap-1 text-sm font-medium">
              Backdrop Filter
              <input
                value={Config.Backdrop_Filter}
                onChange={(Event) => Update("Backdrop_Filter", Event.target.value)}
                placeholder="blur(8px)"
                className="w-full rounded border border-border bg-transparent p-1.5 text-xs"
              />
            </label>
          </div>
        </Accordion_Item>

        <div className="flex flex-wrap gap-2">
          <Custom_Button
            Label="Reset Preview"
            Variant="Secondary"
            Size="sm"
            On_Click={Reset}
          />
        </div>
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        <Accordion_Item
          Title="Live Preview"
          IsOpen={!!Open.Preview}
          On_Toggle={() => Toggle_Section("Preview")}
        >
          <Container
            aria-label="Tooltip Preview"
            Class_Name_String="flex min-h-56 w-full items-center justify-center rounded-lg border border-border p-6"
            Style_Properties={{ margin: 0 }}
          >
            <Tooltip_Root>
              <Tooltip_Trigger className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring">
                Hover or focus me
              </Tooltip_Trigger>
              <Tooltip_Content
                Theme={UI.Resolved_Theme}
                side={Config.Side}
                align={Config.Align}
                Side_Offset={Config.Side_Offset}
                BG_Color={Config.BG_Color}
                Text_Color={Config.Text_Color}
                Border_Color={Config.Border_Color}
                Border_Radius={Config.Border_Radius}
                Style_Properties={Preview_Style}
              >
                {Config.Content || "Tooltip preview"}
              </Tooltip_Content>
            </Tooltip_Root>
          </Container>
          <p className="mt-3 text-xs text-muted-foreground">
            Preview theme: {UI.Resolved_Theme}. Hover the button or focus it with the keyboard to open the tooltip.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            These controls update this preview only. App-wide Tooltip settings are not yet connected to persistent UI storage.
          </p>
        </Accordion_Item>
      </div>
    </div>
  );
}

export function Tooltip_Appearance() {
  return <Tooltip_Appearance_Content />;
}

export default Tooltip_Appearance;
