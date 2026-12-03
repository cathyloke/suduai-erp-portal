<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { AlertCircle, Cpu, Loader2 } from "lucide-vue-next";
import { useAuthStore } from "@/stores/auth.store";
import { useToastStore } from "@/stores/toast.store";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const toastStore = useToastStore();

const form = reactive({
  email: "",
  password: "",
});
const validationError = ref<string | null>(null);

const handleSubmit = async (): Promise<void> => {
  validationError.value = null;

  if (!form.email.trim()) {
    validationError.value = "Email address is required.";
    return;
  }

  if (!form.password) {
    validationError.value = "Password is required.";
    return;
  }

  const ok = await authStore.login({
    email: form.email.trim(),
    password: form.password,
  });

  if (ok) {
    toastStore.success(
      "Welcome back",
      `Signed in as ${authStore.user?.name ?? form.email}`,
    );
    const redirect =
      typeof route.query.redirect === "string" ? route.query.redirect : "/";
    await router.replace(redirect);
  }
};
</script>

<template>
  <main class="auth-page">
    <div class="auth-card">
      <div class="auth-brand">
        <div class="brand-mark" aria-hidden="true">
          <Cpu :size="22" />
        </div>
        <div>
          <h1 class="brand-title">SuDu AI ERP</h1>
          <p class="brand-subtitle">Production Order Management Portal</p>
        </div>
      </div>

      <form class="auth-form" novalidate @submit.prevent="handleSubmit">
        <div
          v-if="validationError || authStore.error"
          class="auth-alert"
          role="alert"
        >
          <AlertCircle :size="16" aria-hidden="true" />
          <span>{{ validationError || authStore.error }}</span>
        </div>

        <div class="form-group">
          <label for="auth-email" class="form-label">Work Email</label>
          <input
            id="auth-email"
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="manager@sudu.ai"
            autocomplete="email"
            :disabled="authStore.loading"
          />
        </div>

        <div class="form-group">
          <label for="auth-password" class="form-label">Password</label>
          <input
            id="auth-password"
            v-model="form.password"
            type="password"
            class="form-input"
            placeholder="Enter your password"
            autocomplete="current-password"
            :disabled="authStore.loading"
          />
        </div>

        <button
          type="submit"
          class="btn btn-primary submit-btn"
          :disabled="authStore.loading"
        >
          <Loader2
            v-if="authStore.loading"
            :size="16"
            class="animate-spin"
            aria-hidden="true"
          />
          <span>{{
            authStore.loading ? "Signing In..." : "Sign In to Dashboard"
          }}</span>
        </button>
      </form>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background:
    radial-gradient(
      circle at top right,
      rgba(99, 102, 241, 0.12),
      transparent 45%
    ),
    var(--bg-canvas);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 30px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.28);
}

.brand-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.brand-subtitle {
  font-size: 12.5px;
  color: var(--text-muted);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.auth-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger-text);
  font-size: 13px;
  font-weight: 500;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.form-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font-size: 13.5px;
  color: var(--text-primary);
}

.form-input:focus {
  outline: none;
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
}

.submit-btn {
  width: 100%;
  height: 42px;
  margin-top: 4px;
}
</style>
