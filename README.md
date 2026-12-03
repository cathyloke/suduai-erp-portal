# SuDu AI ERP — Production Order Dashboard (`suduai-erp-portal`)

Frontend web portal for the **SuDu AI Production Order Dashboard**. Built with **Vue 3**, **TypeScript**, **Vite**, **Pinia**, **Vue Router**, and **Axios**, integrated directly with the `suduai-erp-api` backend.

---

## Features

- **Focused Single-Page Dashboard & Login:** Clean top navigation bar with SuDu AI branding, quick actions, and user menu—keeping the experience focused exclusively on Production Order management and authentication (`/login`) without unnecessary side navigation.
- **Live Summary KPI Cards:** Real-time counts for **Total**, **Pending**, **In Progress**, and **Completed** orders sourced from the backend `meta.summary` payload, with click-to-filter support.
- **Production Order Table:**
  - Displays **Order ID** (`PO-YYYY-NNNN`), **Product Name** (with optional notes), **Quantity**, **Status**, **Due Date** (with overdue/upcoming urgency indicator), **AI Priority** (`CRITICAL` / `HIGH` / `MEDIUM` / `LOW` + score), and **Actions**.
  - Debounced search by Order ID or Product Name.
  - Filter by status and priority level.
  - Sort by due date, priority score, quantity, or creation date (ascending/descending).
  - Server-side pagination with configurable page size (`10`, `20`, `50`).
  - Skeleton loading rows, contextual empty states, and retryable error banners.
- **Create Production Order Modal:**
  - Accessible dialog (`role="dialog"`, `aria-modal="true"`, Escape-to-close, focus management).
  - Client-side validation (required product name, positive integer quantity, valid calendar date) and server-side Zod field error mapping.
  - Duplicate submission protection while saving.
- **Edit Production Order & Status Transitions (Manager):**
  - Managers can edit full order details (**Product Name**, **Quantity**, **Due Date**, **Status**, **Notes**) via `EditOrderModal` or advance status in one click (`Pending → In Progress → Completed`) via `PATCH /api/orders/:id`.
  - Per-row loading indicators and toast notifications for success and error feedback.
- **Role-Based Access Control (RBAC):**
  - `MANAGER` users can create, edit, and progress orders.
  - `OPERATOR` users have a read-only view (the **New Order** button, **Edit** button, and **Actions** column are hidden).
- **Authentication Support:**
  - Automatically adapts to the backend's `ENABLE_AUTH` setting via `GET /api/auth/me`.
  - When JWT authentication is enabled (`ENABLE_AUTH=true`), provides a Sign In flow (`/login`) with automatic Bearer token injection and `401` session-expiry handling.

---

## Tech Stack

- **Vue 3** (`<script setup lang="ts">` Composition API)
- **TypeScript** (`strict: true`, checked via `vue-tsc --noEmit`)
- **Vite 8** (with `/api` dev proxy to `http://localhost:4000`)
- **Pinia** (modular `orders`, `auth`, and `toast` stores)
- **Vue Router** (route guards and auth initialization)
- **Axios** (centralized HTTP client, auth interceptor, and error normalization)
- **Lucide Icons** (`lucide-vue-next`)

---

## Project Structure

