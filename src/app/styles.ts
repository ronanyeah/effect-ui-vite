import { tv } from "tailwind-variants";

export const layout = tv({
  slots: {
    page: "min-h-screen bg-neutral-200 p-10 font-mono text-[17px] text-black",
    container: "mx-auto flex w-full max-w-[540px] flex-col gap-8",
    header: "flex flex-col gap-2",
    title: "text-[25px] font-bold",
    subtitle: "text-sm text-neutral-600",
    box: "flex flex-col gap-5 border-2 border-black p-5",
    form: "flex gap-3",
    notice: "border border-black bg-white p-2.5",
    spreadRow: "flex flex-wrap items-center justify-between gap-3",
    row: "flex flex-wrap items-center gap-2",
    list: "flex flex-col divide-y divide-neutral-400",
    empty: "text-sm text-neutral-600",
  },
});

export const input = tv({
  base: "w-full border border-neutral-400 bg-white p-2.5 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-black",
});

export const button = tv({
  base: "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-40",
  variants: {
    variant: {
      outline: "border border-black hover:opacity-50",
      solid: "border border-black bg-black text-white",
      link: "shrink-0 text-neutral-500 underline decoration-dotted hover:text-black",
    },
    size: {
      md: "px-3 py-2.5",
      sm: "px-3 py-1.5 text-sm",
      xs: "px-2.5 py-1 text-sm",
      inline: "text-xs",
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

export const todoRow = tv({
  slots: {
    item: "flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0",
    label: "flex min-w-0 flex-1 cursor-pointer items-center gap-3",
    checkbox:
      "flex size-5 shrink-0 cursor-pointer items-center justify-center border border-black bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
    tick: "text-xs font-bold",
    text: "truncate",
  },
  variants: {
    completed: {
      true: {
        text: "text-neutral-500 line-through",
      },
    },
  },
});

export const ui = layout();
