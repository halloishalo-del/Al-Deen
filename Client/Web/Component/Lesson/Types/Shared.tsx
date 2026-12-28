// Shared Types + helpers used across every exercise type.
import { Button } from "@Web/Component/UI/Button/Index";
import { Class_Names } from "@/Library/Utility";

export interface Exercise_Properties {
  step: any;
  onResult: (Correct: boolean) => void;
}

export function shuffle<T>(arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ── Shared bottom action bar ──────────────────────────────────────────────
// Fixed to the bottom of the viewport (not just the nearest scroll
// container). Centered across the viewport; single button takes full width,
// two buttons share space equally with a gap between them.
export interface Action_Bar_Properties {
  primary: { label: string; onClick: () => void; disabled?: boolean };
  secondary?: { label: string; onClick: () => void; disabled?: boolean };
}

export function Action_Bar({ primary, secondary }: Action_Bar_Properties) {
  const showSecondary = !!secondary && !secondary.disabled;
  const showPrimary = !primary.disabled;
  const hasTwoButtons = showSecondary && showPrimary;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pb-4">
      <div className="flex flex-col-reverse sm:flex-row items-stretch justify-center gap-3 px-4 pb-2 w-full max-w-md lg:max-w-xl mx-auto">
        {showSecondary && (
          <Button
            On_Click={secondary!.onClick}
            Label={secondary!.label}
            Class_Name_String={Class_Names(
              "w-full",
              hasTwoButtons && "sm:flex-1 sm:w-auto",
            )}
          />
        )}
        {showPrimary && (
          <Button
            On_Click={primary.onClick}
            Label={primary.label}
            Class_Name_String={Class_Names(
              "w-full",
              hasTwoButtons && "sm:flex-1 sm:w-auto",
            )}
          />
        )}
      </div>
    </div>
  );
}