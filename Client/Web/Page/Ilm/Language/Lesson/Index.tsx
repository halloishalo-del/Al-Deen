
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Lock } from "lucide-react";

import { Button } from "@Web/Component/UI/Button/Index";
import { Toast } from "@Web/Component/UI/Toast/Index";
import { Class_Names } from "@/Library/Utility";
import { UI } from "@Web/Context/UI/Index";

import {
  Supported_Language,
  Lesson_Record,
} from "@/Library/Ilm-Types";

import { Get_Lessons_List } from "@/Library/Ilm-API";
import {
  Is_Unlocked,
  Lesson_ID,
} from "@/Library/Lesson-Mastery";

function To_Arabic_Indic(input: string): string {
  const roman: Record<string, string> = { I: "١", II: "٢", III: "٣", IV: "٤", V: "٥", VI: "٦", VII: "٧" };
  const key = input.trim().toUpperCase();
  if (roman[key]) return roman[key];
  const digits: Record<string, string> = { "0":"٠", "1":"١", "2":"٢", "3":"٣", "4":"٤", "5":"٥", "6":"٦", "7":"٧", "8":"٨", "9":"٩" };
  return input.replace(/[0-9]/g, (digit) => digits[digit]);
}

function Roman_To_Int(input: string): number {
  const value = input.trim().toUpperCase();
  const arabicDigits: Record<string, string> = { "٠":"0", "١":"1", "٢":"2", "٣":"3", "٤":"4", "٥":"5", "٦":"6", "٧":"7", "٨":"8", "٩":"9" };
  const normalized = value.replace(/[٠-٩]/g, (digit) => arabicDigits[digit]);
  if (/^\\d+$/.test(normalized)) return Number(normalized);
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  if (!/^[IVXLCDM]+$/.test(normalized)) return Number.MAX_SAFE_INTEGER;
  let total = 0;
  for (let i = 0; i < normalized.length; i++) {
    const current = map[normalized[i]];
    const next = map[normalized[i + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total;
}

// Normalize API responses to Lesson_Record[]
function Normalize_Lessons(data: unknown): Lesson_Record[] {
  if (Array.isArray(data)) {
    return data as Lesson_Record[];
  }

  if (data && typeof data === "object") {
    const response = data as Record<string, unknown>;

    const possibleArrays = [
      response.records,
      response.data,
      response.results,
      response.items,
      response.lessons,
    ];

    for (const value of possibleArrays) {
      if (Array.isArray(value)) {
        return value as Lesson_Record[];
      }

      if (value && typeof value === "object") {
        const nested = Normalize_Lessons(value);

        if (nested.length > 0) {
          return nested;
        }
      }
    }
  }

  return [];
}

interface LockableCardProps {
  title: string;
  subtitle?: string;
  locked: boolean;
  navigateTo: string;
}

function LockableCard({
  title,
  subtitle,
  locked,
  navigateTo,
}: LockableCardProps) {
  const On_Locked_Click = () => {
    Toast.show({
      title: "Locked — complete the previous level first.",
    });
  };

  const labelContent = (
    <div className="flex items-center justify-between gap-2 w-full text-left">
      <span className="flex-1">
        <span className="block font-semibold text-sm sm:text-base">
          {title}
        </span>

        {subtitle && (
          <span className="block text-xs opacity-70">
            {subtitle}
          </span>
        )}
      </span>

      {locked && <Lock className="h-4 w-4" />}
    </div>
  );

  return (
    <Button
      Label={labelContent}
      Navigate_To={locked ? undefined : navigateTo}
      On_Click={locked ? On_Locked_Click : undefined}
      Height={64}
      className={Class_Names(
        "w-full transition-transform sm:hover:scale-[1.02]",
        locked && "opacity-60"
      )}
    />
  );
}

export default function Levels_Page() {
  const { Lang_Name } = useParams<{ Lang_Name: string }>();

  const activeLang = (Lang_Name || "English") as Supported_Language;

  const [records, setRecords] = useState<Lesson_Record[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setError(null);

    Get_Lessons_List(activeLang)
      .then((data) => {
        if (!isMounted) return;

        const normalizedRecords = Normalize_Lessons(data);

        setRecords(normalizedRecords);
      })
      .catch((err) => {
        if (isMounted) {
          setRecords([]);
          setError(
            err instanceof Error
              ? err.message
              : "Failed to fetch lesson data."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeLang]);

  const corpusLessons = useMemo(() => {
    const map: Record<string, Record<string, any>> = {};

    for (const record of records) {
      if (!record?.level || !record?.slug) continue;

      if (!map[record.level]) {
        map[record.level] = {};
      }

      let content = record.content;

      if (!content && record.content_json) {
        try {
          content = JSON.parse(record.content_json);
        } catch {
          content = [];
        }
      }

      map[record.level][record.slug] = content || [];
    }

    return map;
  }, [records]);

  const levels = useMemo(() => {
    return Object.keys(corpusLessons).sort(
      (a, b) => Roman_To_Int(a) - Roman_To_Int(b)
    );
  }, [corpusLessons]);

  return (
    <UI>
      {loading ? (
        <div className="text-sm py-6 text-center opacity-60">
          Loading levels...
        </div>
      ) : error ? (
        <div className="text-sm py-6 text-center text-destructive">
          Error: {error}
        </div>
      ) : !levels.length ? (
        <div className="text-sm py-6 text-center opacity-60">
          No levels available.
        </div>
      ) : (
        <div className="w-full relative z-[60] max-w-8xl mx-auto">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
            {levels.map((lv, i) => {
              const id = Lesson_ID(lv);

              const prevLessons =
                i === 0
                  ? []
                  : Object.keys(
                      corpusLessons[levels[i - 1]] || {}
                    );

              const prevLessonId = prevLessons[0]
                ? Lesson_ID(levels[i - 1], prevLessons[0])
                : undefined;

              const locked =
                i > 0 &&
                !Is_Unlocked(activeLang, id, prevLessonId);

              const hasLessons =
                Object.keys(corpusLessons[lv] || {}).length > 0;

              const targetUrl =
                `/Ilm/Language/${activeLang}/Lesson/${lv}`;

              return (
                <LockableCard
                  key={lv}
                  title={To_Arabic_Indic(lv)}
                  subtitle={hasLessons ? undefined : "Coming soon"}
                  locked={locked}
                  navigateTo={targetUrl}
                />
              );
            })}
          </div>
        </div>
      )}
    </UI>
  );
}
