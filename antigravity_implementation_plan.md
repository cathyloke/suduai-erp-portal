# Implementation Plan — SuDu AI ERP Production Order Dashboard (`suduai-erp-portal`)

## 1. Objective & Architectural Principles

Build a clean, enterprise SaaS frontend portal for the **SuDu AI ERP — Production Order Dashboard** using **Vue 3** (`<script setup lang="ts">`), **TypeScript (`strict: true`)**, **Vite**, **Pinia**, **Vue Router**, **Axios**, and **Lucide Icons (`lucide-vue-next`)**, integrated directly with `suduai-erp-api`.

Core architectural principles:

- **Focused Single-Page Experience:** Provide only the Production Order Dashboard (`/`) and Sign In (`/login`) without side navigation drawers, registration tabs, or demo credential boxes.
- **Strict Layer Separation:** Separate HTTP transport (`services`), reactive state (`stores`), formatting helpers (`utils`), reusable UI (`components`), and page orchestration (`views`).
- **Contract-First Integration:** Align all TypeScript interfaces and error handling directly with `suduai-erp-api`'s `{ success, data, meta }` and `{ success: false, message, details[] }` payloads.

---

## 2. Folder & Module Breakdown

```text
suduai-erp-portal/
├── .env.example                 # VITE_API_BASE_URL template
├── index.html                   # Inter & JetBrains Mono fonts + app title
├── vite.config.ts               # @ alias to ./src + /api proxy to http://localhost:4000
├── tsconfig.json                # Strict TypeScript project references
└── src/
    ├── main.ts                  # Bootstrap Pinia, Router, and global 401 handler
    ├── App.vue                  # <RouterView /> + <ToastContainer />
    ├── style.css                # Design tokens, button primitives, skeleton & spin animations
    ├── router/
    │   └── index.ts             # / (requiresAuth) & /login (guestOnly) + auth init guard
    ├── types/
    │   ├── auth.ts              # AuthUser, LoginPayload, AuthTokenResponse, AuthMeResponse
    │   └── order.ts             # ProductionOrder, OrderStatus, PriorityLevel, query & summary types
    ├── services/
    │   ├── apiClient.ts         # Axios instance, Bearer token interceptor, normalizeApiError
    │   ├── authService.ts       # login(), getMe()
    │   └── orderService.ts      # listOrders(), getOrderById(), createOrder(), updateOrder(), deleteOrder()
    ├── stores/
    │   ├── auth.store.ts        # user, token, authEnabled, canManageOrders (MANAGER), login/logout
    │   ├── orders.store.ts      # orders, summary, pagination, filters, loading, mutation actions
    │   └── toast.store.ts       # Auto-dismissing success/error/info notification queue
    ├── utils/
    │   └── format.ts            # formatQuantity, formatDueDate, getDueDateUrgency, calendar date helpers
    ├── components/
    │   ├── AppTopbar.vue        # Sticky top bar: branding, Refresh, New Order, user menu & Sign Out
    │   ├── SummaryCards.vue     # 4 clickable KPI cards (Total, Pending, In Progress, Completed)
    │   ├── OrderTable.vue       # Search, filters, sort controls, table, skeleton/empty/error states, pagination
    │   ├── CreateOrderModal.vue # Accessible modal form with client + server Zod field error mapping
    │   ├── EditOrderModal.vue   # Accessible modal for MANAGER to edit order details & status
    │   ├── StatusBadge.vue      # Semantic order status pill
    │   ├── PriorityBadge.vue    # AI priority level & score badge
    │   └── ToastContainer.vue   # Accessible aria-live toast stack
    └── views/
        ├── DashboardView.vue    # Assembles Topbar, SummaryCards, OrderTable, and Create/Edit modals
        └── LoginView.vue        # Work Email + Password sign-in view
```

---

## 3. Core Design & Integration Plan

### A. Authentication, RBAC & Routing (`auth.store.ts` & `router/index.ts`)

- On initial navigation, `router.beforeEach` runs `authStore.initialize()` (`GET /api/auth/me`) to detect whether backend JWT auth (`ENABLE_AUTH`) is enabled.
- When `authEnabled` is `false`, grant dashboard and management access directly; when `true`, redirect unauthenticated users to `/login?redirect=...`.
- Compute `canManageOrders` from `user.role === 'MANAGER'`; `OPERATOR` accounts see a read-only dashboard (**New Order**, **Edit**, **Actions** column, and empty-state create CTA hidden).
- Register a global `401` handler on `apiClient` (excluding `/auth/*` requests) to clear the session, display a toast, and redirect to `/login`.

### B. Dashboard State & Server-Side Queries (`orders.store.ts` & `orderService.ts`)

- Keep `orders`, `summary`, `pagination`, `filters` (`search`, `status`, `priorityLevel`, `sortBy`, `sortOrder`, `page`, `limit`), `loading`, `creating`, and per-row `updatingOrderIds` in Pinia.
- Wire `SummaryCards.vue` to `meta.summary` (`total`, `pending`, `inProgress`, `completed`) with click-to-filter support (`aria-pressed`).
- Debounce search input (`300ms`) in `OrderTable.vue` and support sortable headers (`Quantity`, `Due Date`, `Priority`) plus server-side pagination (`10` / `20` / `50`).

### C. Modals, Validation & Status Progression (`CreateOrderModal.vue` & `EditOrderModal.vue`)

- Build accessible Teleport modals (`role="dialog"`, `aria-modal="true"`, Escape-to-close, initial focus on `Product Name`).
- Validate `productName` (1–255 chars), `quantity` (positive integer `1..1,000,000,000`), `dueDate` (`YYYY-MM-DD` valid calendar date), and optional `notes` (max 2000 chars).
- Map backend `details[]` validation errors directly onto form fields, guard against duplicate submissions while `submitting`, and refresh orders + show toast feedback on completion.
- Support one-click status progression (`Pending → In Progress → Completed`) in `OrderTable.vue` and full field editing in `EditOrderModal.vue` for `MANAGER` users.

---

## 4. Verification Gate

- Run `npm run typecheck` (`vue-tsc --noEmit`) and `npm run build` (`vue-tsc --noEmit && vite build`) and confirm zero TypeScript or Vite bundling errors.
