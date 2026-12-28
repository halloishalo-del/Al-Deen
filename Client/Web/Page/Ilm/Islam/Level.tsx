import { useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useParams } from "react-router-dom";

import { Lesson_Card } from "../Lesson-Card";

import type {
  Supported_Language,
  Lesson_Record
} from "@/Library/Ilm-Types";

import { Get_Islam_Lessons_List } from "@/Library/Ilm-API";

import {
  Get_Mastery,
  Is_Unlocked,
  Lesson_ID,
  Subscribe_Mastery
} from "@/Library/Lesson-Mastery";

import {
  Use_Transition_Navigate
} from "@Web/Component/UI/Page_Transition/Provider";

import { UI } from "@Web/Context/UI/Index";

function Normalize(value?: string): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}

function Title_From_Slug(slug: string): string {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) =>
      word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

export default function Islam_Level_Page() {
  const { Level_Id } = useParams<{ Level_Id: string }>();

  // Key under which Islam progress is stored.
  const activeLang = "Islam" as unknown as Supported_Language;

  const Transition_Navigate = Use_Transition_Navigate();

  const [records, setRecords] = useState<Lesson_Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to mastery updates.
  useEffect(() => {
    const unsubscribe = Subscribe_Mastery(() => {
      setRecords((current) => [...current]);
    });

    return unsubscribe;
  }, []);

  // Load lessons.
  useEffect(() => {
    let isMounted = true;

    async function Load_Lessons() {
      setLoading(true);
      setError(null);
      setRecords([]);

      try {
        const data = await Get_Islam_Lessons_List();

        if (!isMounted) return;

        setRecords(data);
      } catch (err) {
        if (!isMounted) return;

        console.error("[Level_Page] Loading error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch lessons."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    Load_Lessons();

    return () => {
      isMounted = false;
    };
  }, [activeLang, Level_Id]);

  // Filter lessons by level.
  const lessons = useMemo(() => {
    return records
      .filter(
        (record) =>
          Normalize(record.level) === Normalize(Level_Id)
      )
      .map((record) => ({
        slug: record.slug,
        title: Title_From_Slug(record.slug)
      }));
  }, [records, Level_Id]);

  // Navigate using the same transition as Language_Root.
  const Handle_Lesson_Open = (
    slug: string,
    Event?: MouseEvent<HTMLElement>
  ) => {
    if (!Level_Id) return;

    const targetUrl =
      `/Ilm/Islam/${encodeURIComponent(Level_Id)}` +
      `/${encodeURIComponent(slug)}`;

    Transition_Navigate(
      targetUrl,
      Event?.currentTarget ?? null,
      Title_From_Slug(slug),
      {
        Color: "#ffffff",
        Text_Color: "#000000"
      }
    );
  };

  return (
    <UI>
      <div className="w-full relative z-[60] max-w-8xl mx-auto px-4 py-6">

        {loading && (
          <div className="text-sm py-6 text-center opacity-60">
            Loading lessons...
          </div>
        )}

        {!loading && error && (
          <div className="text-sm py-6 text-center text-destructive">
            Error: {error}
          </div>
        )}

        {!loading && !error && lessons.length === 0 && (
          <div className="text-sm py-6 text-center opacity-60">
            No lessons found for level {Level_Id}.
          </div>
        )}

        {!loading && !error && lessons.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
            {lessons.map((lesson, index) => {
              const id = Lesson_ID(Level_Id!, lesson.slug);

              const previousId =
                index === 0
                  ? undefined
                  : Lesson_ID(
                      Level_Id!,
                      lessons[index - 1].slug
                    );

              const locked = !Is_Unlocked(
                activeLang,
                id,
                previousId
              );

              const mastery = Get_Mastery(activeLang, id);

              return (
                <Lesson_Card
                  key={lesson.slug}
                  title={lesson.title}
                  locked={locked}
                  stars={mastery.Stars}
                  onOpen={(Event) =>
                    Handle_Lesson_Open(lesson.slug, Event)
                  }
                />
              );
            })}
          </div>
        )}

      </div>
    </UI>
  );
}