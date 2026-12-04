export type OrderStatus = "Pending" | "In Progress" | "Completed";

export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type UserRole = "MANAGER" | "OPERATOR";

export type OrderSortField =
  "createdAt" | "dueDate" | "priorityScore" | "quantity" | "productName";

export type SortDirection = "asc" | "desc";

export interface OrderCreator {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface PriorityBreakdown {
  urgencyScore: number;
  volumeScore: number;
  daysUntilDue: number;
  reason: string;
}

export interface ProductionOrder {
  id: number;
  orderCode: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  priorityBreakdown?: PriorityBreakdown;
  notes: string | null;
  createdById: number | null;
  createdBy?: OrderCreator | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrderSummaryMeta {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}

export interface ListOrdersMeta {
  pagination: OrderPaginationMeta;
  summary: OrderSummaryMeta;
}

export interface ListOrdersQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus | "";
  priorityLevel?: PriorityLevel | "";
  search?: string;
  sortBy?: OrderSortField;
  sortOrder?: SortDirection;
}

export interface CreateOrderPayload {
  productName: string;
  quantity: number;
  dueDate: string;
  status?: OrderStatus;
  notes?: string | null;
}

export interface UpdateOrderPayload {
  productName?: string;
  quantity?: number;
  status?: OrderStatus;
  dueDate?: string;
  notes?: string | null;
}

export interface ApiSuccessResponse<T, M = undefined> {
  success: true;
  message: string;
  data: T;
  meta?: M;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  details?: ApiErrorDetail[];
}

export const ORDER_STATUS_OPTIONS: readonly OrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
] as const;

export const PRIORITY_LEVEL_OPTIONS: readonly PriorityLevel[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;

export const NEXT_STATUS_MAP: Record<OrderStatus, OrderStatus | null> = {
  Pending: "In Progress",
  "In Progress": "Completed",
  Completed: null,
};

export const NEXT_STATUS_ACTION_LABEL: Record<OrderStatus, string | null> = {
  Pending: "Start Production",
  "In Progress": "Mark Completed",
  Completed: null,
};
