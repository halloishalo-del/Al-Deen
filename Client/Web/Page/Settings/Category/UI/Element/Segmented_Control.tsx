import { useCallback, useState } from "react";

import { Use_UI } from "@Web/Context/UI/Index";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type { Segmented_Control_Configuration_Map } from "@Web/Component/UI/Segmented_Control/Types";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import type {
  UI_Custom_Design_ID,
  UI_Design_Selection,
} from "@Web/Context/UI/Types";

type Segmented_State = keyof Segmented_Control_Configuration_Map[Theme_Mode];
type Segmented_Key = string;

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const States: { Value: Segmented_State; Label: string }[] = [
  { Value: "Default", Label: "Default" },
  { Value: "Hover", Label: "Hover" },
  { Value: "Active", Label: "Active" },
];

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
          onChange={(Event) => On_Change(Event.target.value)}
          className="w-36 min-w-0 rounded border border-border bg-transparent p-1 text-xs"
        />
        <input
          type="color"
          value={Picker_Value}
          onChange={(Event) => On_Change(Event.target.value)}
          aria-label={`${Label} color picker`}
          className="h-6 w-7 cursor-pointer border-0 bg-transparent"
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
        onChange={(Event) => On_Change(Number(Event.target.value))}
        className="w-28 rounded border border-border bg-transparent p-1 text-right text-xs"
      />
    </label>
  );
}

/* ---------- Instellingen per thema ---------- */

type Theme_Settings_Props = {
  Mode: Theme_Mode;
  Config: Segmented_Control_Configuration_Map[Theme_Mode];
  Editing_State: Segmented_State;
  On_Editing_State: (State: Segmented_State) => void;
  On_Update: (State: Segmented_State, Key: string, Value: unknown) => void;
  Open_Sections: Record<Segmented_Key, boolean>;
  On_Toggle: (Key: Segmented_Key) => void;
};

function Theme_Settings({
  Mode,
  Config,
  Editing_State,
  On_Editing_State,
  On_Update,
  Open_Sections,
  On_Toggle,
}: Theme_Settings_Props) {
  const Section = (Key: string) => `${Mode}_${Key}`;
  const State_Config = Config[Editing_State] as Record<string, any>;
  const Gooey = State_Config.Gooey as Record<string, unknown>;

  const Set = (Key: string, Value: unknown) => On_Update(Editing_State, Key, Value);

  return (
    <div className="flex flex-col gap-3">
      <Segmented_Control
        Options={States}
        Value={Editing_State}
        On_Change={(Value) => On_Editing_State(Value as Segmented_State)}
        Variant="Secondary"
      />

      <Accordion_Item
        Title="Appearance"
        IsOpen={!!Open_Sections[Section("Appearance")]}
        On_Toggle={() => On_Toggle(Section("Appearance"))}
      >
        <div className="space-y-3">
          <Color_Field Label="Background" Value={State_Config.BG_Color} Fallback="#ffffff" On_Change={(V) => Set("BG_Color", V)} />
          <Color_Field Label="Text" Value={State_Config.Text_Color} Fallback="#09090b" On_Change={(V) => Set("Text_Color", V)} />
          <Color_Field Label="Muted Text" Value={State_Config.Muted_Text_Color} Fallback="#71717a" On_Change={(V) => Set("Muted_Text_Color", V)} />
          <Number_Field Label="Border Radius" Value={State_Config.Border_Radius} Min={0} Max={100} On_Change={(V) => Set("Border_Radius", V)} />
          <Number_Field Label="Height" Value={State_Config.Height} Min={24} Max={120} On_Change={(V) => Set("Height", V)} />
          <Number_Field Label="Item Padding X" Value={State_Config.Item_Padding_X} Min={0} Max={80} On_Change={(V) => Set("Item_Padding_X", V)} />
          <Number_Field Label="Item Gap" Value={State_Config.Item_Gap} Min={0} Max={80} On_Change={(V) => Set("Item_Gap", V)} />
          <Number_Field Label="Gap Size" Value={State_Config.Gap_Size} Min={0} Max={100} On_Change={(V) => Set("Gap_Size", V)} />
          <Number_Field Label="Font Size" Value={State_Config.Font_Size} Min={8} Max={48} On_Change={(V) => Set("Font_Size", V)} />
          <Number_Field Label="Font Weight" Value={State_Config.Font_Weight} Min={100} Max={900} Step={100} On_Change={(V) => Set("Font_Weight", V)} />
          <Number_Field Label="Active Font Weight" Value={State_Config.Active_Font_Weight} Min={100} Max={900} Step={100} On_Change={(V) => Set("Active_Font_Weight", V)} />
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">Shadow</span>
            <input value={State_Config.Shadow} onChange={(E) => Set("Shadow", E.target.value)} className="w-48 rounded border border-border bg-transparent p-1 text-xs" />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">Transition</span>
            <input value={State_Config.Transition} onChange={(E) => Set("Transition", E.target.value)} className="w-48 rounded border border-border bg-transparent p-1 text-xs" />
          </label>
        </div>
      </Accordion_Item>

      <Accordion_Item
        Title={`Gooey — ${Editing_State}`}
        IsOpen={!!Open_Sections[Section("Gooey")]}
        On_Toggle={() => On_Toggle(Section("Gooey"))}
      >
        <div className="space-y-3">
          {Object.entries(Gooey).map(([Key, Value]) => {
            if (typeof Value === "boolean") {
              return (
                <label key={Key} className="flex items-center justify-between gap-3 text-sm">
                  <span>{Key.replaceAll("_", " ")}</span>
                  <input
                    type="checkbox"
                    checked={Value}
                    onChange={(E) => Set("Gooey", { ...Gooey, [Key]: E.target.checked })}
                    className="h-4 w-4 accent-foreground"
                  />
                </label>
              );
            }
            if (typeof Value === "number") {
              return (
                <Number_Field
                  key={Key}
                  Label={Key.replaceAll("_", " ")}
                  Value={Value}
                  Min={0}
                  Step={0.01}
                  On_Change={(Next) => Set("Gooey", { ...Gooey, [Key]: Next })}
                />
              );
            }
            return null;
          })}
        </div>
      </Accordion_Item>
    </div>
  );
}

