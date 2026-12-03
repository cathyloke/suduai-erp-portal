import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  getStoredToken,
  normalizeApiError,
  setStoredToken,
} from "@/services/apiClient";
import { authService } from "@/services/authService";
import type { AuthUser, LoginPayload } from "@/types/auth";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<AuthUser | null>(null);
  const token = ref<string | null>(getStoredToken());
  const authEnabled = ref<boolean>(true);
  const initialized = ref<boolean>(false);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed<boolean>(() => {
    if (!authEnabled.value) return true;
    return Boolean(token.value && user.value);
  });

  const canManageOrders = computed<boolean>(() => {
    if (!authEnabled.value) return true;
    return user.value?.role === "MANAGER";
  });

  const clearSession = (): void => {
    token.value = null;
    user.value = null;
    setStoredToken(null);
  };

  const initialize = async (): Promise<void> => {
    if (initialized.value) return;
    loading.value = true;
    error.value = null;

    try {
      const response = await authService.getMe();
      authEnabled.value = response.data.authEnabled;
      user.value = response.data.user;
    } catch (err) {
      const normalized = normalizeApiError(err);
      if (normalized.status === 401) {
        authEnabled.value = true;
        clearSession();
      } else {
        error.value = normalized.message;
      }
    } finally {
      initialized.value = true;
      loading.value = false;
    }
  };

  const login = async (payload: LoginPayload): Promise<boolean> => {
    loading.value = true;
    error.value = null;

    try {
      const response = await authService.login(payload);
      token.value = response.data.token;
      user.value = response.data.user;
      authEnabled.value = true;
      initialized.value = true;
      setStoredToken(response.data.token);
      return true;
    } catch (err) {
      const normalized = normalizeApiError(err);
      error.value = normalized.message;
      return false;
    } finally {
      loading.value = false;
    }
  };

  const logout = (): void => {
    clearSession();
    error.value = null;
  };

  return {
    user,
    token,
    authEnabled,
    initialized,
    loading,
    error,
    isAuthenticated,
    canManageOrders,
    initialize,
    login,
    logout,
    clearSession,
  };
});
