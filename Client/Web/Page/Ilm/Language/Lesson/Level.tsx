import { useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useParams } from "react-router-dom";

import { Button } from "@Web/Component/UI/Button/Index";
import { Lock, Star } from "lucide-react";
import { Class_Names } from "@/Library/Utility";
import { UI } from "@Web/Context/UI/Index";

import type {
  Supported_Language,
  Lesson_Record
} from "@/Library/Ilm-Types";

import { Get_Lessons_List } from "@/Library/Ilm-API";

import {
  Get_Mastery,
  Is_Unlocked,
  Lesson_ID,
  Subscribe_Mastery
} from "@/Library/Lesson-Mastery";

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

export default function Level_Page() {
  const { Lang_Name, Level_Id } = useParams<{
    Lang_Name: string;
    Level_Id: string;
  }>();

  const activeLang =
    (Lang_Name || "English") as Supported_Language;

  const [records, setRecords] = useState<Lesson_Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = Subscribe_Mastery(() => {
      setRecords((current) => [...current]);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function Load_Lessons() {
      setLoading(true);
      setError(null);
      setRecords([]);

      try {
        const data = await Get_Lessons_List(activeLang);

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

  const Handle_Lesson_Open = (
    slug: string,
    Event?: MouseEvent<HTMLElement>
  ) => {
    if (!Level_Id) return;

    const targetUrl =
      `/Ilm/Language/${encodeURIComponent(activeLang)}` +
      `/Lesson/${encodeURIComponent(Level_Id)}` +
      `/${encodeURIComponent(slug)}`;

    // Navigation is handled by the Button component.
    // The target URL is supplied through Navigate_To.
  };

  if (loading) {
    return (
      <UI>
        <div className="w-full relative z-[49]">
          <div className="text-sm text-center opacity-60">
            Loading lessons...
          </div>
        </div>
      </UI>
    );
  }

  if (error) {
    return (
      <UI>
        <div className="w-full relative z-[49]">
          <div className="text-sm text-center text-destructive">
            Error: {error}
          </div>
        </div>
      </UI>
    );
  }

  if (!lessons.length) {
    return (
      <UI>
        <div className="w-full relative z-[49]">
          <div className="text-sm text-center opacity-60">
            No lessons found for level {Level_Id}.
          </div>
        </div>
      </UI>
    );
  }

  return (
    <UI>
      <div className="w-full relative z-[49]">
        <div className="grid grid-cols-2 gap-3">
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
              <Button
                key={lesson.slug}
                Label={
                  <span className="flex w-full items-center justify-between gap-2 text-left">
                    <span className="flex-1">{lesson.title}</span>
                    {locked ? <Lock className="h-4 w-4 shrink-0" /> : (
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: 7 }, (_, index) => (
                          <Star key={index} className={Class_Names("h-3 w-3", index < mastery.Stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
                        ))}
                      </span>
                    )}
                  </span>
                }
                Height={64}
                Navigate_To={
                  locked
                    ? undefined
                    : `/Ilm/Language/${encodeURIComponent(activeLang)}` +
                      `/Lesson/${encodeURIComponent(Level_Id!)}` +
                      `/${encodeURIComponent(lesson.slug)}`
                }
                Disabled={locked}
              />
            );
          })}
        </div>
      </div>
    </UI>
  );
}