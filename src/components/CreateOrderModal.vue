<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { AlertCircle, Loader2, X } from "lucide-vue-next";
import type { ApiErrorDetail, CreateOrderPayload } from "@/types/order";
import { getTodayIsoDate, isValidCalendarDate } from "@/utils/format";

const props = defineProps<{
  open: boolean;
  submitting: boolean;
  serverError: string | null;
  serverFieldErrors: ApiErrorDetail[];
}>();

const emit = defineEmits<{
  close: [];
  submit: [payload: CreateOrderPayload];
}>();

const productNameInput = ref<HTMLInputElement | null>(null);

const form = reactive({
  productName: "",
  quantity: "" as string | number,
  dueDate: getTodayIsoDate(),
  notes: "",
});

const touched = reactive({
  productName: false,
  quantity: false,
  dueDate: false,
  notes: false,
});

const errors = reactive<
  Record<"productName" | "quantity" | "dueDate" | "notes", string>
>({
  productName: "",
  quantity: "",
  dueDate: "",
  notes: "",
});

const resetForm = (): void => {
  form.productName = "";
  form.quantity = "";
  form.dueDate = getTodayIsoDate();
  form.notes = "";

  touched.productName = false;
  touched.quantity = false;
  touched.dueDate = false;
  touched.notes = false;

  errors.productName = "";
  errors.quantity = "";
  errors.dueDate = "";
  errors.notes = "";
};

const validateField = (
  field: "productName" | "quantity" | "dueDate" | "notes",
): boolean => {
  if (field === "productName") {
    const trimmed = form.productName.trim();
    if (!trimmed) {
      errors.productName = "Product name is required.";
      return false;
    }
    if (trimmed.length > 255) {
      errors.productName = "Product name must be 255 characters or fewer.";
      return false;
    }
    errors.productName = "";
    return true;
  }

  if (field === "quantity") {
    const raw = String(form.quantity ?? "").trim();
    if (!raw) {
      errors.quantity = "Quantity is required.";
      return false;
    }
    if (!/^\d+$/.test(raw)) {
      errors.quantity = "Quantity must be a positive whole number.";
      return false;
    }
    const num = Number(raw);
    if (!Number.isSafeInteger(num) || num <= 0) {
      errors.quantity = "Quantity must be greater than 0.";
      return false;
    }
    if (num > 1_000_000_000) {
      errors.quantity = "Quantity cannot exceed 1,000,000,000.";
      return false;
    }
    errors.quantity = "";
    return true;
  }

  if (field === "dueDate") {
    const raw = form.dueDate.trim();
    if (!raw) {
      errors.dueDate = "Due date is required.";
      return false;
    }
    if (!isValidCalendarDate(raw)) {
      errors.dueDate = "Please enter a valid calendar date (YYYY-MM-DD).";
      return false;
    }
    errors.dueDate = "";
    return true;
  }

  if (field === "notes") {
    if (form.notes.trim().length > 2000) {
      errors.notes = "Notes must be 2,000 characters or fewer.";
      return false;
    }
    errors.notes = "";
    return true;
  }

  return true;
};

const validateAll = (): boolean => {
  touched.productName = true;
  touched.quantity = true;
  touched.dueDate = true;
  touched.notes = true;

  const v1 = validateField("productName");
  const v2 = validateField("quantity");
  const v3 = validateField("dueDate");
  const v4 = validateField("notes");

  return v1 && v2 && v3 && v4;
};

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      resetForm();
      await nextTick();
      productNameInput.value?.focus();
    }
  },
);

watch(
  () => props.serverFieldErrors,
  (details) => {
    for (const detail of details) {
      if (detail.field === "productName") errors.productName = detail.message;
      if (detail.field === "quantity") errors.quantity = detail.message;
      if (detail.field === "dueDate") errors.dueDate = detail.message;
      if (detail.field === "notes") errors.notes = detail.message;
    }
  },
);

const handleBlur = (
  field: "productName" | "quantity" | "dueDate" | "notes",
): void => {
  touched[field] = true;
  validateField(field);
};

const handleInput = (
  field: "productName" | "quantity" | "dueDate" | "notes",
): void => {
  if (touched[field]) {
    validateField(field);
  }
};

const handleSubmit = (): void => {
  if (props.submitting) return;
  if (!validateAll()) return;

  const trimmedNotes = form.notes.trim();
  emit("submit", {
    productName: form.productName.trim(),
    quantity: Number(String(form.quantity ?? "").trim()),
    dueDate: form.dueDate.trim(),
    notes: trimmedNotes ? trimmedNotes : null,
  });
};

const handleClose = (): void => {
  if (props.submitting) return;
  emit("close");
};

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === "Escape" && props.open) {
    handleClose();
  }
};

