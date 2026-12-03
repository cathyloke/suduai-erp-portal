import { ref } from "vue";
import { defineStore } from "pinia";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  variant: ToastVariant;
  title: string;
  message?: string;
}

let nextToastId = 1;

export const useToastStore = defineStore("toast", () => {
  const items = ref<ToastItem[]>([]);
  const timers = new Map<number, ReturnType<typeof setTimeout>>();

  const dismiss = (id: number): void => {
    const timer = timers.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.delete(id);
    }
    items.value = items.value.filter((item) => item.id !== id);
  };

  const push = (
    variant: ToastVariant,
    title: string,
    message?: string,
    durationMs = 4500,
  ): number => {
    const id = nextToastId++;
    items.value = [...items.value.slice(-3), { id, variant, title, message }];

    if (durationMs > 0) {
      const timer = setTimeout(() => dismiss(id), durationMs);
      timers.set(id, timer);
    }

    return id;
  };

  const success = (title: string, message?: string): number =>
    push("success", title, message);
  const error = (title: string, message?: string): number =>
    push("error", title, message, 6000);
  const info = (title: string, message?: string): number =>
    push("info", title, message);

  return {
    items,
    push,
    dismiss,
    success,
    error,
    info,
  };
});
