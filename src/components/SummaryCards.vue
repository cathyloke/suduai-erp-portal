<script setup lang="ts">
import { computed } from "vue";
import { CheckCircle2, Clock, Factory, Layers } from "lucide-vue-next";
import type { OrderStatus, OrderSummaryMeta } from "@/types/order";

const props = defineProps<{
  summary: OrderSummaryMeta;
  activeStatus: OrderStatus | "";
  loading: boolean;
}>();

const emit = defineEmits<{
  selectStatus: [status: OrderStatus | ""];
}>();

const shareOfTotal = (value: number): string => {
  if (props.summary.total === 0) return "0%";
  return `${Math.round((value / props.summary.total) * 100)}%`;
};

const cards = computed(() => [
  {
    key: "total",
    label: "Total Orders",
    value: props.summary.total,
    helper: "All tracked production runs",
    status: "" as OrderStatus | "",
    tone: "neutral",
    icon: Layers,
  },
  {
    key: "pending",
    label: "Pending Orders",
    value: props.summary.pending,
    helper: `${shareOfTotal(props.summary.pending)} awaiting floor start`,
    status: "Pending" as OrderStatus,
    tone: "pending",
    icon: Clock,
  },
  {
    key: "inProgress",
    label: "In Progress Orders",
    value: props.summary.inProgress,
    helper: `${shareOfTotal(props.summary.inProgress)} actively manufacturing`,
    status: "In Progress" as OrderStatus,
    tone: "progress",
    icon: Factory,
  },
  {
    key: "completed",
    label: "Completed Orders",
    value: props.summary.completed,
    helper: `${shareOfTotal(props.summary.completed)} completion rate`,
    status: "Completed" as OrderStatus,
    tone: "completed",
    icon: CheckCircle2,
  },
]);
</script>

<template>
  <section
    class="summary-grid"
    aria-label="Production order summary statistics"
  >
    <button
      v-for="card in cards"
      :key="card.key"
      type="button"
      class="summary-card"
      :class="[
        `tone-${card.tone}`,
        { 'summary-card-active': activeStatus === card.status },
      ]"
      :aria-pressed="activeStatus === card.status"
      @click="emit('selectStatus', card.status)"
    >
      <div class="card-top">
        <span class="card-label">{{ card.label }}</span>
        <span class="card-icon-wrap" aria-hidden="true">
          <component :is="card.icon" :size="18" />
        </span>
      </div>

      <div class="card-value-wrap">
        <span
          v-if="loading && summary.total === 0"
          class="skeleton value-skeleton"
        />
        <span v-else class="card-value">{{ card.value.toLocaleString() }}</span>
      </div>

      <span class="card-helper">{{ card.helper }}</span>
    </button>
  </section>
</template>

<style scoped>
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 18px 20px;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-xs);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;
}

.summary-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

.summary-card-active {
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.card-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.card-icon-wrap {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tone-neutral .card-icon-wrap {
  background: var(--brand-50);
  color: var(--brand-600);
}

.tone-pending .card-icon-wrap {
  background: var(--pending-bg);
  color: var(--pending-text);
}

.tone-progress .card-icon-wrap {
  background: var(--progress-bg);
  color: var(--progress-text);
}

.tone-completed .card-icon-wrap {
  background: var(--completed-bg);
  color: var(--completed-text);
}

.card-value-wrap {
  margin-top: 12px;
  min-height: 36px;
  display: flex;
  align-items: center;
}

.card-value {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.value-skeleton {
  display: inline-block;
  width: 56px;
  height: 30px;
}

.card-helper {
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 1180px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .summary-card {
    padding: 13px 14px;
  }

  .card-label {
    font-size: 11.5px;
  }

  .card-icon-wrap {
    width: 28px;
    height: 28px;
    border-radius: 7px;
  }

  .card-value-wrap {
    margin-top: 8px;
    min-height: 26px;
  }

  .card-value {
    font-size: 20px;
  }

  .card-helper {
    margin-top: 4px;
    font-size: 10.5px;
  }
}
</style>
