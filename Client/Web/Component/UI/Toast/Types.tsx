import type * as React from "react";
import type * as ToastPrimitives from "@radix-ui/react-toast";

export type Toast_Variant = "default" | "destructive";

export type Toast_Props = React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & {
  variant?: Toast_Variant;
};

export type Toast_Action_Element = React.ReactElement;

export interface Toast_Configuration {
  Viewport: string;
  Root: Record<Toast_Variant, string>;
  Action: string;
  Close: string;
  Title: string;
  Description: string;
}
