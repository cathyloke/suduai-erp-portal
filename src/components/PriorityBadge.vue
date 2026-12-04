<script setup lang="ts">
import { computed, ref } from "vue";
import { Info } from "lucide-vue-next";
import type { PriorityBreakdown, PriorityLevel } from "@/types/order";

const props = defineProps<{
  level: PriorityLevel;
  score: number;
  breakdown?: PriorityBreakdown;
}>();

const badgeRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const placeBelow = ref(false);
const tooltipStyle = ref<Record<string, string>>({});

const tooltipText = computed(() => {
  const base = `AI Priority Score: ${props.score.toFixed(1)} / 100`;
  return props.breakdown?.reason ? `${base} — ${props.breakdown.reason}` : base;
});

const updatePosition = (): void => {
  const el = badgeRef.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const showBelow = rect.top < 110;
  placeBelow.value = showBelow;

  const centerX = Math.min(
    window.innerWidth - 155,
    Math.max(155, rect.left + rect.width / 2),
  );

  tooltipStyle.value = showBelow
    ? {
        left: `${centerX}px`,
        top: `${rect.bottom + 8}px`,
      }
    : {
        left: `${centerX}px`,
        top: `${rect.top - 8}px`,
      };
};

const showTooltip = (): void => {
  updatePosition();
  isOpen.value = true;
};

const hideTooltip = (): void => {
  isOpen.value = false;
};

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
    ref="badgeRef"
    class="priority-badge"
    :class="levelClass"
    tabindex="0"
    :aria-label="tooltipText"
    @mouseenter="showTooltip"
    @mouseleave="hideTooltip"
    @focusin="showTooltip"
    @focusout="hideTooltip"
  >
    <span class="priority-label">{{ label }}</span>
    <span class="priority-score">{{ Math.round(score) }}</span>
    <Info :size="12" class="priority-info-icon" aria-hidden="true" />

    <span
      role="tooltip"
      class="priority-tooltip"
      :class="{
        'is-open': isOpen,
        'place-below': placeBelow,
      }"
      :style="tooltipStyle"
    >
      <span class="tooltip-header">
        AI Priority Score: <strong>{{ score.toFixed(1) }} / 100</strong>
      </span>
      <span v-if="breakdown?.reason" class="tooltip-reason">
        {{ breakdown.reason }}
      </span>
    </span>
  </span>
</template>

<style scoped>
.priority-badge {
  position: relative;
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
  cursor: help;
}

.priority-score {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  opacity: 0.85;
  padding-left: 5px;
  border-left: 1px solid currentColor;
}

.priority-info-icon {
  opacity: 0.65;
  flex-shrink: 0;
  transition: opacity 0.15s ease;
}

.priority-badge:hover .priority-info-icon,
.priority-badge:focus-visible .priority-info-icon {
  opacity: 1;
}

.priority-tooltip {
  position: fixed;
  transform: translate(-50%, -100%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 220px;
  max-width: 290px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #0f172a;
  color: #f8fafc;
  font-size: 11.5px;
  font-weight: 400;
  line-height: 1.4;
  white-space: normal;
  text-align: left;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.35);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.15s ease,
    visibility 0.15s ease;
}

.priority-tooltip.place-below {
  transform: translate(-50%, 0);
}

.priority-tooltip::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 5px;
  border-style: solid;
  border-color: #0f172a transparent transparent transparent;
}

.priority-tooltip.place-below::after {
  top: auto;
  bottom: 100%;
  border-color: transparent transparent #0f172a transparent;
}

.priority-tooltip.is-open {
  opacity: 1;
  visibility: visible;
}

.tooltip-header {
  font-weight: 600;
  color: #ffffff;
}

.tooltip-reason {
  color: #cbd5e1;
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
