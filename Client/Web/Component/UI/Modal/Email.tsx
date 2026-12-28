
import { useState } from "react";
import { Mail } from "lucide-react";
import { supabase } from "@/Integration/supabase/client";
import { Toast } from "@Web/Component/UI/Toast/Index";
import { Button } from "@Web/Component/UI/Button";
import { Input } from "@Web/Component/UI/Input";
import {
  Dialog_Header,
  Dialog_Title,
  Dialog_Description,
} from "@Web/Component/UI/Dialog";

interface Email_Step_Properties {
  On_Complete: () => void;
}

export function Email_Step({ On_Complete }: Email_Step_Properties) {
  const [New_Email, Set_New_Email] = useState("");
  const [Confirm_Email, Set_Confirm_Email] = useState("");
  const [Is_Submitting, Set_Is_Submitting] = useState(false);

  const Handle_Update = async () => {
    if (!New_Email.includes("@")) {
      Toast.show({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }

    if (New_Email !== Confirm_Email) {
      Toast.show({ title: "Emails do not match", variant: "destructive" });
      return;
    }

    Set_Is_Submitting(true);

    try {
      const { error } = await supabase.auth.updateUser({ email: New_Email });
      if (error) throw error;

      Toast.show({ title: "Confirmation email sent — check your inbox" });
      On_Complete();
    } catch (err: any) {
      Toast.show({
        title: err.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      Set_Is_Submitting(false);
    }
  };

  return (
    <>
      <Dialog_Header className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <Dialog_Title className="text-base">Set new email</Dialog_Title>
        </div>

        <Dialog_Description className="text-xs">
          A confirmation link will be sent to your new email address.
        </Dialog_Description>
      </Dialog_Header>

      <div className="space-y-3">
        <Input
          type="email"
          placeholder="New email address"
          value={New_Email}
          On_Change={(e) => Set_New_Email(e.target.value)}
          className="bg-muted/30 border-2 border-black dark:border-white rounded-[40px]"
        />

        <Input
          type="email"
          placeholder="Confirm new email"
          value={Confirm_Email}
          On_Change={(e) => Set_Confirm_Email(e.target.value)}
          className="bg-muted/30 border-2 border-black dark:border-white rounded-[40px]"
        />

        <Button
          onClick={Handle_Update}
          disabled={Is_Submitting || !New_Email || !Confirm_Email}
          className="w-full"
        >
          {Is_Submitting ? "Updating…" : "Update Email"}
        </Button>
      </div>
    </>
  );
}
