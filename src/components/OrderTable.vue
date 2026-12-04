<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Loader2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-vue-next";
import StatusBadge from "./StatusBadge.vue";
import PriorityBadge from "./PriorityBadge.vue";
import {
  NEXT_STATUS_ACTION_LABEL,
  ORDER_STATUS_OPTIONS,
  PRIORITY_LEVEL_OPTIONS,
  type OrderPaginationMeta,
  type OrderSortField,
  type OrderStatus,
  type PriorityLevel,
  type ProductionOrder,
  type SortDirection,
} from "@/types/order";
import {
  formatDueDate,
  formatQuantity,
  getDueDateUrgency,
} from "@/utils/format";

const props = defineProps<{
  orders: ProductionOrder[];
  pagination: OrderPaginationMeta;
  search: string;
  statusFilter: OrderStatus | "";
  priorityFilter: PriorityLevel | "";
  sortBy: OrderSortField;
  sortOrder: SortDirection;
  loading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  canManageOrders: boolean;
  isOrderUpdating: (id: number) => boolean;
}>();

const emit = defineEmits<{
  "update:search": [value: string];
  "update:statusFilter": [value: OrderStatus | ""];
  "update:priorityFilter": [value: PriorityLevel | ""];
  sort: [field: OrderSortField, direction?: SortDirection];
  pageChange: [page: number];
  pageSizeChange: [limit: number];
  advanceStatus: [order: ProductionOrder];
  editOrder: [order: ProductionOrder];
  resetFilters: [];
  retry: [];
  createOrder: [];
}>();

const localSearch = ref(props.search);
let searchDebounce: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.search,
  (val) => {
    if (val !== localSearch.value) {
      localSearch.value = val;
    }
  },
);

const handleSearchInput = (event: Event): void => {
  const value = (event.target as HTMLInputElement).value;
  localSearch.value = value;
  if (searchDebounce) clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    emit("update:search", value);
  }, 300);
};

const clearSearch = (): void => {
  if (searchDebounce) clearTimeout(searchDebounce);
  localSearch.value = "";
  emit("update:search", "");
};

onBeforeUnmount(() => {
  if (searchDebounce) clearTimeout(searchDebounce);
});

const handleStatusChange = (event: Event): void => {
  const val = (event.target as HTMLSelectElement).value as OrderStatus | "";
  emit("update:statusFilter", val);
};

const handlePriorityChange = (event: Event): void => {
  const val = (event.target as HTMLSelectElement).value as PriorityLevel | "";
  emit("update:priorityFilter", val);
};

const sortPresetValue = computed(() => `${props.sortBy}:${props.sortOrder}`);

const handleSortPresetChange = (event: Event): void => {
  const [field, dir] = (event.target as HTMLSelectElement).value.split(":") as [
    OrderSortField,
    SortDirection,
  ];
  emit("sort", field, dir);
};

const handlePageSizeChange = (event: Event): void => {
  const nextLimit = Number((event.target as HTMLSelectElement).value);
  emit("pageSizeChange", nextLimit);
};

const rangeLabel = computed(() => {
  if (props.pagination.total === 0) return "0 orders";
  const start = (props.pagination.page - 1) * props.pagination.limit + 1;
  const end = Math.min(
    props.pagination.page * props.pagination.limit,
    props.pagination.total,
  );
  return `Showing ${start}–${end} of ${props.pagination.total.toLocaleString()} orders`;
});

