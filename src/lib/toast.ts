import { create } from "zustand";

export type Tone = "success" | "error" | "info";
export type Toast = { id: number; tone: Tone; message: string; action?: { label: string; onClick: () => void } };

type State = {
  toasts: Toast[];
  push: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
};

let seq = 0;

export const useToasts = create<State>((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = ++seq;
    set({ toasts: [...get().toasts.slice(-3), { ...t, id }] });
    setTimeout(() => get().dismiss(id), t.tone === "error" ? 8000 : 4500);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

export const toast = {
  success: (message: string, action?: Toast["action"]) => useToasts.getState().push({ tone: "success", message, action }),
  error: (message: string) => useToasts.getState().push({ tone: "error", message }),
  info: (message: string) => useToasts.getState().push({ tone: "info", message }),
};

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}
