import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { useParams } from "react-router-dom";

import { Use_Transition_Navigate } from "@Web/Component/UI/Page_Transition/Provider";
import { UI } from "@Web/Context/UI/Index";
import {
  Action_Bar,
  Exercise,
  Lesson_Complete_Screen,
} from "@Web/Component/Lesson/Types/Index";
import {
  Parse_Alphabet_Lesson,
  type Alphabet_Content_Block,
} from "@Web/Component/Parser/Language/Alphabet";
import { Record_Result, Lesson_ID } from "@/Library/Lesson-Mastery";
import type { Supported_Language, Lesson_Record } from "@/Library/Ilm-Types";
import { Get_Lessons_List, Get_Islam_Lessons_List } from "@/Library/Ilm-API";

const Practice_Kinds = new Set([
  "multipleChoice",
  "matchPairs",
  "typeAnswer",
  "orderSentence",
]);

function Normalize(value?: string): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}

function Clean_Step_Item(item: any, seen = new WeakSet<object>()): any {
  if (item === null || typeof item !== "object") {
    return item;
  }

  if (
    (typeof HTMLElement !== "undefined" && item instanceof HTMLElement) ||
    (typeof Node !== "undefined" && item instanceof Node)
  ) {
    return undefined;
  }

  if (seen.has(item)) {
    return undefined;
  }

  seen.add(item);

  if (Array.isArray(item)) {
    return item
      .map((value) => Clean_Step_Item(value, seen))
      .filter((value) => value !== undefined);
  }

  const cleanObj: Record<string, any> = {};

  for (const key of Object.keys(item)) {
    if (key.startsWith("__react") || key.startsWith("$$typeof")) {
      continue;
    }

    const value = Clean_Step_Item(item[key], seen);
    if (value !== undefined) {
      cleanObj[key] = value;
    }
  }

  return cleanObj;
}

function Flatten_Steps(content: Alphabet_Content_Block[]): any[] {
  return content.flatMap((block) => {
    if (block.kind === "vocab") {
      return block.entries.map((entry) =>
        Clean_Step_Item({ kind: "vocab", ...entry })
      );
    }

    if (block.kind === "practice") {
      return block.activities.flatMap((activity) =>
        activity.items.map((item: any) =>
          Clean_Step_Item({ kind: activity.kind, ...item })
        )
      );
    }

    return [Clean_Step_Item(block)];
  });
}

export default function Lesson_Page() {
  const { Lang_Name, Level_Id, Lesson_Slug } = useParams<{
    Lang_Name: string;
    Level_Id: string;
    Lesson_Slug: string;
  }>();

  const Is_Islam = !Lang_Name;
  const lang = (Lang_Name || "Islam") as Supported_Language;

  const Level_Path = Is_Islam
    ? `/Ilm/Islam/${encodeURIComponent(Level_Id ?? "")}`
    : `/Ilm/Language/${encodeURIComponent(lang)}/Lesson/${encodeURIComponent(Level_Id ?? "")}`;

  const Transition_Navigate = Use_Transition_Navigate();

  const [Records, Set_Records] = useState<Lesson_Record[]>([]);
  const [Loading, Set_Loading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    Set_Loading(true);
    setError(null);
    Set_Records([]);

    async function Load_Lesson() {
      try {
        const data = Is_Islam
          ? await Get_Islam_Lessons_List()
          : await Get_Lessons_List(lang);

        if (!isMounted) return;
        Set_Records(data);
      } catch (err) {
        console.error("[Ilm/Lesson] Failed to load lesson:", err);
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Failed to fetch lesson.");
      } finally {
        if (isMounted) {
          Set_Loading(false);
        }
      }
    }

    Load_Lesson();

    return () => {
      isMounted = false;
    };
  }, [lang, Is_Islam]);

  const record = Records.find(
    (r) =>
      Normalize(r.level) === Normalize(Level_Id) &&
      Normalize(r.slug) === Normalize(Lesson_Slug)
  );

  let content: any = record?.content;

  if (!content && record?.content_json) {
    try {
      content = JSON.parse(record.content_json);
    } catch (err) {
      console.error("[Ilm/Lesson] Invalid lesson JSON:", err);
      content = [];
    }
  }

  let steps: any[] = Array.isArray(content)
    ? content
    : content?.steps ?? [];

  if (record && (Is_Islam || record.slug === "The-Alphabet")) {
    try {
      steps = Flatten_Steps(
        Parse_Alphabet_Lesson(steps as Alphabet_Content_Block[]).content
      );
    } catch (err) {
      console.error("[Ilm/Lesson] Failed to parse lesson:", err);
      steps = [];
    }
  } else {
    steps = steps
      .map((step) => Clean_Step_Item(step))
      .filter((step) => step !== undefined);
  }

  const Handle_Done = (Event?: MouseEvent<HTMLElement>) => {
    Transition_Navigate(
      Level_Path,
      Event?.currentTarget ?? null,
      Level_Id ?? "",
      {
        Color: "#ffffff",
        Text_Color: "#000000",
      }
    );
  };

  return (
    <UI>
      <div className="w-full relative z-[60]">
      {Loading && (
        <div className="text-sm py-6 text-center opacity-60">
          Loading lesson...
        </div>
      )}

      {!Loading && error && (
        <div className="text-sm py-6 text-center text-destructive">
          Error: {error}
        </div>
      )}

      {!Loading && !error && (!record || !steps.length) && (
        <div className="text-sm py-6 text-center opacity-60">
          Lesson is empty.
        </div>
      )}

      {!Loading && !error && record && steps.length > 0 && (
        <Lesson_Runner
          key={Lesson_ID(record.level, record.slug)}
          lang={lang}
          id={Lesson_ID(record.level, record.slug)}
          title={record.slug.replace(/[-_]/g, " ")}
          steps={steps}
          On_Done={Handle_Done}
        />
      )}
      </div>
    </UI>
  );
}

