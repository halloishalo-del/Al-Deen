import { useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import { Toast as Toast_Component } from "@Web/Component/UI/Toast/Index";
import type { Toast_Variant } from "@Web/Component/UI/Toast/Types";
import { Button as Custom_Button } from "@Web/Component/UI/Button/Index";
import { Container } from "@Web/Component/UI/Container/Index";
import { Accordion_Item } from "@Web/Component/UI/Accordion/Index";
import { Segmented_Control } from "@Web/Component/UI/Segmented_Control/Index";

const Variants: { Value: Toast_Variant; Label: string }[] = [
  { Value: "default", Label: "Default" },
  { Value: "destructive", Label: "Destructive" },
];

function Toast_Appearance_Content() {
  const UI = Use_UI();
  const [Title, Set_Title] = useState("Changes saved");
  const [Description, Set_Description] = useState(
    "Your preferences have been updated successfully."
  );
  const [Variant, Set_Variant] = useState<Toast_Variant>("default");
  const [Open, Set_Open] = useState<Record<string, boolean>>({
    Content: true,
    Variants: true,
    Preview: true,
  });

  const Toggle_Section = (Key: string) =>
    Set_Open((Previous) => ({ ...Previous, [Key]: !Previous[Key] }));

  const Show_Toast = (Next_Variant: Toast_Variant = Variant) => {
    const Clean_Description = Description.trim();
    Toast_Component.show({
      title: Title.trim() || "Example notification",
      ...(Clean_Description ? { description: Clean_Description } : {}),
      variant: Next_Variant,
    });
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 bg-transparent md:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-3 md:col-span-7">
        <Accordion_Item
          Title="Notification Content"
          IsOpen={!!Open.Content}
          On_Toggle={() => Toggle_Section("Content")}
        >
          <div className="space-y-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Title
              <input
                value={Title}
                onChange={(Event) => Set_Title(Event.target.value)}
                placeholder="Notification title"
                maxLength={100}
                className="w-full rounded border border-border bg-transparent p-2 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Description
              <textarea
                value={Description}
                onChange={(Event) => Set_Description(Event.target.value)}
                placeholder="Optional notification description"
                rows={3}
                maxLength={300}
                className="w-full resize-y rounded border border-border bg-transparent p-2 text-xs"
              />
            </label>
            <div className="space-y-2">
              <span className="text-sm font-medium">Variant</span>
              <Segmented_Control
                Options={Variants}
                Value={Variant}
                On_Change={(Value) => Set_Variant(Value as Toast_Variant)}
                Variant="Secondary"
              />
            </div>
            <Custom_Button
              Label="Show Selected Toast"
              Variant="Primary"
              Size="sm"
              On_Click={() => Show_Toast()}
            />
          </div>
        </Accordion_Item>

        <Accordion_Item
          Title="Available Variants"
          IsOpen={!!Open.Variants}
          On_Toggle={() => Toggle_Section("Variants")}
        >
          <div className="space-y-3">
            <div className="rounded-lg border border-border p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">Default</span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                  default
                </span>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Standard notification styling for neutral or successful feedback.
              </p>
              <Custom_Button
                Label="Preview Default"
                Variant="Secondary"
                Size="sm"
                On_Click={() => Show_Toast("default")}
              />
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">Destructive</span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                  destructive
                </span>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                Emphasized styling for errors or actions that need the user's attention.
              </p>
              <Custom_Button
                Label="Preview Destructive"
                Variant="Secondary"
                Size="sm"
                On_Click={() => Show_Toast("destructive")}
              />
            </div>
          </div>
        </Accordion_Item>
      </div>

      <div className="sticky top-4 flex h-fit flex-col gap-4 md:col-span-5">
        <Accordion_Item
          Title="Toast Preview"
          IsOpen={!!Open.Preview}
          On_Toggle={() => Toggle_Section("Preview")}
        >
          <Container
            aria-label="Toast preview controls"
            Class_Name_String="flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-lg border border-border p-6"
            Style_Properties={{ margin: 0 }}
          >
            <div className="text-center">
              <p className="text-sm font-semibold">Try a notification</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Toasts are displayed by the shared renderer near the application edge.
              </p>
            </div>
            <Custom_Button
              Label="Show Current Variant"
              Variant="Primary"
              Size="sm"
              On_Click={() => Show_Toast()}
            />
            <div className="flex flex-wrap justify-center gap-2">
              <Custom_Button
                Label="Default"
                Variant="Secondary"
                Size="sm"
                On_Click={() => Show_Toast("default")}
              />
              <Custom_Button
                Label="Destructive"
                Variant="Secondary"
                Size="sm"
                On_Click={() => Show_Toast("destructive")}
              />
            </div>
          </Container>
          <p className="mt-3 text-xs text-muted-foreground">
            Active application theme: {UI.Resolved_Theme}. Close a notification with its close icon, or swipe it away on supported touch devices.
          </p>
        </Accordion_Item>

        <div className="rounded-lg border border-border p-3">
          <p className="text-xs font-semibold">Appearance source</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Toast layout and visual classes are currently defined in the component preset at Toast/Preset/Default. This screen previews the available variants and notification content.
          </p>
        </div>
      </div>
    </div>
  );
}

export function Toast_Appearance() {
  return <Toast_Appearance_Content />;
}

export default Toast_Appearance;