```text
suduai-erp-portal/
├── .env.example                 # Environment variable template
├── index.html                   # App entry HTML
├── vite.config.ts               # Vite config + @ alias + /api dev proxy
├── tsconfig.json                # TypeScript project references
└── src/
    ├── main.ts                  # App bootstrap, Pinia, Router, 401 handler
    ├── App.vue                  # Root layout + ToastContainer
    ├── style.css                # Enterprise design tokens & base styles
    ├── router/
    │   └── index.ts             # Route definitions & auth navigation guards
    ├── types/
    │   ├── auth.ts              # Auth user & token payload types
    │   └── order.ts             # ProductionOrder, pagination, summary, query types
    ├── services/
    │   ├── apiClient.ts         # Axios instance, Bearer token & error normalization
    │   ├── authService.ts       # /api/auth/login, /me
    │   └── orderService.ts      # /api/orders CRUD & query serialization
    ├── stores/
    │   ├── auth.store.ts        # Auth state, session init, login/logout
    │   ├── orders.store.ts      # Orders list, summary, pagination, filters, mutations
    │   └── toast.store.ts       # Notification queue
    ├── utils/
    │   └── format.ts            # Number, date, and due-date urgency formatters
    ├── components/
    │   ├── AppTopbar.vue        # Top navigation bar with branding & user controls
    │   ├── SummaryCards.vue     # 4 interactive KPI summary cards
    │   ├── OrderTable.vue       # Search, filters, sorting, table, pagination
    │   ├── CreateOrderModal.vue # Validated modal form for creating orders
    │   ├── EditOrderModal.vue   # Validated modal form for editing order details
    │   ├── StatusBadge.vue      # Semantic order status pill
    │   ├── PriorityBadge.vue    # AI priority level & score badge
    │   └── ToastContainer.vue   # Live-region toast notifications
    └── views/
        ├── DashboardView.vue    # Main Production Order Dashboard view
        └── LoginView.vue        # Sign In view
```

---

## Setup & Running Locally

### Prerequisites