function Lesson_Runner({
  lang,
  id,
  title,
  steps,
  On_Done,
}: {
  lang: Supported_Language;
  id: string;
  title: string;
  steps: any[];
  On_Done: () => void;
}) {
  const [Index, Set_Index] = useState(0);
  const [Practice_Total, setPracticeTotal] = useState(0);
  const [Practice_Ok, setPracticeOk] = useState(0);
  const [result, setResult] = useState<null | ReturnType<typeof Record_Result>>(null);
  const recordedRef = useRef(false);

  const done = Index >= steps.length;

  useEffect(() => {
    Set_Index(0);
    setPracticeTotal(0);
    setPracticeOk(0);
    setResult(null);
    recordedRef.current = false;
  }, [id]);


  useEffect(() => {
    if (!done || result || recordedRef.current) return;
    recordedRef.current = true;

    const Accuracy = Practice_Total ? Practice_Ok / Practice_Total : 0;
    const perfect = Practice_Total > 0 && Practice_Ok === Practice_Total;

    setResult(
      Record_Result(lang, id, {
        perfect,
        Accuracy,
      })
    );
  }, [done, result, Practice_Ok, Practice_Total, lang, id]);

  if (done) {
    const Accuracy = Practice_Total ? Practice_Ok / Practice_Total : 0;
    const perfect = Practice_Total > 0 && Practice_Ok === Practice_Total;

    const Next_In_Days = result?.nextReviewAt
      ? Math.max(1, Math.round((result.nextReviewAt - Date.now()) / 86_400_000))
      : null;

    return (
      <div className="max-w-md lg:max-w-xl mx-auto w-full relative z-[90]">
        <Lesson_Complete_Screen
          title={title}
          Stars={result?.Stars ?? 0}
          Attempt_Stars={result?.Attempt_Stars ?? 0}
          Final_Check_Pending={result?.finalCheckPending}
          Mastered_Permanently={result?.masteredPermanently}
          Is_Paused={result?.paused}
          Practice_Total={Practice_Total}
          Practice_Ok={Practice_Ok}
          Accuracy={Accuracy}
          perfect={perfect}
          Next_In_Days={Next_In_Days}
          On_Done={On_Done}
        />
      </div>
    );
  }

  return (
    <div className="max-w-md lg:max-w-xl mx-auto w-full pt-2 space-y-4 relative z-[99]">
      <Exercise
        key={Index}
        step={steps[Index]}
        onResult={(ok) => {
          const kind = steps[Index]?.kind;

          if (Practice_Kinds.has(kind)) {
            setPracticeTotal((t) => t + 1);

            if (ok) {
              setPracticeOk((c) => c + 1);
            }
          }

          Set_Index((i) => i + 1);
        }}
      />
    </div>
  );
}

export interface Unit {
  id: string;
  title: string;
}

export function Build_All_Units(_lang: Supported_Language): Unit[] {
  return [];
}

export function Find_Unit(_unitId: string): Unit | undefined {
  return undefined;
}