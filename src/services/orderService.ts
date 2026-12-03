import { apiClient } from "./apiClient";
import type {
  ApiSuccessResponse,
  CreateOrderPayload,
  ListOrdersMeta,
  ListOrdersQuery,
  ProductionOrder,
  UpdateOrderPayload,
} from "@/types/order";

const buildQueryParams = (
  query: ListOrdersQuery,
): Record<string, string | number> => {
  const params: Record<string, string | number> = {};

  if (query.page !== undefined) params.page = query.page;
  if (query.limit !== undefined) params.limit = query.limit;
  if (query.status) params.status = query.status;
  if (query.priorityLevel) params.priorityLevel = query.priorityLevel;
  if (query.search && query.search.trim()) params.search = query.search.trim();
  if (query.sortBy) params.sortBy = query.sortBy;
  if (query.sortOrder) params.sortOrder = query.sortOrder;

  return params;
};

export const orderService = {
  async listOrders(
    query: ListOrdersQuery = {},
  ): Promise<ApiSuccessResponse<ProductionOrder[], ListOrdersMeta>> {
    const { data } = await apiClient.get<
      ApiSuccessResponse<ProductionOrder[], ListOrdersMeta>
    >("/orders", { params: buildQueryParams(query) });
    return data;
  },

  async getOrderById(id: number): Promise<ApiSuccessResponse<ProductionOrder>> {
    const { data } = await apiClient.get<ApiSuccessResponse<ProductionOrder>>(
      `/orders/${id}`,
    );
    return data;
  },

  async createOrder(
    payload: CreateOrderPayload,
  ): Promise<ApiSuccessResponse<ProductionOrder>> {
    const { data } = await apiClient.post<ApiSuccessResponse<ProductionOrder>>(
      "/orders",
      payload,
    );
    return data;
  },

  async updateOrder(
    id: number,
    payload: UpdateOrderPayload,
  ): Promise<ApiSuccessResponse<ProductionOrder>> {
    const { data } = await apiClient.patch<ApiSuccessResponse<ProductionOrder>>(
      `/orders/${id}`,
      payload,
    );
    return data;
  },

  async deleteOrder(
    id: number,
  ): Promise<ApiSuccessResponse<{ id: number; orderCode: string }>> {
    const { data } = await apiClient.delete<
      ApiSuccessResponse<{ id: number; orderCode: string }>
    >(`/orders/${id}`);
    return data;
  },
};