/* ---------- Hoofdcomponent ---------- */

function Segmented_Control_Appearance_Content() {
  const UI = Use_UI();
  const {
    Storage,
    Segmented_Control_Selection,
    Set_Segmented_Control_Selection,
    Create_Segmented_Control_Custom_Design,
    Rename_Segmented_Control_Custom_Design,
    Delete_Segmented_Control_Custom_Design,
    Update_Segmented_Control_Design_Property,
    Reset_Segmented_Control_To_Defaults,
  } = UI;

  const [Open_Sections, Set_Open_Sections] = useState<Record<string, boolean>>({
    Design: true,
    Light_Settings: true,
    Dark_Settings: true,
    Light_Appearance: true,
    Dark_Appearance: true,
    Light_Gooey: false,
    Dark_Gooey: false,
  });
  const [Light_Preview_Open, Set_Light_Preview_Open] = useState(true);
  const [Dark_Preview_Open, Set_Dark_Preview_Open] = useState(true);
  const [Editing_State_Light, Set_Editing_State_Light] = useState<Segmented_State>("Default");
  const [Editing_State_Dark, Set_Editing_State_Dark] = useState<Segmented_State>("Default");
  const [Preview_Value, Set_Preview_Value] = useState("one");
  const [New_Design_Name, Set_New_Design_Name] = useState("");
  const [Rename_Design_Name, Set_Rename_Design_Name] = useState("");

  const Design = Segmented_Control_Selection.Design as UI_Design_Selection;
  const Is_System_Design = Design === "System";
  const Design_ID: "Default" | UI_Custom_Design_ID = Is_System_Design ? "Default" : (Design as "Default" | UI_Custom_Design_ID);
  const Design_Config =
    Design === "System" || Design === "Default"
      ? Storage.Element.Segmented_Control.Default
      : Storage.Element.Segmented_Control.Custom[Design] ?? Storage.Element.Segmented_Control.Default;

  const Design_Options = [
    { Value: "System", Label: "System" },
    { Value: "Default", Label: "Default" },
    ...Object.entries(Storage.Catalog.Designs)
      .filter(([ID]) => Boolean(Storage.Element.Segmented_Control.Custom[ID]))
      .map(([ID, Entry]) => ({ Value: ID, Label: Entry.Name })),
  ];

  const Update_Light = useCallback(
    (State: Segmented_State, Key: string, Value: unknown) => {
      if (Is_System_Design) return;
      Update_Segmented_Control_Design_Property(Design_ID, "Light", State, Key as never, Value as never);
    },
    [Is_System_Design, Design_ID, Update_Segmented_Control_Design_Property]
  );

  const Update_Dark = useCallback(
    (State: Segmented_State, Key: string, Value: unknown) => {
      if (Is_System_Design) return;
      Update_Segmented_Control_Design_Property(Design_ID, "Dark", State, Key as never, Value as never);
    },
    [Is_System_Design, Design_ID, Update_Segmented_Control_Design_Property]
  );

  const Toggle_Section = useCallback((Key: string) => {
    Set_Open_Sections((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));
  }, []);

  const Handle_Create_Design = () => {
    const Name = New_Design_Name.trim();
    if (!Name) return;
    Create_Segmented_Control_Custom_Design(Name);
    Set_New_Design_Name("");
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item Title="Design" IsOpen={!!Open_Sections.Design} On_Toggle={() => Toggle_Section("Design")}>
          <div className="space-y-3">
            <Segmented_Control
              Options={Design_Options}
              Value={String(Design)}
              On_Change={(Value) => Set_Segmented_Control_Selection({ Design: Value as UI_Design_Selection })}
              Variant="Secondary"
            />
            <div className="flex gap-2">
              <input
                value={New_Design_Name}
                onChange={(Event) => Set_New_Design_Name(Event.target.value)}
                placeholder="New design name"
                className="min-w-0 flex-1 rounded border border-border bg-transparent p-1.5 text-xs"
              />
              <Custom_Button Variant="Secondary" Label="Create" On_Click={Handle_Create_Design} Disabled={!New_Design_Name.trim()} />
            </div>
            {Design !== "System" && Design !== "Default" && (
              <div className="space-y-2 border-t border-border pt-2">
                <input
                  value={Rename_Design_Name}
                  onChange={(Event) => Set_Rename_Design_Name(Event.target.value)}
                  placeholder="Rename current design"
                  className="w-full rounded border border-border bg-transparent p-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <Custom_Button
                    Variant="Secondary"
                    Label="Rename"
                    On_Click={() => {
                      Rename_Segmented_Control_Custom_Design(Design as UI_Custom_Design_ID, Rename_Design_Name);
                      Set_Rename_Design_Name("");
                    }}
                    Disabled={!Rename_Design_Name.trim()}
                  />
                  <Custom_Button
                    Variant="Secondary"
                    Label="Delete Design"
                    On_Click={() => Delete_Segmented_Control_Custom_Design(Design as UI_Custom_Design_ID)}
                  />
                </div>
              </div>
            )}
          </div>
        </Accordion_Item>

        <Accordion_Item Title="Light Theme" IsOpen={!!Open_Sections.Light_Settings} On_Toggle={() => Toggle_Section("Light_Settings")}>
          <Theme_Settings
            Mode="Light"
            Config={Design_Config.Light}
            Editing_State={Editing_State_Light}
            On_Editing_State={Set_Editing_State_Light}
            On_Update={Update_Light}
            Open_Sections={Open_Sections}
            On_Toggle={Toggle_Section}
          />
        </Accordion_Item>

        <Accordion_Item Title="Dark Theme" IsOpen={!!Open_Sections.Dark_Settings} On_Toggle={() => Toggle_Section("Dark_Settings")}>
          <Theme_Settings
            Mode="Dark"
            Config={Design_Config.Dark}
            Editing_State={Editing_State_Dark}
            On_Editing_State={Set_Editing_State_Dark}
            On_Update={Update_Dark}
            Open_Sections={Open_Sections}
            On_Toggle={Toggle_Section}
          />
        </Accordion_Item>

        {Design === "Default" && (
          <Custom_Button Variant="Secondary" Label="Reset Default Design" On_Click={Reset_Segmented_Control_To_Defaults} />
        )}
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        <Accordion_Item
          Title="Light Theme"
          Theme="Light"
          IsOpen={Light_Preview_Open}
          On_Toggle={() => Set_Light_Preview_Open((Prev) => !Prev)}
        >
          <div className="space-y-4 rounded-lg border border-border p-4">
            <Segmented_Control Options={[{ Value: "one", Label: "One" }, { Value: "two", Label: "Two" }, { Value: "three", Label: "Three" }]} Value={Preview_Value} On_Change={Set_Preview_Value} Variant="Primary" />
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Dark Theme"
          Theme="Dark"
          IsOpen={Dark_Preview_Open}
          On_Toggle={() => Set_Dark_Preview_Open((Prev) => !Prev)}
        >
          <div className="space-y-4 rounded-lg border border-border p-4">
            <Segmented_Control Options={[{ Value: "one", Label: "One" }, { Value: "two", Label: "Two" }, { Value: "three", Label: "Three" }]} Value={Preview_Value} On_Change={Set_Preview_Value} Variant="Primary" />
          </div>
        </Accordion_Item>

        {Is_System_Design && (
          <p className="text-xs text-muted-foreground">
            System Design uses the browser-native appearance. Custom visual settings are available under Default and Custom Designs.
          </p>
        )}
      </div>
    </div>
  );
}

export function Segmented_Control_Appearance() {
  return <Segmented_Control_Appearance_Content />;
}

export default Segmented_Control_Appearance;