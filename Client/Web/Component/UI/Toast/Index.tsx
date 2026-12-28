import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { X } from "lucide-react";

import { Class_Names } from "@/Library/Utility";
import { Default_Toast_Configuration } from "./Preset/Default";
import type { Toast_Props, Toast_Action_Element } from "./Types";

type Toast_Entry = Toast_Props & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: Toast_Action_Element;
};

type Toast_Options = Omit<Toast_Entry, "id" | "open" | "onOpenChange">;
type Toast_State = { Toasts: Toast_Entry[] };

const Toast_Limit = 1;
const Toast_Remove_Delay = 1000000;

let Toast_Count = 0;
let Toast_State_Current: Toast_State = { Toasts: [] };

const Toast_Listeners = new Set<(state: Toast_State) => void>();
const Toast_Remove_Timeouts = new Map<string, ReturnType<typeof setTimeout>>();

function Generate_Toast_ID(): string {
  Toast_Count = (Toast_Count + 1) % Number.MAX_SAFE_INTEGER;
  return Toast_Count.toString();
}

function Notify_Toast_Listeners(): void {
  Toast_Listeners.forEach((Listener) => Listener(Toast_State_Current));
}

function Dispatch_Toast(Action: "dismiss" | "remove", Toast_ID?: string): void {
  if (Action === "dismiss") {
    const IDs = Toast_ID ? [Toast_ID] : Toast_State_Current.Toasts.map((Item) => Item.id);

    IDs.forEach((ID) => {
      if (Toast_Remove_Timeouts.has(ID)) return;

      const Timeout = setTimeout(() => {
        Toast_Remove_Timeouts.delete(ID);
        Dispatch_Toast("remove", ID);
      }, Toast_Remove_Delay);

      Toast_Remove_Timeouts.set(ID, Timeout);
    });

    Toast_State_Current = {
      Toasts: Toast_State_Current.Toasts.map((Item) =>
        !Toast_ID || Item.id === Toast_ID ? { ...Item, open: false } : Item,
      ),
    };
  } else {
    Toast_State_Current = {
      Toasts: Toast_ID
        ? Toast_State_Current.Toasts.filter((Item) => Item.id !== Toast_ID)
        : [],
    };
  }

  Notify_Toast_Listeners();
}

function Add_Toast(Options: Toast_Options) {
  const id = Generate_Toast_ID();
  const Dismiss = () => Dispatch_Toast("dismiss", id);

  const Entry: Toast_Entry = {
    ...Options,
    id,
    open: true,
    onOpenChange: (Open) => {
      if (!Open) Dismiss();
    },
  };

  Toast_State_Current = {
    Toasts: [Entry, ...Toast_State_Current.Toasts].slice(0, Toast_Limit),
  };
  Notify_Toast_Listeners();

  return {
    id,
    dismiss: Dismiss,
    update: (Updated: Partial<Toast_Options>) => {
      Toast_State_Current = {
        Toasts: Toast_State_Current.Toasts.map((Item) =>
          Item.id === id ? { ...Item, ...Updated } : Item,
        ),
      };
      Notify_Toast_Listeners();
    },
  };
}

const Toast_Provider = ToastPrimitives.Provider;

const Toast_Viewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Viewport, className)}
    {...props}
  />
));
Toast_Viewport.displayName = ToastPrimitives.Viewport.displayName;

const Toast_Item = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  Toast_Props
>(({ className, variant = "default", ...props }, ref) => (
  <ToastPrimitives.Root
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Root[variant], className)}
    {...props}
  />
));
Toast_Item.displayName = ToastPrimitives.Root.displayName;

const Toast_Action = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Action, className)}
    {...props}
  />
));
Toast_Action.displayName = ToastPrimitives.Action.displayName;

const Toast_Close = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Close, className)}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
));
Toast_Close.displayName = ToastPrimitives.Close.displayName;

const Toast_Title = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Title, className)}
    {...props}
  />
));
Toast_Title.displayName = ToastPrimitives.Title.displayName;

const Toast_Description = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={Class_Names(Default_Toast_Configuration.Description, className)}
    {...props}
  />
));
Toast_Description.displayName = ToastPrimitives.Description.displayName;

/**
 * Render <Toast /> once near the application root.
 * Trigger a notification with Toast.show({ title, description }).
 * The renderer uses a class component; no hooks are required.
 */
class Toast_Renderer extends React.Component<{}, Toast_State> {
  state: Toast_State = Toast_State_Current;

  private Listener = (Next_State: Toast_State) => {
    this.setState(Next_State);
  };

  componentDidMount(): void {
    Toast_Listeners.add(this.Listener);
    this.setState(Toast_State_Current);
  }

  componentWillUnmount(): void {
    Toast_Listeners.delete(this.Listener);
  }

  render(): React.ReactNode {
    return (
      <Toast_Provider>
        {this.state.Toasts.map(({ id, title, description, action, ...props }) => (
          <Toast_Item key={id} {...props}>
            <div className="grid gap-1">
              {title && <Toast_Title>{title}</Toast_Title>}
              {description && <Toast_Description>{description}</Toast_Description>}
            </div>
            {action}
            <Toast_Close />
          </Toast_Item>
        ))}
        <Toast_Viewport />
      </Toast_Provider>
    );
  }
}

type Toast_Component = typeof Toast_Renderer & {
  show: (Options: Toast_Options) => ReturnType<typeof Add_Toast>;
  dismiss: (Toast_ID?: string) => void;
  Action: typeof Toast_Action;
  Title: typeof Toast_Title;
  Description: typeof Toast_Description;
};

export const Toast = Object.assign(Toast_Renderer, {
  show: Add_Toast,
  dismiss: (Toast_ID?: string) => Dispatch_Toast("dismiss", Toast_ID),
  Action: Toast_Action,
  Title: Toast_Title,
  Description: Toast_Description,
}) as Toast_Component;

export type { Toast_Props, Toast_Action_Element, Toast_Options };
