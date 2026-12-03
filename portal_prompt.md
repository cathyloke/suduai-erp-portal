# Prompt: Build `suduai-erp-portal` — SuDu AI ERP Production Order Dashboard (Frontend)

Build a clean, enterprise SaaS frontend portal named `suduai-erp-portal` for the **SuDu AI ERP — Production Order Dashboard** using **Vue 3**, **TypeScript**, **Vite**, **Pinia**, **Vue Router**, **Axios**, and **Lucide Icons (`lucide-vue-next`)**.

Focus strictly on a **single-page Production Order Dashboard (`/`) and a Sign In page (`/login`)**—do **not** add side navigation drawers/sidebars, registration ("Create Account") tabs, or demo credential quick-fill boxes.

---

## 1. Tech Stack & Configuration

- **Framework:** Vue 3 with `<script setup lang="ts">` Composition API
- **Language:** TypeScript (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, checked via `vue-tsc --noEmit`)
- **Build Tool:** Vite (`@` alias to `./src`, dev server on port `5173`, `/api` proxy to `http://localhost:4000`)
- **State Management:** Pinia (`auth`, `orders`, `toast` stores)
- **Routing:** Vue Router (`/` dashboard with `requiresAuth: true`, `/login` with `guestOnly: true`, catch-all redirect to `/`)
- **HTTP Client:** Axios
- **Icons:** `lucide-vue-next`
- **Typography:** Google Fonts `Inter` (UI) and `JetBrains Mono` (order codes & priority scores) in `index.html`

### Required `package.json` Scripts

- `dev`: `vite`
- `typecheck`: `vue-tsc --noEmit`
- `build`: `vue-tsc --noEmit && vite build`
- `preview`: `vite preview`

### Environment (`.env.example`)

- `VITE_API_BASE_URL=http://localhost:4000` (if empty, `apiClient` falls back to `/api` for Vite dev proxy)

---

## 2. Backend API Contract

Integrate directly with `suduai-erp-api` (no hardcoded mock data):

- `GET /api/auth/me` → `{ success: true, data: { authEnabled: boolean, user: AuthUser | null } }`
- `POST /api/auth/login` → `{ email, password }` → `{ success: true, data: { user: AuthUser, token: string } }`
- `GET /api/orders` → Query params: `page`, `limit`, `status` (`Pending` | `In Progress` | `Completed`), `priorityLevel` (`LOW` | `MEDIUM` | `HIGH` | `CRITICAL`), `search`, `sortBy` (`createdAt` | `dueDate` | `priorityScore` | `quantity` | `productName`), `sortOrder` (`asc` | `desc`).
  - Response: `data: ProductionOrder[]`, `meta: { pagination: { page, limit, total, totalPages }, summary: { total, pending, inProgress, completed } }`.
- `POST /api/orders` → `{ productName, quantity, dueDate, notes? }` → `201` `{ success: true, data: ProductionOrder }`
- `PATCH /api/orders/:id` → `{ status }` → `200` `{ success: true, data: ProductionOrder }`
- Errors follow `{ success: false, message: string, details?: Array<{ field: string, message: string }> }`.

---

## 3. Architecture & Folder Structure

```text
src/
├── main.ts                      # App bootstrap, Pinia, Router, global 401 handler
├── App.vue                      # <RouterView /> + <ToastContainer />
├── style.css                    # Enterprise design tokens, button primitives, skeleton & spin animations
├── env.d.ts                     # /// <reference types="vite/client" />
├── router/
│   └── index.ts                 # Route definitions & auth initialization guard
├── types/
│   ├── auth.ts                  # AuthUser, LoginPayload, AuthTokenResponse, AuthMeResponse
│   └── order.ts                 # ProductionOrder, OrderStatus, PriorityLevel, pagination, summary, query & payload types
├── services/
│   ├── apiClient.ts             # Axios instance, localStorage Bearer token interceptor, 401 callback, normalizeApiError
│   ├── authService.ts           # login(), getMe()
│   └── orderService.ts          # listOrders(), getOrderById(), createOrder(), updateOrder(), deleteOrder()
├── stores/
│   ├── auth.store.ts            # user, token, authEnabled, canManageOrders (MANAGER), initialize(), login(), logout(), clearSession()
│   ├── orders.store.ts          # orders, summary, pagination, filters, loading, creating, updatingOrderIds, fetchOrders, createOrder, updateOrder, advanceOrderStatus, filter/sort/page actions
│   └── toast.store.ts           # Toast notification queue with auto-dismiss (success, error, info)
├── utils/
│   └── format.ts                # formatQuantity, formatDueDate, getDueDateUrgency, getTodayIsoDate, isValidCalendarDate
├── components/
│   ├── AppTopbar.vue            # Sticky top bar: SuDu AI / Production Orders branding, Refresh, New Order (MANAGER only), user avatar/name/role & Sign Out
│   ├── SummaryCards.vue         # 4 interactive KPI cards (Total, Pending, In Progress, Completed)
│   ├── OrderTable.vue           # Toolbar (search, status/priority/sort selects, reset), table, skeleton, empty/error states, pagination, Edit & status actions (MANAGER only)
│   ├── CreateOrderModal.vue     # Teleport modal with client + server Zod validation
│   ├── EditOrderModal.vue       # Teleport modal for MANAGER to edit Product Name, Quantity, Due Date, Status & Notes
│   ├── StatusBadge.vue          # Semantic pill badge with dot indicator
│   ├── PriorityBadge.vue        # Priority level + rounded score badge
│   └── ToastContainer.vue       # Accessible aria-live toast notifications
└── views/
    ├── DashboardView.vue        # Single-page dashboard assembling Topbar, SummaryCards, OrderTable, CreateOrderModal, EditOrderModal
    └── LoginView.vue            # Clean Sign In page (no registration tab, no demo credential box)
```

