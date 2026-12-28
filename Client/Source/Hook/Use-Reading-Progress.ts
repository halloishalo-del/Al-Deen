
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/Integration/supabase/client";
import { Use_App } from "@Web/Context/App";
import type { Reading_Progress } from "@Web/Context/App";

export function Use_Reading_Progress() {
  const {
    User,
    Reading_Progress: Render_Progress,
    Set_Reading_Progress,
  } = Use_App();

  const User_ID = User?.id ?? null;

  const [Is_Loading_Reading_Progress, Set_Is_Loading_Reading_Progress] =
    useState(false);

  const Request_ID = useRef(0);
  const Previous_User_ID = useRef<string | null>(null);

  const Fetch_Progress = useCallback(async () => {
    if (!User_ID) {
      Set_Is_Loading_Reading_Progress(false);
      return true;
    }

    const Current_Request_ID = ++Request_ID.current;
    Set_Is_Loading_Reading_Progress(true);

    try {
      const { data, error } = await supabase
        .from("reading_progress")
        .select("Last_Surah_ID, Last_Ayah_ID, Last_Juz_ID, Last_Page_ID")
        .eq("User_ID", User_ID)
        .maybeSingle();

      if (error) throw error;

      if (Current_Request_ID === Request_ID.current) {
        Set_Reading_Progress(
          data
            ? {
                Last_Surah_ID: data.Last_Surah_ID,
                Last_Ayah_ID: data.Last_Ayah_ID,
                Last_Juz_ID: data.Last_Juz_ID,
                Last_Page_ID: data.Last_Page_ID,
              }
            : null
        );
      }

      return true;
    } catch (error) {
      console.error("error fetching reading progress:", error);
      return false;
    } finally {
      if (Current_Request_ID === Request_ID.current) {
        Set_Is_Loading_Reading_Progress(false);
      }
    }
  }, [User_ID, Set_Reading_Progress]);

  useEffect(() => {
    if (!User_ID) {
      if (Previous_User_ID.current !== null) {
        Set_Reading_Progress(null);
      }

      Previous_User_ID.current = null;
      Set_Is_Loading_Reading_Progress(false);
      return;
    }

    Previous_User_ID.current = User_ID;
    Set_Reading_Progress(null);
    void Fetch_Progress();

    return () => {
      Request_ID.current += 1;
    };
  }, [User_ID, Fetch_Progress, Set_Reading_Progress]);

  const Update_Progress = useCallback(
    async (
      Surah_ID: number,
      Ayah_ID: number,
      Juz_ID?: number,
      Page_ID?: number
    ) => {
      const New_Progress: Reading_Progress = {
        Last_Surah_ID: Surah_ID,
        Last_Ayah_ID: Ayah_ID,
        Last_Juz_ID: Juz_ID ?? null,
        Last_Page_ID: Page_ID ?? null,
      };

      if (!User_ID) {
        Set_Reading_Progress(New_Progress);
        return true;
      }

      try {
        const { data: existing, error: existingError } = await supabase
          .from("reading_progress")
          .select("id")
          .eq("User_ID", User_ID)
          .maybeSingle();

        if (existingError) throw existingError;

        if (existing) {
          const { error } = await supabase
            .from("reading_progress")
            .update(New_Progress)
            .eq("User_ID", User_ID);

          if (error) throw error;
        } else {
          const { error } = await supabase.from("reading_progress").insert({
            User_ID,
            ...New_Progress,
          });

          if (error) throw error;
        }

        Set_Reading_Progress(New_Progress);
        return true;
      } catch (error) {
        console.error("error updating reading progress:", error);
        return false;
      }
    },
    [User_ID, Set_Reading_Progress]
  );

  return {
    Render_Progress,
    Is_Loading_Reading_Progress,
    Is_Loading_Corpus_Data: Is_Loading_Reading_Progress,
    Update_Progress,
    Refetch: Fetch_Progress,
  };
}
