<script setup lang="ts">
import { computed } from "vue";
import type { PriorityLevel } from "@/types/order";

const props = defineProps<{
  level: PriorityLevel;
  score: number;
}>();

const label = computed(() => {
  switch (props.level) {
    case "CRITICAL":
      return "Critical";
    case "HIGH":
      return "High";
    case "MEDIUM":
      return "Medium";
    case "LOW":
      return "Low";
    default:
      return props.level;
  }
});

const levelClass = computed(() => `priority-${props.level.toLowerCase()}`);
</script>

<template>
  <span
    class="priority-badge"
    :class="levelClass"
    :title="`AI Priority Score: ${score.toFixed(1)} / 100`"
  >
    <span class="priority-label">{{ label }}</span>
    <span class="priority-score">{{ Math.round(score) }}</span>
  </span>
</template>

<style scoped>
.priority-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
  border: 1px solid transparent;
}

.priority-score {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  opacity: 0.85;
  padding-left: 5px;
  border-left: 1px solid currentColor;
}

.priority-critical {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.priority-high {
  background: #fff7ed;
  color: #c2410c;
  border-color: #fed7aa;
}

.priority-medium {
  background: #f0f9ff;
  color: #0369a1;
  border-color: #bae6fd;
}

.priority-low {
  background: #f8fafc;
  color: #475569;
  border-color: #e2e8f0;
}
</style>
