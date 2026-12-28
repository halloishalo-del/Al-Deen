import { Star } from "lucide-react";
import { Container } from "@Web/Component/UI/Container/Index";
import { Class_Names } from "@/Library/Utility";
import { Action_Bar } from "./Shared";

interface Lesson_Complete_Screen_Properties {
  title: string;
  Stars: number;
  Attempt_Stars?: number;
  Practice_Total: number;
  Practice_Ok: number;
  Accuracy: number;
  perfect: boolean;
  Next_In_Days: number | null;
  Final_Check_Pending?: boolean;
  Mastered_Permanently?: boolean;
  Is_Paused?: boolean;
  On_Done: () => void;
}

export function Lesson_Complete_Screen({
  title,
  Stars,
  Attempt_Stars,
  Practice_Total,
  Practice_Ok,
  Accuracy,
  perfect,
  Next_In_Days,
  Final_Check_Pending = false,
  Mastered_Permanently = false,
  Is_Paused = false,
  On_Done,
}: Lesson_Complete_Screen_Properties) {
  const starCount = Math.max(0, Math.min(7, Stars));

  return (
    <div className="space-y-4 pb-24">
      <Container Class_Name_String="p-6 sm:p-8 text-center space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold">Lesson complete</h2>
        <p className="text-sm opacity-70 capitalize">{title}</p>

        <div className="flex flex-wrap items-center justify-center gap-1 py-2">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <Star
              key={n}
              className={Class_Names(
                "h-6 w-6 sm:h-7 sm:w-7",
                starCount >= n
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/30",
              )}
            />
          ))}
        </div>

        {Attempt_Stars !== undefined && (
          <p className="text-sm font-semibold">This attempt: {Attempt_Stars} / 7 stars</p>
        )}

        {Practice_Total > 0 && (
          <p className="text-sm opacity-70">
            Practice: {Practice_Ok} / {Practice_Total} ({Math.round(Accuracy * 100)}%)
            {perfect ? " — perfect!" : ""}
          </p>
        )}

        {Mastered_Permanently ? (
          <p className="text-sm font-semibold text-amber-500">Mastered ★</p>
        ) : Is_Paused ? (
          <p className="text-xs opacity-60">Spaced repetition is paused</p>
        ) : Final_Check_Pending && Next_In_Days !== null ? (
          <p className="text-xs opacity-60">
            Final check in {Next_In_Days} day{Next_In_Days === 1 ? "" : "s"}
          </p>
        ) : (
          Next_In_Days !== null && (
            <p className="text-xs opacity-60">
              Next review in {Next_In_Days} day{Next_In_Days === 1 ? "" : "s"}
            </p>
          )
        )}
      </Container>

      <Action_Bar primary={{ label: "Continue", onClick: On_Done }} />
    </div>
  );
}