---

## 4. Detailed UI & Functional Requirements

### A. Authentication & Routing

- `router.beforeEach` calls `authStore.initialize()` (`GET /api/auth/me`) once on startup.
- Automatically adapts to `authEnabled`: if `false`, `isAuthenticated` and `canManageOrders` are `true` and the dashboard loads directly; if `true`, unauthenticated users are redirected to `/login?redirect=...`, and `canManageOrders` is `true` only for `MANAGER` (`OPERATOR` is read-only: **New Order**, **Edit**, the **Actions** column, and the empty-state create CTA are hidden).
- `apiClient` attaches `Authorization: Bearer <token>` from `localStorage` (`suduai_erp_token`) and triggers a registered `401` handler (for non-`/auth/*` requests) to clear the session, show an error toast, and redirect to `/login`.
- `LoginView.vue` contains **only** Work Email + Password inputs, inline validation, server error alert, and a "Sign In to Dashboard" submit button.

### B. Top Navigation Bar (`AppTopbar.vue`)

- Sticky header (`64px` height, `backdrop-filter: blur(8px)`), centered container (`max-width: 1360px`).
- Left: SuDu AI icon mark + `SuDu AI / Production Orders`.
- Right: `Refresh` button (spinning icon while loading), `New Order` primary button, and (when `authEnabled && user`) user initials avatar, name, role, and `Sign Out` button.
- No sidebar or multi-page navigation links.

### C. Summary KPI Cards (`SummaryCards.vue`)

- 4-column responsive grid (`4 cols` desktop → `2 cols` tablet → `1 col` mobile):
  1. **Total Orders** (`summary.total`)
  2. **Pending Orders** (`summary.pending` + % share)
  3. **In Progress Orders** (`summary.inProgress` + % share)
  4. **Completed Orders** (`summary.completed` + % share)
- Cards are clickable buttons (`aria-pressed`) that filter the table by status and highlight the active card.

### D. Production Order Table (`OrderTable.vue`)

- **Toolbar:**
  - Debounced (`300ms`) search input by Order ID (`PO-YYYY-NNNN`) or Product Name with clear button.
  - Status filter dropdown (`All Statuses`, `Pending`, `In Progress`, `Completed`).
  - Priority filter dropdown (`All Priorities`, `Critical`, `High`, `Medium`, `Low`).
  - Sort preset dropdown (`Due Date: Soonest First`, `Due Date: Latest First`, `Priority: Highest First`, `Priority: Lowest First`, `Quantity: High to Low`, `Created: Newest First`).
  - Conditional `Reset` button when any filter/search is active.
- **Table Columns:**
  - **Order ID** (monospace badge)
  - **Product Name** (with truncated optional `notes` subtitle)
  - **Quantity** (formatted with `Intl.NumberFormat('en-US')` + `units`)
  - **Status** (`StatusBadge`)
  - **Due Date** (formatted `MMM D, YYYY` in UTC + urgency label: `Xd overdue`, `Due today`, `In Xd`, or `Delivered`)
  - **Priority** (`PriorityBadge` showing `Critical`/`High`/`Medium`/`Low` + score `0–100`)
  - **Actions** (shown only when `canManageOrders` is `true`: **Edit** button opening `EditOrderModal` + one-click progression button `Pending` → **Start Production** → `In Progress` → **Mark Completed** → `Completed` showing **Done** pill; per-row `updatingOrderIds` spinner prevents duplicate clicks)
- **Sortable Column Headers:** Quantity, Due Date, and Priority headers toggle ascending/descending sort with `aria-sort`.
- **States:** 5-row skeleton loader on initial load, dimmed opacity on refresh, contextual empty states (with Clear Filters or Create Production Order CTA), retryable error alert banner, and pagination footer (`10` / `20` / `50` rows per page + page buttons).

### E. Create & Edit Production Order Modals (`CreateOrderModal.vue` & `EditOrderModal.vue`)

- Teleported modals (`role="dialog"`, `aria-modal="true"`, Escape-to-close, backdrop-click-to-close, auto-focus on Product Name).
- Fields:
  - **Product Name** (required, trimmed, max 255 chars)
  - **Quantity (Units)** (required, positive integer `1..1,000,000,000`)
  - **Due Date** (required, `type="date"`, defaults to today on create, validated as real `YYYY-MM-DD` calendar date)
  - **Status** (`EditOrderModal` only: `Pending`, `In Progress`, `Completed`)
  - **Production Notes** (optional, max 2000 chars)
- Maps backend `details[]` field errors directly onto form fields, disables inputs/buttons while `submitting` to prevent duplicate submissions, refreshes orders on success, and triggers toast notifications.

---

## 5. Verification

Run `npm run build` (`vue-tsc --noEmit && vite build`) and ensure zero TypeScript or Vite bundling errors.
