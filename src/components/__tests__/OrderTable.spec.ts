import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import OrderTable from "@/components/OrderTable.vue";
import type { OrderPaginationMeta, ProductionOrder } from "@/types/order";

const sampleOrders: ProductionOrder[] = [
  {
    id: 1,
    orderCode: "PO-2026-0001",
    productName: "Precision Servo Motor",
    quantity: 250,
    status: "Pending",
    dueDate: "2026-12-10",
    priorityScore: 68.5,
    priorityLevel: "HIGH",
    notes: "Urgent assembly batch",
    createdById: 1,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: 2,
    orderCode: "PO-2026-0002",
    productName: "CNC Aluminum Housing",
    quantity: 1200,
    status: "Completed",
    dueDate: "2026-12-20",
    priorityScore: 0,
    priorityLevel: "LOW",
    notes: null,
    createdById: 1,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  },
];

const defaultPagination: OrderPaginationMeta = {
  page: 1,
  limit: 20,
  total: 2,
  totalPages: 1,
};

const mountOrderTable = (overrides: Record<string, unknown> = {}) =>
  mount(OrderTable, {
    props: {
      orders: sampleOrders,
      pagination: defaultPagination,
      search: "",
      statusFilter: "",
      priorityFilter: "",
      sortBy: "priorityScore",
      sortOrder: "desc",
      loading: false,
      error: null,
      hasActiveFilters: false,
      canManageOrders: true,
      isOrderUpdating: () => false,
      ...overrides,
    },
  });

describe("OrderTable", () => {
  it("renders the production order list rows", () => {
    const wrapper = mountOrderTable();

    const rows = wrapper.findAll("tr.order-row");
    expect(rows).toHaveLength(2);

    expect(rows[0].find(".order-code").text()).toBe("PO-2026-0001");
    expect(rows[0].find(".product-name").text()).toBe("Precision Servo Motor");
    expect(rows[0].find(".qty-value").text()).toBe("250");
    expect(rows[0].find(".priority-label").text()).toBe("High");
    expect(rows[0].find(".status-badge").text()).toContain("Pending");

    expect(rows[1].find(".order-code").text()).toBe("PO-2026-0002");
    expect(rows[1].find(".product-name").text()).toBe("CNC Aluminum Housing");
    expect(rows[1].find(".status-badge").text()).toContain("Completed");
  });

  it("renders the empty state when there are no orders", () => {
    const wrapper = mountOrderTable({
      orders: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    });

    expect(wrapper.findAll("tr.order-row")).toHaveLength(0);
    expect(wrapper.find(".empty-title").text()).toBe("No production orders yet");
  });

  it("emits advanceStatus for managers and hides actions for operators", async () => {
    const managerWrapper = mountOrderTable({ canManageOrders: true });
    const startBtn = managerWrapper.find("tr.order-row .action-btn-start");
    expect(startBtn.exists()).toBe(true);
    expect(startBtn.text()).toContain("Start Production");

    await startBtn.trigger("click");
    expect(managerWrapper.emitted("advanceStatus")?.[0]).toEqual([sampleOrders[0]]);

    const operatorWrapper = mountOrderTable({ canManageOrders: false });
    expect(operatorWrapper.find("td.col-actions").exists()).toBe(false);
    expect(operatorWrapper.find(".mobile-card-actions").exists()).toBe(false);
  });

  it("renders mobile order cards with key order details", () => {
    const wrapper = mountOrderTable();
    const cards = wrapper.findAll(".mobile-order-card");

    expect(cards).toHaveLength(2);
    expect(cards[0].text()).toContain("PO-2026-0001");
    expect(cards[0].text()).toContain("Precision Servo Motor");
    expect(cards[0].text()).toContain("250");
  });
});
