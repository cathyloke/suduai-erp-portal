import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  normalizeApiError,
  type NormalizedApiError,
} from "@/services/apiClient";
import { orderService } from "@/services/orderService";
import {
  NEXT_STATUS_MAP,
  type CreateOrderPayload,
  type OrderPaginationMeta,
  type OrderSortField,
  type OrderStatus,
  type OrderSummaryMeta,
  type PriorityLevel,
  type ProductionOrder,
  type SortDirection,
  type UpdateOrderPayload,
} from "@/types/order";

export interface OrderFiltersState {
  search: string;
  status: OrderStatus | "";
  priorityLevel: PriorityLevel | "";
  sortBy: OrderSortField;
  sortOrder: SortDirection;
  page: number;
  limit: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: NormalizedApiError;
}

export const useOrdersStore = defineStore("orders", () => {
  const orders = ref<ProductionOrder[]>([]);
  const summary = ref<OrderSummaryMeta>({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const pagination = ref<OrderPaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const filters = ref<OrderFiltersState>({
    search: "",
    status: "",
    priorityLevel: "",
    sortBy: "priorityScore",
    sortOrder: "desc",
    page: 1,
    limit: 10,
  });

  const loading = ref<boolean>(false);
  const creating = ref<boolean>(false);
  const updatingOrderIds = ref<Record<number, boolean>>({});
  const error = ref<string | null>(null);
  const lastFetchedAt = ref<Date | null>(null);

  const hasActiveFilters = computed<boolean>(() => {
    return Boolean(
      filters.value.search.trim() ||
      filters.value.status ||
      filters.value.priorityLevel,
    );
  });

  const isOrderUpdating = (id: number): boolean =>
    Boolean(updatingOrderIds.value[id]);

  const fetchOrders = async (): Promise<void> => {
    loading.value = true;
    error.value = null;

    try {
      const response = await orderService.listOrders({
        page: filters.value.page,
        limit: filters.value.limit,
        status: filters.value.status,
        priorityLevel: filters.value.priorityLevel,
        search: filters.value.search,
        sortBy: filters.value.sortBy,
        sortOrder: filters.value.sortOrder,
      });

      orders.value = response.data;
      if (response.meta?.pagination) {
        pagination.value = response.meta.pagination;
      }
      if (response.meta?.summary) {
        summary.value = response.meta.summary;
      }
      lastFetchedAt.value = new Date();
    } catch (err) {
      const normalized = normalizeApiError(err);
      error.value = normalized.message;
    } finally {
      loading.value = false;
    }
  };

  const createOrder = async (
    payload: CreateOrderPayload,
  ): Promise<ActionResult<ProductionOrder>> => {
    if (creating.value) {
      return { ok: false };
    }

    creating.value = true;
    try {
      const response = await orderService.createOrder(payload);
      // Reset to page 1 so newly created order and updated summary counts stay synced
      filters.value.page = 1;
      await fetchOrders();
      return { ok: true, data: response.data };
    } catch (err) {
      const normalized = normalizeApiError(err);
      return { ok: false, error: normalized };
    } finally {
      creating.value = false;
    }
  };

  const advanceOrderStatus = async (
    order: ProductionOrder,
  ): Promise<ActionResult<ProductionOrder>> => {
    const nextStatus = NEXT_STATUS_MAP[order.status];
    if (!nextStatus) {
      return {
        ok: false,
        error: {
          status: 400,
          message: `Order ${order.orderCode} is already completed.`,
          details: [],
          isNetworkError: false,
        },
      };
    }

    return updateOrderStatus(order.id, nextStatus);
  };

  const updateOrder = async (
    id: number,
    payload: UpdateOrderPayload,
  ): Promise<ActionResult<ProductionOrder>> => {
    if (updatingOrderIds.value[id]) {
      return { ok: false };
    }

    updatingOrderIds.value = { ...updatingOrderIds.value, [id]: true };

    try {
      const response = await orderService.updateOrder(id, payload);
      await fetchOrders();
      return { ok: true, data: response.data };
    } catch (err) {
      const normalized = normalizeApiError(err);
      return { ok: false, error: normalized };
    } finally {
      const nextMap = { ...updatingOrderIds.value };
      delete nextMap[id];
      updatingOrderIds.value = nextMap;
    }
  };

  const updateOrderStatus = async (
    id: number,
    nextStatus: OrderStatus,
  ): Promise<ActionResult<ProductionOrder>> => {
    return updateOrder(id, { status: nextStatus });
  };

  const setSearch = async (search: string): Promise<void> => {
    filters.value.search = search;
    filters.value.page = 1;
    await fetchOrders();
  };

  const setStatusFilter = async (status: OrderStatus | ""): Promise<void> => {
    filters.value.status = status;
    filters.value.page = 1;
    await fetchOrders();
  };

  const setPriorityFilter = async (
    priorityLevel: PriorityLevel | "",
  ): Promise<void> => {
    filters.value.priorityLevel = priorityLevel;
    filters.value.page = 1;
    await fetchOrders();
  };

  const setSort = async (
    sortBy: OrderSortField,
    sortOrder?: SortDirection,
  ): Promise<void> => {
    if (sortOrder) {
      filters.value.sortBy = sortBy;
      filters.value.sortOrder = sortOrder;
    } else if (filters.value.sortBy === sortBy) {
      filters.value.sortOrder =
        filters.value.sortOrder === "asc" ? "desc" : "asc";
    } else {
      filters.value.sortBy = sortBy;
      filters.value.sortOrder = sortBy === "dueDate" ? "asc" : "desc";
    }

    filters.value.page = 1;
    await fetchOrders();
  };

  const setPage = async (page: number): Promise<void> => {
    const safePage = Math.max(1, Math.min(page, pagination.value.totalPages));
    if (safePage === filters.value.page) return;
    filters.value.page = safePage;
    await fetchOrders();
  };

  const setPageSize = async (limit: number): Promise<void> => {
    filters.value.limit = limit;
    filters.value.page = 1;
    await fetchOrders();
  };

  const resetFilters = async (): Promise<void> => {
    filters.value.search = "";
    filters.value.status = "";
    filters.value.priorityLevel = "";
    filters.value.sortBy = "priorityScore";
    filters.value.sortOrder = "desc";
    filters.value.page = 1;
    await fetchOrders();
  };

  return {
    orders,
    summary,
    pagination,
    filters,
    loading,
    creating,
    updatingOrderIds,
    error,
    lastFetchedAt,
    hasActiveFilters,
    isOrderUpdating,
    fetchOrders,
    createOrder,
    updateOrder,
    advanceOrderStatus,
    updateOrderStatus,
    setSearch,
    setStatusFilter,
    setPriorityFilter,
    setSort,
    setPage,
    setPageSize,
    resetFilters,
  };
});