- **Node.js** v20+
- Running backend API (`suduai-erp-api`) on `http://localhost:4000` (see `../suduai-erp-api/README.md`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment (Optional)

Copy `.env.example` to `.env` if you want to point to a custom backend URL:

```bash
cp .env.example .env
```

| Variable            | Default                                                | Description                                       |
| ------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| `VITE_API_BASE_URL` | _(empty — uses Vite proxy to `http://localhost:4000`)_ | Backend API origin (e.g. `http://localhost:4000`) |

### 3. Run Development Server

```bash
npm run dev
```

The portal starts at `http://localhost:5173`.

### 4. Type-Check & Production Build

```bash
# Type-check only
npm run typecheck

# Type-check + production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Backend API Integration

The portal integrates with the following `suduai-erp-api` endpoints:

| Method  | Endpoint          | Usage                                                                                 |
| ------- | ----------------- | ------------------------------------------------------------------------------------- |
| `GET`   | `/api/auth/me`    | Detects `authEnabled` state and restores current user session                         |
| `POST`  | `/api/auth/login` | Authenticates user and stores Bearer JWT                                              |
| `GET`   | `/api/orders`     | Loads paginated orders, filters, sorting, and `meta.summary` KPIs                     |
| `POST`  | `/api/orders`     | Creates a new production order with auto-generated code & priority                    |
| `PATCH` | `/api/orders/:id` | Advances order status (`Pending → In Progress → Completed`) and recalculates priority |

---

## High-Level Architecture

The portal follows a modular Vue 3 Composition API architecture with clear separation between presentation components, Pinia state stores, and typed API services:

```mermaid
flowchart LR
    Views["Views (DashboardView, LoginView)"] --> Comps["Components (Topbar, SummaryCards, OrderTable, Modals)"]
    Comps --> Stores["Pinia Stores (auth, orders, toast)"]
    Stores --> Services["API Services (authService, orderService)"]
    Services --> Client["Axios apiClient (JWT Interceptor + Error Normalizer)"]
    Client -->|HTTP / Vite Proxy| API["suduai-erp-api (/api/*)"]
```

---

## Testing & Verification Strategy

- **Static Type-Checking & Build Gate (`npm run build`):** Runs `vue-tsc --noEmit` (with `strict: true`, `noUnusedLocals`, and `noUnusedParameters`) followed by `vite build` to catch template, store, and API contract mismatches at compile time.
- **Planned Unit & Component Tests:** For production expansion, **Vitest** + **Vue Test Utils** can be added to unit-test `src/utils/format.ts` (date urgency and calendar validation), Pinia store actions (`orders.store.ts`, `auth.store.ts`), and `OrderTable.vue` / `CreateOrderModal.vue` rendering and RBAC visibility.

---

## Scalability & Future Improvements

- **Server-Side Pagination & Filtering:** All search, status/priority filtering, sorting, and pagination are delegated to `GET /api/orders` so the browser only renders the active page (`10`, `20`, or `50` rows) even when the database holds thousands of orders.
- **Debounced Search & Request Guards:** Search input is debounced (`300ms`) and per-row `updatingOrderIds` / `submitting` flags prevent duplicate network mutations.
- **Future Enhancements:** Add route-level lazy loading, WebSocket/SSE live order status updates for shop-floor monitors, and Vitest + Playwright E2E coverage in CI.

---

## Assumptions

- The backend `suduai-erp-api` is running on `http://localhost:4000` (or configured via `VITE_API_BASE_URL`).
- Authentication mode (`ENABLE_AUTH=true` vs `false`) is controlled by the backend and detected dynamically via `GET /api/auth/me`.
- `MANAGER` accounts have full create/edit/status-transition access, while `OPERATOR` accounts are read-only.

---

## Stakeholder Value Alignment

The Production Order Dashboard gives manufacturing managers a single, intuitive workspace to monitor shop-floor workload, spot overdue or critical-priority runs at a glance, and create or progress orders in seconds without navigating complex menus or spreadsheets. By surfacing AI-computed priority scores alongside live status summaries, teams spend less time manually triaging schedules and more time keeping production on track—directly supporting SuDu AI's mission of automating 80% of routine manufacturing operations.

---

## AI Usage Log

AI (Antigravity IDE assistant) was used to accelerate frontend scaffolding, component implementation, and verification under direct architectural review.

### 1. Frontend Specification & Scaffolding

- **Exact Prompt:**
  > "Read through `portal_prompt.md` and `suduai-erp-api/README.md`, then scaffold `suduai-erp-portal` using Vue 3, TypeScript, Vite, Pinia, Vue Router, and Axios with strict separation between `services/`, `stores/`, `components/`, and `views/`."
- **Relevant Output:**
  - Scaffolded the project structure, Vite `/api` proxy configuration, TypeScript strict settings, `apiClient` Axios instance (with Bearer token interceptor and `401` session handler), and Pinia stores (`auth`, `orders`, `toast`).
  - Integrated directly with `suduai-erp-api` endpoints and standardized `{ success, data, meta }` / `{ success: false, details }` error payloads.
  - Reference: [antigravity_implementation_plan.md](./antigravity_implementation_plan.md)
- **How It Was Incorporated / Modified:**
  - Reviewed the store/service split and router guard flow against `suduai-erp-api` contracts, then used the scaffolded structure as the foundation for all dashboard views and components.

### 2. Dashboard UI, RBAC & Modal Implementation

- **Exact Prompt:**
  > "Implement `DashboardView.vue`, `LoginView.vue`, `AppTopbar.vue`, `SummaryCards.vue`, `OrderTable.vue`, `CreateOrderModal.vue`, and `EditOrderModal.vue` with accessible dialogs, debounced search, server-side pagination/sorting, and `MANAGER` vs `OPERATOR` RBAC visibility."
- **Relevant Output:**
  - Built the responsive KPI summary cards, sortable/filterable order table with skeleton loading and empty/error states, and accessible Teleport modals mapping backend Zod `details[]` errors to form fields.
- **How It Was Incorporated / Modified:**
  - Refined modal accessibility (`aria-modal`, Escape handling, focus management), enforced `OPERATOR` read-only UI hiding, and aligned status transition buttons (`Pending → In Progress → Completed`) with backend rules.

### 3. Type-Checking, Build & Edge-Case Verification

- **Exact Prompt:**
  > "Run `npm run build` (`vue-tsc --noEmit && vite build`), verify all components against `suduai-erp-api` contracts, and fix any TypeScript or runtime form validation issues."
- **Relevant Output:**
  - Caught and fixed Vue 3 `<input type="number" v-model>` numeric coercion in modal quantity validation by normalizing to `String(form.quantity ?? '').trim()` before string trimming.
  - Verified clean compilation with `npm run build` (`vue-tsc --noEmit && vite build`).
- **How It Was Incorporated / Modified:**
  - Integrated the `String(form.quantity ?? '').trim()` normalization into both `CreateOrderModal.vue` and `EditOrderModal.vue` and re-ran `npm run build` to confirm zero TypeScript or Vite errors.
