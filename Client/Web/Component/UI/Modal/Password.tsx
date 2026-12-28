
import { useState } from "react";
import { KeyRound, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/Integration/supabase/client";
import { Toast } from "@Web/Component/UI/Toast/Index";
import { Button } from "@Web/Component/UI/Button";
import { Input } from "@Web/Component/UI/Input";
import {
  Dialog_Header,
  Dialog_Title,
  Dialog_Description,
} from "@Web/Component/UI/Dialog";

interface Password_Step_Properties {
  On_Complete: () => void;
}

function Password_Input({
  value,
  On_Change,
  placeholder,
}: {
  value: string;
  On_Change: (v: string) => void;
  placeholder: string;
}) {
  const [show, Set_Show] = useState(false);

  return (
    <div className="relative">
      <Input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        On_Change={(e) => On_Change(e.target.value)}
        className="bg-muted/30 border-2 border-black dark:border-white rounded-[40px] pr-10"
      />
      <button
        type="button"
        onClick={() => Set_Show((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function Password_Step({ On_Complete }: Password_Step_Properties) {
  const [New_Password, Set_New_Password] = useState("");
  const [Confirm_Password, Set_Confirm_Password] = useState("");
  const [Is_Submitting, Set_Is_Submitting] = useState(false);

  const Handle_Update = async () => {
    if (New_Password.length < 8) {
      Toast.show({
        title: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }

    if (New_Password !== Confirm_Password) {
      Toast.show({
        title: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    Set_Is_Submitting(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: New_Password,
      });

      if (error) throw error;

      Toast.show({ title: "Password updated successfully" });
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
          <KeyRound className="h-4 w-4 text-muted-foreground" />
          <Dialog_Title className="text-base">Set new password</Dialog_Title>
        </div>
        <Dialog_Description className="text-xs">
          Choose a strong password with at least 8 characters.
        </Dialog_Description>
      </Dialog_Header>

      <div className="space-y-3">
        <Password_Input
          value={New_Password}
          On_Change={Set_New_Password}
          placeholder="New password"
        />
        <Password_Input
          value={Confirm_Password}
          On_Change={Set_Confirm_Password}
          placeholder="Confirm new password"
        />
        <Button
          onClick={Handle_Update}
          disabled={Is_Submitting || !New_Password || !Confirm_Password}
          className="w-full"
        >
          {Is_Submitting ? "Updating…" : "Update Password"}
        </Button>
      </div>
    </>
  );
}
