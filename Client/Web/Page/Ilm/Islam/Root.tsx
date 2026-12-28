import { useEffect, useState } from "react";
import type { MouseEvent } from "react";

import { Button } from "@Web/Component/UI/Button/Index";
import {
  Use_Transition_Navigate
} from "@Web/Component/UI/Page_Transition/Provider";

import { UI } from "@Web/Context/UI/Index";

import type { Lesson_Record } from "@/Library/Ilm-Types";
import { Get_Islam_Lessons_List } from "@/Library/Ilm-API";

function Normalize_Level(Level: string): string {
  return Level.trim().toLowerCase().replace(/[\s_]+/g, "-");
}

function Title_From_Level(Level: string): string {
  return Level
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (Letter) => Letter.toUpperCase());
}


function Display_Level(Level: string): string {
  const roman: Record<string, string> = { I: "١", II: "٢", III: "٣", IV: "٤", V: "٥", VI: "٦", VII: "٧" };
  const key = Level.trim().toUpperCase();
  if (roman[key]) return roman[key];
  const digits: Record<string, string> = { "0":"٠", "1":"١", "2":"٢", "3":"٣", "4":"٤", "5":"٥", "6":"٦", "7":"٧", "8":"٨", "9":"٩" };
  return Title_From_Level(Level).replace(/[0-9]/g, (digit) => digits[digit]);
}

export default function Islam_Root() {
  const Transition_Navigate = Use_Transition_Navigate();

  const [Levels, Set_Levels] = useState<string[]>([]);
  const [Loading, Set_Loading] = useState(true);
  const [Error, Set_Error] = useState<string | null>(null);

  useEffect(() => {
    let Is_Mounted = true;

    async function Load_Levels() {
      try {
        Set_Loading(true);
        Set_Error(null);

        console.log("[Islam/Root] Loading Islam lessons...");

        const Records: Lesson_Record[] =
          await Get_Islam_Lessons_List();

        console.log("[Islam/Root] API response:", Records);

        if (!Array.isArray(Records)) {
          throw new Error("The Islam API did not return a lessons array.");
        }

        const Unique_Levels = Array.from(
          new Set(
            Records
              .map((Record) => Record.level?.trim())
              .filter((Level): Level is string => Boolean(Level))
          )
        );

        console.log("[Islam/Root] Available levels:", Unique_Levels);

        if (Is_Mounted) {
          Set_Levels(Unique_Levels);
        }
      } catch (Error_Value) {
        console.error("[Islam/Root] Failed to load levels:", Error_Value);

        if (Is_Mounted) {
          Set_Error(
            Error_Value instanceof Error
              ? Error_Value.message
              : "Failed to load Islam lessons."
          );
        }
      } finally {
        if (Is_Mounted) {
          Set_Loading(false);
        }
      }
    }

    Load_Levels();

    return () => {
      Is_Mounted = false;
    };
  }, []);

  const Handle_Level_Click = (
    Level: string,
    Event?: MouseEvent<HTMLElement>
  ) => {
    const Path = `/Ilm/Islam/${encodeURIComponent(Level)}`;

    Transition_Navigate(
      Path,
      Event?.currentTarget ?? null,
      Title_From_Level(Level),
      {
        Color: "#ffffff",
        Text_Color: "#000000"
      }
    );
  };

  return (
    <UI>
      <div className="w-full max-w-8xl mx-auto px-4 py-6 relative z-[49]">

        {Loading && (
          <div className="text-center py-6">
            Loading Islam lessons...
          </div>
        )}

        {!Loading && Error && (
          <div className="text-center py-6 text-destructive">
            {Error}
          </div>
        )}

        {!Loading && !Error && Levels.length === 0 && (
          <div className="text-center py-6 opacity-60">
            No Islam lesson levels found.
          </div>
        )}

        {!Loading && !Error && Levels.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
            {Levels.map((Level) => (
              <Button
                key={Normalize_Level(Level)}
                Label={Display_Level(Level)}
                Height={64}
                Color="#ffffff"
                TextColor="#000000"
                On_Click={(Event) =>
                  Handle_Level_Click(Level, Event)
                }
              />
            ))}
          </div>
        )}

      </div>
    </UI>
  );
}