onMounted(() => window.addEventListener("keydown", handleKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKeydown));
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="modal-overlay"
        role="presentation"
        @click.self="handleClose"
      >
        <div
          class="modal-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-order-title"
          aria-describedby="create-order-desc"
        >
          <div class="modal-header">
            <div>
              <h2 id="create-order-title" class="modal-title">
                Create Production Order
              </h2>
              <p id="create-order-desc" class="modal-subtitle">
                Order ID and AI priority score will be generated automatically.
              </p>
            </div>
            <button
              type="button"
              class="modal-close"
              aria-label="Close modal"
              :disabled="submitting"
              @click="handleClose"
            >
              <X :size="18" />
            </button>
          </div>

          <form class="modal-form" novalidate @submit.prevent="handleSubmit">
            <div v-if="serverError" class="form-alert" role="alert">
              <AlertCircle :size="16" aria-hidden="true" />
              <span>{{ serverError }}</span>
            </div>

            <div class="form-group">
              <label for="order-product-name" class="form-label">
                Product Name
                <span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="order-product-name"
                ref="productNameInput"
                v-model="form.productName"
                type="text"
                class="form-input"
                :class="{ 'form-input-error': errors.productName }"
                placeholder="e.g. CNC Machined Aluminum Housing"
                maxlength="255"
                required
                :aria-invalid="Boolean(errors.productName)"
                :aria-describedby="
                  errors.productName ? 'err-product-name' : undefined
                "
                :disabled="submitting"
                @blur="handleBlur('productName')"
                @input="handleInput('productName')"
              />
              <p
                v-if="errors.productName"
                id="err-product-name"
                class="field-error"
              >
                {{ errors.productName }}
              </p>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="order-quantity" class="form-label">
                  Quantity (Units)
                  <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="order-quantity"
                  v-model="form.quantity"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max="1000000000"
                  step="1"
                  class="form-input"
                  :class="{ 'form-input-error': errors.quantity }"
                  placeholder="e.g. 500"
                  required
                  :aria-invalid="Boolean(errors.quantity)"
                  :aria-describedby="
                    errors.quantity ? 'err-quantity' : undefined
                  "
                  :disabled="submitting"
                  @blur="handleBlur('quantity')"
                  @input="handleInput('quantity')"
                />
                <p v-if="errors.quantity" id="err-quantity" class="field-error">
                  {{ errors.quantity }}
                </p>
              </div>

              <div class="form-group">
                <label for="order-due-date" class="form-label">
                  Due Date
                  <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="order-due-date"
                  v-model="form.dueDate"
                  type="date"
                  class="form-input"
                  :class="{ 'form-input-error': errors.dueDate }"
                  required
                  :aria-invalid="Boolean(errors.dueDate)"
                  :aria-describedby="
                    errors.dueDate ? 'err-due-date' : undefined
                  "
                  :disabled="submitting"
                  @blur="handleBlur('dueDate')"
                  @input="handleInput('dueDate')"
                />
                <p v-if="errors.dueDate" id="err-due-date" class="field-error">
                  {{ errors.dueDate }}
                </p>
              </div>
            </div>

            <div class="form-group">
              <label for="order-notes" class="form-label">
                Production Notes <span class="optional-tag">(Optional)</span>
              </label>
              <textarea
                id="order-notes"
                v-model="form.notes"
                rows="3"
                class="form-textarea"
                :class="{ 'form-input-error': errors.notes }"
                placeholder="Add QA specifications, material batch, or shop-floor instructions..."
                maxlength="2000"
                :disabled="submitting"
                @blur="handleBlur('notes')"
                @input="handleInput('notes')"
              />
              <p v-if="errors.notes" class="field-error">{{ errors.notes }}</p>
            </div>

            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-secondary"
                :disabled="submitting"
                @click="handleClose"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="submitting"
              >
                <Loader2
                  v-if="submitting"
                  :size="15"
                  class="animate-spin"
                  aria-hidden="true"
                />
                <span>{{
                  submitting ? "Creating Order..." : "Create Order"
                }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-dialog {
  width: 100%;
  max-width: 520px;
  background: var(--bg-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.modal-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.modal-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.modal-subtitle {
  margin-top: 3px;
  font-size: 13px;
  color: var(--text-muted);
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-close:hover:not(:disabled) {
  background: var(--bg-surface-hover);
  color: var(--text-primary);
}

.modal-form {
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-alert {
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

.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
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

.required-mark {
  color: var(--danger-solid);
}

.optional-tag {
  font-weight: 400;
  color: var(--text-muted);
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  font-size: 13.5px;
  color: var(--text-primary);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.form-input {
  height: 40px;
}

.form-textarea {
  resize: vertical;
  min-height: 78px;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--brand-600);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
}

.form-input-error {
  border-color: var(--danger-solid);
}

.form-input-error:focus {
  border-color: var(--danger-solid);
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.14);
}

.field-error {
  font-size: 12px;
  font-weight: 500;
  color: var(--danger-text);
}

.modal-footer {
  margin-top: 6px;
  padding-top: 16px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.18s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@media (max-width: 560px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
