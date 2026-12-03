<script setup lang="ts">
import { CheckCircle2, AlertCircle, Info, X } from "lucide-vue-next";
import { useToastStore } from "@/stores/toast.store";

const toastStore = useToastStore();
</script>

<template>
  <div class="toast-region" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toastStore.items"
        :key="toast.id"
        class="toast-card"
        :class="`toast-${toast.variant}`"
        role="status"
      >
        <div class="toast-icon" aria-hidden="true">
          <CheckCircle2 v-if="toast.variant === 'success'" :size="18" />
          <AlertCircle v-else-if="toast.variant === 'error'" :size="18" />
          <Info v-else :size="18" />
        </div>
        <div class="toast-body">
          <p class="toast-title">{{ toast.title }}</p>
          <p v-if="toast.message" class="toast-message">{{ toast.message }}</p>
        </div>
        <button
          type="button"
          class="toast-close"
          aria-label="Dismiss notification"
          @click="toastStore.dismiss(toast.id)"
        >
          <X :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-region {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}

.toast-card {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
}

.toast-success {
  border-left: 4px solid var(--completed-dot);
}
.toast-success .toast-icon {
  color: var(--completed-text);
}

.toast-error {
  border-left: 4px solid var(--danger-solid);
}
.toast-error .toast-icon {
  color: var(--danger-text);
}

.toast-info {
  border-left: 4px solid var(--brand-600);
}
.toast-info .toast-icon {
  color: var(--brand-600);
}

.toast-icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.toast-body {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.toast-message {
  margin-top: 2px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.toast-close {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-muted);
}

.toast-close:hover {
  background: var(--bg-surface-hover);
  color: var(--text-primary);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(18px);
}
</style>
