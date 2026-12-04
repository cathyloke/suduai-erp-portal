<script setup lang="ts">
import { computed } from "vue";
import { Cpu, LogOut, Plus, RefreshCw } from "lucide-vue-next";
import type { AuthUser } from "@/types/auth";

const props = defineProps<{
  user: AuthUser | null;
  authEnabled: boolean;
  canManageOrders: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  createOrder: [];
  refresh: [];
  logout: [];
}>();

const userInitials = computed(() => {
  if (!props.user?.name) return "OP";
  return props.user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
});
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">
            <Cpu :size="19" />
          </div>
          <div class="brand-text">
            <span class="brand-name">SuDu AI ERP</span>
            <span class="brand-divider" aria-hidden="true">/</span>
            <h1 class="page-title">Production Orders</h1>
          </div>
        </div>
      </div>

      <div class="topbar-right">
        <button
          type="button"
          class="btn btn-secondary btn-icon-responsive"
          :disabled="loading"
          title="Refresh orders"
          @click="emit('refresh')"
        >
          <RefreshCw
            :size="15"
            :class="{ 'animate-spin': loading }"
            aria-hidden="true"
          />
          <span class="btn-label">Refresh</span>
        </button>

        <button
          v-if="canManageOrders"
          type="button"
          class="btn btn-primary"
          @click="emit('createOrder')"
        >
          <Plus :size="16" aria-hidden="true" />
          <span>New Order</span>
        </button>

        <div v-if="authEnabled && user" class="user-menu">
          <div class="user-avatar" :title="`${user.name} (${user.role})`">
            {{ userInitials }}
          </div>
          <div class="user-meta">
            <span class="user-name">{{ user.name }}</span>
            <span class="user-role">{{ user.role }}</span>
          </div>
          <button
            type="button"
            class="logout-btn"
            aria-label="Sign out"
            title="Sign out"
            @click="emit('logout')"
          >
            <LogOut :size="16" />
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--topbar-height);
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border-subtle);
}

.topbar-inner {
  width: 100%;
  max-width: 1360px;
  height: 100%;
  margin: 0 auto;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(79, 70, 229, 0.28);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.brand-name {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.brand-divider {
  color: var(--border-strong);
  font-weight: 400;
}

.page-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-left: 12px;
  margin-left: 4px;
  border-left: 1px solid var(--border-subtle);
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-full);
  background: var(--brand-50);
  color: var(--brand-700);
  border: 1px solid var(--brand-100);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-role {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-muted);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.logout-btn:hover {
  background: var(--danger-bg);
  color: var(--danger-text);
}

@media (max-width: 1024px) {
  .topbar-inner {
    padding: 0 18px;
  }
}

@media (max-width: 768px) {
  .brand-divider,
  .page-title,
  .user-meta,
  .btn-icon-responsive .btn-label {
    display: none;
  }

  .btn-icon-responsive {
    padding: 0 10px;
  }

  .user-menu {
    padding-left: 8px;
    margin-left: 0;
  }
}

@media (max-width: 480px) {
  .topbar-inner {
    padding: 0 12px;
    gap: 8px;
  }

  .topbar-actions {
    gap: 6px;
  }
}
</style>