const visiblePages = computed<number[]>(() => {
  const total = props.pagination.totalPages;
  const current = props.pagination.page;
  const pages: number[] = [];
  const start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  const adjustedStart = Math.max(1, end - 4);

  for (let p = adjustedStart; p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
});

const getAriaSort = (
  field: OrderSortField,
): "ascending" | "descending" | "none" => {
  if (props.sortBy !== field) return "none";
  return props.sortOrder === "asc" ? "ascending" : "descending";
};
</script>

<template>
  <section class="table-card" aria-label="Production orders table">
    <!-- Toolbar -->
    <div class="toolbar">
      <div class="search-field">
        <Search :size="16" class="search-icon" aria-hidden="true" />
        <label for="order-search" class="sr-only"
          >Search by Order ID or Product Name</label
        >
        <input
          id="order-search"
          type="text"
          class="search-input"
          :value="localSearch"
          placeholder="Search by Order ID or Product Name..."
          autocomplete="off"
          @input="handleSearchInput"
        />
        <button
          v-if="localSearch"
          type="button"
          class="search-clear"
          aria-label="Clear search"
          @click="clearSearch"
        >
          <X :size="14" />
        </button>
      </div>

      <div class="filter-controls">
        <div class="select-wrap">
          <label for="status-filter" class="sr-only">Filter by status</label>
          <select
            id="status-filter"
            class="control-select"
            :value="statusFilter"
            @change="handleStatusChange"
          >
            <option value="">All Statuses</option>
            <option v-for="s in ORDER_STATUS_OPTIONS" :key="s" :value="s">
              {{ s }}
            </option>
          </select>
        </div>

        <div class="select-wrap">
          <label for="priority-filter" class="sr-only"
            >Filter by priority</label
          >
          <select
            id="priority-filter"
            class="control-select"
            :value="priorityFilter"
            @change="handlePriorityChange"
          >
            <option value="">All Priorities</option>
            <option v-for="p in PRIORITY_LEVEL_OPTIONS" :key="p" :value="p">
              {{ p.charAt(0) + p.slice(1).toLowerCase() }} Priority
            </option>
          </select>
        </div>

        <div class="select-wrap">
          <label for="sort-select" class="sr-only">Sort orders</label>
          <select
            id="sort-select"
            class="control-select"
            :value="sortPresetValue"
            @change="handleSortPresetChange"
          >
            <option value="dueDate:asc">Due Date: Soonest First</option>
            <option value="dueDate:desc">Due Date: Latest First</option>
            <option value="priorityScore:desc">Priority: Highest First</option>
            <option value="priorityScore:asc">Priority: Lowest First</option>
            <option value="quantity:desc">Quantity: High to Low</option>
            <option value="createdAt:desc">Created: Newest First</option>
          </select>
        </div>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="btn btn-ghost btn-sm"
          @click="emit('resetFilters')"
        >
          <RotateCcw :size="14" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>

    <!-- Error banner -->
    <div v-if="error" class="error-banner" role="alert">
      <div class="error-banner-left">
        <AlertCircle :size="18" aria-hidden="true" />
        <div>
          <p class="error-title">Could not load production orders</p>
          <p class="error-detail">{{ error }}</p>
        </div>
      </div>
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        @click="emit('retry')"
      >
        Try Again
      </button>
    </div>

    <!-- Table wrapper -->
    <div
      class="table-scroll"
      :class="{ 'hide-on-mobile': loading || orders.length > 0 }"
    >
      <table class="orders-table">
        <thead>
          <tr>
            <th scope="col" class="col-id">Order ID</th>
            <th scope="col" class="col-product">Product Name</th>
            <th
              scope="col"
              class="col-qty"
              :aria-sort="getAriaSort('quantity')"
            >
              <button
                type="button"
                class="th-sort-btn"
                @click="emit('sort', 'quantity')"
              >
                <span>Quantity</span>
                <ArrowUp
                  v-if="sortBy === 'quantity' && sortOrder === 'asc'"
                  :size="13"
                />
                <ArrowDown
                  v-else-if="sortBy === 'quantity' && sortOrder === 'desc'"
                  :size="13"
                />
                <ArrowUpDown v-else :size="13" class="sort-idle" />
              </button>
            </th>
            <th scope="col" class="col-due" :aria-sort="getAriaSort('dueDate')">
              <button
                type="button"
                class="th-sort-btn"
                @click="emit('sort', 'dueDate')"
              >
                <span>Due Date</span>
                <ArrowUp
                  v-if="sortBy === 'dueDate' && sortOrder === 'asc'"
                  :size="13"
                />
                <ArrowDown
                  v-else-if="sortBy === 'dueDate' && sortOrder === 'desc'"
                  :size="13"
                />
                <ArrowUpDown v-else :size="13" class="sort-idle" />
              </button>
            </th>
            <th
              scope="col"
              class="col-priority"
              :aria-sort="getAriaSort('priorityScore')"
            >
              <button
                type="button"
                class="th-sort-btn"
                @click="emit('sort', 'priorityScore')"
              >
                <span>Priority</span>
                <ArrowUp
                  v-if="sortBy === 'priorityScore' && sortOrder === 'asc'"
                  :size="13"
                />
                <ArrowDown
                  v-else-if="sortBy === 'priorityScore' && sortOrder === 'desc'"
                  :size="13"
                />
                <ArrowUpDown v-else :size="13" class="sort-idle" />
              </button>
            </th>
            <th scope="col" class="col-status">Status</th>
            <th v-if="canManageOrders" scope="col" class="col-actions">
              Actions
            </th>
          </tr>
        </thead>

        <!-- Skeleton Loading State -->
        <tbody v-if="loading && orders.length === 0">
          <tr v-for="n in 5" :key="n" class="skeleton-row">
            <td><span class="skeleton skel-code" /></td>
            <td>
              <span class="skeleton skel-name" />
              <span class="skeleton skel-note" />
            </td>
            <td><span class="skeleton skel-qty" /></td>
            <td><span class="skeleton skel-pill" /></td>
            <td><span class="skeleton skel-date" /></td>
            <td><span class="skeleton skel-pill" /></td>
            <td v-if="canManageOrders" class="col-actions">
              <span class="skeleton skel-btn" />
            </td>
          </tr>
        </tbody>

        <!-- Empty State -->
        <tbody v-else-if="!loading && orders.length === 0">
          <tr>
            <td :colspan="canManageOrders ? 7 : 6" class="empty-cell">
              <div class="empty-state">
                <div class="empty-icon" aria-hidden="true">
                  <ClipboardList :size="26" />
                </div>
                <h2 class="empty-title">
                  {{
                    hasActiveFilters
                      ? "No matching production orders"
                      : "No production orders yet"
                  }}
                </h2>
                <p class="empty-desc">
                  {{
                    hasActiveFilters
                      ? "Try adjusting your search query, status, or priority filters."
                      : "Create your first production order to start tracking manufacturing progress."
                  }}
                </p>
                <div class="empty-actions">
                  <button
                    v-if="hasActiveFilters"
                    type="button"
                    class="btn btn-secondary"
                    @click="emit('resetFilters')"
                  >
                    <RotateCcw :size="15" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </button>
                  <button
                    v-else-if="canManageOrders"
                    type="button"
                    class="btn btn-primary"
                    @click="emit('createOrder')"
                  >
                    <Plus :size="16" aria-hidden="true" />
                    <span>Create Production Order</span>
                  </button>
                </div>
              </div>
            </td>
          </tr>
        </tbody>

        <!-- Data Rows -->
        <tbody v-else :class="{ 'tbody-refreshing': loading }">
          <tr v-for="order in orders" :key="order.id" class="order-row">
            <td class="col-id">
              <span class="order-code">{{ order.orderCode }}</span>
            </td>

            <td class="col-product">
              <div class="product-cell">
                <span class="product-name">{{ order.productName }}</span>
                <span
                  v-if="order.notes"
                  class="product-notes"
                  :title="order.notes"
                >
                  {{ order.notes }}
                </span>
              </div>
            </td>

            <td class="col-qty">
              <span class="qty-value">{{
                formatQuantity(order.quantity)
              }}</span>
              <span class="qty-unit">units</span>
            </td>

            <td class="col-due">
              <div class="due-cell">
                <span class="due-date">{{ formatDueDate(order.dueDate) }}</span>
                <span
                  v-if="getDueDateUrgency(order.dueDate, order.status).label"
                  class="due-urgency"
                  :class="`urgency-${getDueDateUrgency(order.dueDate, order.status).tone}`"
                >
                  {{ getDueDateUrgency(order.dueDate, order.status).label }}
                </span>
              </div>
            </td>

            <td class="col-priority">
              <PriorityBadge
                :level="order.priorityLevel"
                :score="order.priorityScore"
                :breakdown="order.priorityBreakdown"
              />
            </td>

            <td class="col-status">
              <StatusBadge :status="order.status" />
            </td>

            <td v-if="canManageOrders" class="col-actions">
              <div class="actions-group">
                <button
                  type="button"
                  class="action-btn action-btn-edit"
                  :disabled="isOrderUpdating(order.id)"
                  :aria-label="`Edit ${order.orderCode}`"
                  @click="emit('editOrder', order)"
                >
                  <Pencil :size="13" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                <button
                  v-if="NEXT_STATUS_ACTION_LABEL[order.status]"
                  type="button"
                  class="action-btn"
                  :class="
                    order.status === 'Pending'
                      ? 'action-btn-start'
                      : 'action-btn-complete'
                  "
                  :disabled="isOrderUpdating(order.id)"
                  :aria-busy="isOrderUpdating(order.id)"
                  @click="emit('advanceStatus', order)"
                >
                  <Loader2
                    v-if="isOrderUpdating(order.id)"
                    :size="14"
                    class="animate-spin"
                    aria-hidden="true"
                  />
                  <Play
                    v-else-if="order.status === 'Pending'"
                    :size="13"
                    aria-hidden="true"
                  />
                  <Check v-else :size="14" aria-hidden="true" />
                  <span>
                    {{
                      isOrderUpdating(order.id)
                        ? "Updating..."
                        : NEXT_STATUS_ACTION_LABEL[order.status]
                    }}
                  </span>
                </button>

                <span v-else class="completed-pill">
                  <CheckCircle2 :size="14" aria-hidden="true" />
                  <span>Done</span>
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card List (<= 768px) -->
    <div v-if="loading && orders.length === 0" class="mobile-order-list">
      <div v-for="n in 3" :key="n" class="mobile-order-card">
        <div class="mobile-card-top">
          <span class="skeleton skel-code" />
          <span class="skeleton skel-pill" />
        </div>
        <span class="skeleton skel-name" />
        <div class="mobile-card-meta">
          <span class="skeleton skel-qty" />
          <span class="skeleton skel-date" />
          <span class="skeleton skel-pill" />
        </div>
      </div>
    </div>

    <div
      v-else-if="orders.length > 0"
      class="mobile-order-list"
      :class="{ 'tbody-refreshing': loading }"
    >
      <article
        v-for="order in orders"
        :key="`mobile-${order.id}`"
        class="mobile-order-card"
      >
        <div class="mobile-card-top">
          <span class="order-code">{{ order.orderCode }}</span>
          <PriorityBadge
            :level="order.priorityLevel"
            :score="order.priorityScore"
            :breakdown="order.priorityBreakdown"
          />
        </div>

        <div class="mobile-card-title">
          <span class="product-name">{{ order.productName }}</span>
          <span v-if="order.notes" class="product-notes">
            {{ order.notes }}
          </span>
        </div>

        <div class="mobile-card-meta">
          <div class="mobile-meta-item">
            <span class="mobile-meta-label">Quantity</span>
            <span class="mobile-meta-value">
              <strong class="qty-value">{{
                formatQuantity(order.quantity)
              }}</strong>
              <span class="qty-unit">units</span>
            </span>
          </div>

          <div class="mobile-meta-item">
            <span class="mobile-meta-label">Due Date</span>
            <div class="due-cell">
              <span class="due-date">{{ formatDueDate(order.dueDate) }}</span>
              <span
                v-if="getDueDateUrgency(order.dueDate, order.status).label"
                class="due-urgency"
                :class="`urgency-${getDueDateUrgency(order.dueDate, order.status).tone}`"
              >
                {{ getDueDateUrgency(order.dueDate, order.status).label }}
              </span>
            </div>
          </div>

          <div class="mobile-meta-item mobile-meta-status">
            <span class="mobile-meta-label">Status</span>
            <StatusBadge :status="order.status" />
          </div>
        </div>

        <div v-if="canManageOrders" class="mobile-card-actions">
          <button
            type="button"
            class="action-btn action-btn-edit mobile-action-btn"
            :disabled="isOrderUpdating(order.id)"
            :aria-label="`Edit ${order.orderCode}`"
            @click="emit('editOrder', order)"
          >
            <Pencil :size="14" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            v-if="NEXT_STATUS_ACTION_LABEL[order.status]"
            type="button"
            class="action-btn mobile-action-btn mobile-action-primary"
            :class="
              order.status === 'Pending'
                ? 'action-btn-start'
                : 'action-btn-complete'
            "
            :disabled="isOrderUpdating(order.id)"
            :aria-busy="isOrderUpdating(order.id)"
            @click="emit('advanceStatus', order)"
          >
            <Loader2
              v-if="isOrderUpdating(order.id)"
              :size="14"
              class="animate-spin"
              aria-hidden="true"
            />
            <Play
              v-else-if="order.status === 'Pending'"
              :size="13"
              aria-hidden="true"
            />
            <Check v-else :size="14" aria-hidden="true" />
            <span>
              {{
                isOrderUpdating(order.id)
                  ? "Updating..."
                  : NEXT_STATUS_ACTION_LABEL[order.status]
              }}
            </span>
          </button>

          <span v-else class="completed-pill mobile-completed-pill">
            <CheckCircle2 :size="14" aria-hidden="true" />
            <span>Done</span>
          </span>
        </div>
      </article>
    </div>

    <!-- Pagination Footer -->
    <div v-if="pagination.total > 0" class="table-footer">
      <div class="footer-left">
        <span class="range-text">{{ rangeLabel }}</span>
        <div class="page-size-wrap">
          <label for="page-size-select" class="page-size-label">Rows:</label>
          <select
            id="page-size-select"
            class="page-size-select"
            :value="pagination.limit"
            @change="handlePageSizeChange"
          >
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>

      <nav class="pagination-nav" aria-label="Table pagination">
        <button
          type="button"
          class="page-btn"
          :disabled="pagination.page <= 1 || loading"
          aria-label="Previous page"
          @click="emit('pageChange', pagination.page - 1)"
        >
          <ChevronLeft :size="16" />
        </button>

        <button
          v-for="p in visiblePages"
          :key="p"
          type="button"
          class="page-btn"
          :class="{ 'page-btn-active': p === pagination.page }"
          :aria-current="p === pagination.page ? 'page' : undefined"
          :disabled="loading"
          @click="emit('pageChange', p)"
        >
          {{ p }}
        </button>

        <button
          type="button"
          class="page-btn"
          :disabled="pagination.page >= pagination.totalPages || loading"
          aria-label="Next page"
          @click="emit('pageChange', pagination.page + 1)"
        >
          <ChevronRight :size="16" />
        </button>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.table-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xs);
  overflow: hidden;
}

