import type { MouseEvent } from "react";
import { Lock, Star } from "lucide-react";

import { Button } from "@Web/Component/UI/Button/Index";
import { Toast } from "@Web/Component/UI/Toast/Index";
import { Class_Names } from "@/Library/Utility";

function StarRow({ stars }: { stars: number }) {
  const count = Math.max(0, Math.min(7, stars || 0));

  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <Star
          key={n}
          className={Class_Names(
            "h-3.5 w-3.5",
            n <= count
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/40"
          )}
        />
      ))}
    </span>
  );
}

interface Lesson_Card_Props {
  title: string;
  locked: boolean;
  stars: number;
  onOpen: (event?: MouseEvent<HTMLElement>) => void;
}

export function Lesson_Card({
  title,
  locked,
  stars,
  onOpen
}: Lesson_Card_Props) {
  const Handle_Click = (Event?: MouseEvent<HTMLElement>) => {
    if (locked) {
      Toast.show({
        title: "Locked — complete the previous lesson first."
      });
      return;
    }

    onOpen(Event);
  };

  return (
    <Button
      Label={
        <span className="flex items-center justify-between gap-2 w-full text-left">
          <span className="flex-1 font-semibold text-sm sm:text-base">
            {title}
          </span>

          {locked ? (
            <Lock className="h-4 w-4 shrink-0" />
          ) : (
            <StarRow stars={stars} />
          )}
        </span>
      }
      Height={64}
      Color="#ffffff"
      TextColor="#000000"
      On_Click={Handle_Click}
    />
  );
}