<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppTopbar from "@/components/AppTopbar.vue";
import SummaryCards from "@/components/SummaryCards.vue";
import OrderTable from "@/components/OrderTable.vue";
import CreateOrderModal from "@/components/CreateOrderModal.vue";
import EditOrderModal from "@/components/EditOrderModal.vue";
import { useAuthStore } from "@/stores/auth.store";
import { useOrdersStore } from "@/stores/orders.store";
import { useToastStore } from "@/stores/toast.store";
import {
  NEXT_STATUS_MAP,
  type ApiErrorDetail,
  type CreateOrderPayload,
  type OrderSortField,
  type OrderStatus,
  type PriorityLevel,
  type ProductionOrder,
  type SortDirection,
  type UpdateOrderPayload,
} from "@/types/order";

const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const toastStore = useToastStore();

const createModalOpen = ref(false);
const createServerError = ref<string | null>(null);
const createServerFieldErrors = ref<ApiErrorDetail[]>([]);

const editingOrder = ref<ProductionOrder | null>(null);
const editServerError = ref<string | null>(null);
const editServerFieldErrors = ref<ApiErrorDetail[]>([]);

onMounted(async () => {
  await ordersStore.fetchOrders();
});

const openCreateModal = (): void => {
  createServerError.value = null;
  createServerFieldErrors.value = [];
  createModalOpen.value = true;
};

const closeCreateModal = (): void => {
  createModalOpen.value = false;
  createServerError.value = null;
  createServerFieldErrors.value = [];
};

const handleCreateOrder = async (
  payload: CreateOrderPayload,
): Promise<void> => {
  createServerError.value = null;
  createServerFieldErrors.value = [];

  const result = await ordersStore.createOrder(payload);
  if (result.ok && result.data) {
    closeCreateModal();
    toastStore.success(
      "Production order created",
      `${result.data.orderCode} — ${result.data.productName} (${result.data.priorityLevel} priority)`,
    );
    return;
  }

  if (result.error) {
    createServerError.value = result.error.message;
    createServerFieldErrors.value = result.error.details;
    toastStore.error("Failed to create order", result.error.message);
  }
};

const openEditModal = (order: ProductionOrder): void => {
  editServerError.value = null;
  editServerFieldErrors.value = [];
  editingOrder.value = order;
};

const closeEditModal = (): void => {
  editingOrder.value = null;
  editServerError.value = null;
  editServerFieldErrors.value = [];
};

const handleEditOrder = async (payload: UpdateOrderPayload): Promise<void> => {
  if (!editingOrder.value) return;
  editServerError.value = null;
  editServerFieldErrors.value = [];

  const result = await ordersStore.updateOrder(editingOrder.value.id, payload);
  if (result.ok && result.data) {
    closeEditModal();
    toastStore.success(
      "Production order updated",
      `${result.data.orderCode} — ${result.data.productName} (${result.data.priorityLevel} priority)`,
    );
    return;
  }

  if (result.error) {
    editServerError.value = result.error.message;
    editServerFieldErrors.value = result.error.details;
    toastStore.error("Failed to update order", result.error.message);
  }
};

const handleAdvanceStatus = async (order: ProductionOrder): Promise<void> => {
  const nextStatus = NEXT_STATUS_MAP[order.status];
  if (!nextStatus) return;

  const result = await ordersStore.advanceOrderStatus(order);
  if (result.ok && result.data) {
    toastStore.success(
      "Order status updated",
      `${result.data.orderCode} moved to ${result.data.status}.`,
    );
    return;
  }

  if (result.error) {
    toastStore.error("Status update failed", result.error.message);
  }
};

const handleSearchUpdate = (value: string): void => {
  void ordersStore.setSearch(value);
};

const handleStatusFilter = (status: OrderStatus | ""): void => {
  void ordersStore.setStatusFilter(status);
};

const handlePriorityFilter = (priority: PriorityLevel | ""): void => {
  void ordersStore.setPriorityFilter(priority);
};

const handleSort = (field: OrderSortField, direction?: SortDirection): void => {
  void ordersStore.setSort(field, direction);
};

const handlePageChange = (page: number): void => {
  void ordersStore.setPage(page);
};

const handlePageSizeChange = (limit: number): void => {
  void ordersStore.setPageSize(limit);
};

const handleResetFilters = (): void => {
  void ordersStore.resetFilters();
};

const handleRefresh = (): void => {
  void ordersStore.fetchOrders();
};

const handleLogout = async (): Promise<void> => {
  authStore.logout();
  toastStore.info("Signed out", "You have been signed out of SuDu AI ERP.");
  await router.replace({ name: "login" });
};
</script>

<template>
  <div class="erp-shell">
    <AppTopbar
      :user="authStore.user"
      :auth-enabled="authStore.authEnabled"
      :can-manage-orders="authStore.canManageOrders"
      :loading="ordersStore.loading"
      @create-order="openCreateModal"
      @refresh="handleRefresh"
      @logout="handleLogout"
    />

    <main class="erp-content">
      <div class="page-intro">
        <div>
          <h2 class="intro-heading">Production Order Dashboard</h2>
          <p class="intro-subtitle">
            Monitor order progress, AI-computed priorities, and shop-floor
            schedules in real time.
          </p>
        </div>
      </div>

      <SummaryCards
        :summary="ordersStore.summary"
        :active-status="ordersStore.filters.status"
        :loading="ordersStore.loading"
        @select-status="handleStatusFilter"
      />

      <OrderTable
        :orders="ordersStore.orders"
        :pagination="ordersStore.pagination"
        :search="ordersStore.filters.search"
        :status-filter="ordersStore.filters.status"
        :priority-filter="ordersStore.filters.priorityLevel"
        :sort-by="ordersStore.filters.sortBy"
        :sort-order="ordersStore.filters.sortOrder"
        :loading="ordersStore.loading"
        :error="ordersStore.error"
        :has-active-filters="ordersStore.hasActiveFilters"
        :can-manage-orders="authStore.canManageOrders"
        :is-order-updating="ordersStore.isOrderUpdating"
        @update:search="handleSearchUpdate"
        @update:status-filter="handleStatusFilter"
        @update:priority-filter="handlePriorityFilter"
        @sort="handleSort"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
        @advance-status="handleAdvanceStatus"
        @edit-order="openEditModal"
        @reset-filters="handleResetFilters"
        @retry="handleRefresh"
        @create-order="openCreateModal"
      />
    </main>

    <CreateOrderModal
      :open="createModalOpen"
      :submitting="ordersStore.creating"
      :server-error="createServerError"
      :server-field-errors="createServerFieldErrors"
      @close="closeCreateModal"
      @submit="handleCreateOrder"
    />

    <EditOrderModal
      :order="editingOrder"
      :submitting="
        editingOrder ? ordersStore.isOrderUpdating(editingOrder.id) : false
      "
      :server-error="editServerError"
      :server-field-errors="editServerFieldErrors"
      @close="closeEditModal"
      @submit="handleEditOrder"
    />
  </div>
</template>

<style scoped>
.erp-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-canvas);
}

.erp-content {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 26px 28px 44px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.intro-heading {
  font-size: 21px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.025em;
  line-height: 1.25;
}

.intro-subtitle {
  margin-top: 3px;
  font-size: 13.5px;
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .erp-content {
    padding: 20px 18px 36px;
  }
}

@media (max-width: 560px) {
  .erp-content {
    padding: 16px 14px 28px;
    gap: 16px;
  }

  .intro-heading {
    font-size: 16px;
  }

  .intro-subtitle {
    font-size: 12px;
  }
}
</style>