.toolbar {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.search-field {
  position: relative;
  flex: 1 1 320px;
  max-width: 480px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 38px;
  padding: 0 34px 0 36px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface-muted);
  font-size: 13.5px;
  color: var(--text-primary);
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    box-shadow 0.15s ease;
}

.search-input::placeholder {
  color: var(--text-muted);
}

.search-input:focus {
  outline: none;
  background: var(--bg-surface);
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.search-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  border: none;
  border-radius: var(--radius-full);
  background: var(--border-subtle);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.search-clear:hover {
  background: var(--border-strong);
  color: var(--text-primary);
}

.filter-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.control-select {
  height: 38px;
  padding: 0 28px 0 12px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.control-select:hover {
  border-color: var(--border-strong);
}

.control-select:focus {
  outline: none;
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.error-banner {
  margin: 16px 20px 0;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.error-banner-left {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.error-title {
  font-size: 13.5px;
  font-weight: 600;
}

.error-detail {
  font-size: 12.5px;
  opacity: 0.9;
}

.table-scroll {
  width: 100%;
  overflow-x: auto;
}

.mobile-order-list {
  display: none;
}

.orders-table {
  width: 100%;
  min-width: 820px;
  border-collapse: collapse;
  text-align: left;
}

.orders-table thead {
  background: var(--bg-surface-muted);
  border-bottom: 1px solid var(--border-subtle);
}

.orders-table th {
  padding: 11px 16px;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  white-space: nowrap;
}

.orders-table th:first-child,
.orders-table td:first-child {
  padding-left: 20px;
}

.orders-table th:last-child,
.orders-table td:last-child {
  padding-right: 20px;
}

.th-sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 4px;
  margin: -2px -4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
  text-transform: inherit;
  letter-spacing: inherit;
}

.th-sort-btn:hover {
  color: var(--text-primary);
  background: var(--bg-surface-hover);
}

.sort-idle {
  opacity: 0.45;
}

.orders-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}

.order-row {
  transition: background-color 0.12s ease;
}

.order-row:hover {
  background: #fafbfd;
}

.order-row:last-child td {
  border-bottom: none;
}

.tbody-refreshing {
  opacity: 0.6;
  transition: opacity 0.15s ease;
}

.order-code {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--bg-surface-muted);
  border: 1px solid var(--border-subtle);
  padding: 3px 8px;
  border-radius: 5px;
  white-space: nowrap;
}

.product-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 300px;
}

.product-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.product-notes {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.col-qty {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.qty-value {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.qty-unit {
  margin-left: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.due-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  white-space: nowrap;
}

.due-date {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.due-urgency {
  font-size: 11.5px;
  font-weight: 600;
}

.urgency-overdue {
  color: var(--danger-text);
}

.urgency-soon {
  color: var(--pending-text);
}

.urgency-normal {
  color: var(--text-muted);
}

.urgency-done {
  color: var(--completed-text);
}

.col-actions {
  text-align: right;
  white-space: nowrap;
}

.actions-group {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  font-size: 12.5px;
  font-weight: 600;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.action-btn-start {
  background: var(--brand-50);
  color: var(--brand-700);
  border-color: var(--brand-100);
}

.action-btn-start:hover:not(:disabled) {
  background: var(--brand-600);
  color: #ffffff;
  border-color: var(--brand-600);
}

.action-btn-complete {
  background: var(--completed-bg);
  color: var(--completed-text);
  border-color: var(--completed-border);
}

.action-btn-complete:hover:not(:disabled) {
  background: #059669;
  color: #ffffff;
  border-color: #059669;
}

.action-btn-edit {
  background: var(--bg-surface);
  color: var(--text-secondary);
  border-color: var(--border-subtle);
}

.action-btn-edit:hover:not(:disabled) {
  background: var(--bg-surface-hover);
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.completed-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--completed-text);
  padding: 4px 8px;
}

/* Skeleton rows */
.skeleton-row td {
  padding: 16px;
}

.skel-code {
  display: inline-block;
  width: 96px;
  height: 22px;
}
.skel-name {
  display: block;
  width: 180px;
  height: 15px;
}
.skel-note {
  display: block;
  margin-top: 6px;
  width: 120px;
  height: 11px;
}
.skel-qty {
  display: inline-block;
  width: 68px;
  height: 16px;
}
.skel-pill {
  display: inline-block;
  width: 88px;
  height: 24px;
  border-radius: var(--radius-full);
}
.skel-date {
  display: inline-block;
  width: 92px;
  height: 16px;
}
.skel-btn {
  display: inline-block;
  width: 118px;
  height: 30px;
}

/* Empty state */
.empty-cell {
  padding: 56px 24px !important;
}

.empty-state {
  max-width: 380px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--bg-surface-muted);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.empty-desc {
  margin-top: 6px;
  font-size: 13.5px;
  color: var(--text-muted);
}

.empty-actions {
  margin-top: 18px;
}

/* Pagination Footer */
.table-footer {
  padding: 13px 20px;
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-surface-muted);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.range-text {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.page-size-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.page-size-label {
  font-size: 12.5px;
  color: var(--text-muted);
}

.page-size-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font-size: 12.5px;
  color: var(--text-primary);
}

.pagination-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.page-btn:hover:not(:disabled) {
  background: var(--bg-surface-hover);
  color: var(--text-primary);
}

.page-btn-active {
  background: var(--brand-600);
  border-color: var(--brand-600);
  color: #ffffff;
}

.page-btn-active:hover:not(:disabled) {
  background: var(--brand-700);
  color: #ffffff;
}

.page-btn:disabled {
  opacity: 0.45;
}

@media (max-width: 768px) {
  .hide-on-mobile {
    display: none;
  }

  .mobile-order-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
  }

  .mobile-order-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    box-shadow: var(--shadow-xs);
  }

  .mobile-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .mobile-card-title {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .mobile-card-title .product-name {
    font-size: 13px;
  }

  .mobile-card-title .product-notes {
    max-width: none;
    white-space: normal;
    font-size: 11.5px;
  }

  .mobile-order-card .order-code {
    font-size: 11.5px;
  }

  .mobile-order-card .qty-value,
  .mobile-order-card .due-date {
    font-size: 12.5px;
  }

  .mobile-order-card .qty-unit {
    font-size: 11px;
  }

  .mobile-card-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  .mobile-meta-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mobile-meta-status {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .mobile-meta-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }

  .mobile-meta-value {
    display: inline-flex;
    align-items: baseline;
    gap: 4px;
  }

  .mobile-card-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  .mobile-action-btn {
    flex: 1;
    justify-content: center;
    height: 34px;
    font-size: 12px;
  }

  .mobile-action-primary {
    flex: 1.6;
  }

  .mobile-completed-pill {
    flex: 1.6;
    justify-content: center;
    height: 34px;
    font-size: 12px;
  }

  .toolbar {
    padding: 14px 16px;
  }

  .search-field {
    max-width: none;
    flex-basis: 100%;
  }

  .search-input,
  .control-select {
    font-size: 12.5px;
  }

  .filter-controls {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    width: 100%;
  }

  .filter-controls .select-wrap:last-child {
    grid-column: 1 / -1;
  }

  .control-select {
    width: 100%;
  }

  .table-footer {
    padding: 12px 16px;
  }

  .range-text,
  .page-size-label {
    font-size: 11.5px;
  }
}

@media (max-width: 560px) {
  .table-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .footer-left {
    justify-content: space-between;
  }

  .pagination {
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style>
