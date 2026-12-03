<script setup lang="ts">
import { computed } from "vue";
import type { OrderStatus } from "@/types/order";

const props = defineProps<{
  status: OrderStatus;
}>();

const variantClass = computed(() => {
  switch (props.status) {
    case "Pending":
      return "status-pending";
    case "In Progress":
      return "status-progress";
    case "Completed":
      return "status-completed";
    default:
      return "";
  }
});
</script>

<template>
  <span class="status-badge" :class="variantClass">
    <span class="status-dot" aria-hidden="true" />
    <span>{{ status }}</span>
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-pending {
  background: var(--pending-bg);
  color: var(--pending-text);
  border-color: var(--pending-border);
}

.status-pending .status-dot {
  background: var(--pending-dot);
}

.status-progress {
  background: var(--progress-bg);
  color: var(--progress-text);
  border-color: var(--progress-border);
}

.status-progress .status-dot {
  background: var(--progress-dot);
}

.status-completed {
  background: var(--completed-bg);
  color: var(--completed-text);
  border-color: var(--completed-border);
}

.status-completed .status-dot {
  background: var(--completed-dot);
}
</style>
