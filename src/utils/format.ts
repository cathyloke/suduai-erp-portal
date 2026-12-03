const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const formatQuantity = (quantity: number): string => {
  return new Intl.NumberFormat("en-US").format(quantity);
};

export const formatDueDate = (isoDate: string): string => {
  if (!ISO_DATE_RE.test(isoDate)) return isoDate;
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export const getDueDateUrgency = (
  isoDate: string,
  status: string,
): { label: string; tone: "overdue" | "soon" | "normal" | "done" } => {
  if (status === "Completed") {
    return { label: "Delivered", tone: "done" };
  }
  if (!ISO_DATE_RE.test(isoDate)) {
    return { label: "", tone: "normal" };
  }

  const [year, month, day] = isoDate.split("-").map(Number);
  const dueUtc = Date.UTC(year, month - 1, day);
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const diffDays = Math.round((dueUtc - todayUtc) / (24 * 60 * 60 * 1000));

  if (diffDays < 0) {
    return { label: `${Math.abs(diffDays)}d overdue`, tone: "overdue" };
  }
  if (diffDays === 0) {
    return { label: "Due today", tone: "overdue" };
  }
  if (diffDays <= 3) {
    return { label: `In ${diffDays}d`, tone: "soon" };
  }
  return { label: `In ${diffDays}d`, tone: "normal" };
};

export const getTodayIsoDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const isValidCalendarDate = (value: string): boolean => {
  if (!ISO_DATE_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    !Number.isNaN(date.getTime()) &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};
