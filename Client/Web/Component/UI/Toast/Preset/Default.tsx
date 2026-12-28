import type { Toast_Configuration } from "../Types";

export const Default_Toast_Configuration: Toast_Configuration = {
  Viewport:
    "fixed Top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:Top-auto sm:flex-col md:max-w-[420px]",
  Root: {
    default:
      "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-[40px] border-2 p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-Toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-Toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=Open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=Open]:slide-in-from-Top-full data-[state=Open]:sm:slide-in-from-bottom-full bg-white dark:bg-black border-black dark:border-white text-foreground",
    destructive:
      "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-[40px] border-2 p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-Toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-Toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=Open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=Open]:slide-in-from-Top-full data-[state=Open]:sm:slide-in-from-bottom-full destructive border-destructive bg-destructive text-destructive-foreground",
  },
  Action:
    "inline-flex h-8 shrink-0 items-center justify-center rounded-[40px] border-2 border-black dark:border-white bg-transparent px-3 text-sm font-medium transition-all Duration-200 ring-offset-background hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground",
  Close:
    "absolute right-2 Top-2 rounded-full p-1.5 text-foreground/50 opacity-0 transition-all Duration-200 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50",
  Title:
    "text-sm font-semibold [.high-contrast_&]:group-hover:text-white [.high-contrast_&]:dark:group-hover:text-black",
  Description:
    "text-sm opacity-90 [.high-contrast_&]:group-hover:text-white/70 [.high-contrast_&]:dark:group-hover:text-black/70",
};
