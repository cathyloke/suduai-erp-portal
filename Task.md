# Build SuDu AI ERP – Production Order Dashboard (Frontend)

The frontend (Vue 3 + Vite) and backend (Node.js + Prisma) projects have already been initialized.

Your task is to implement the **frontend portal only** based on the requirements below.

## 1. Before Implementation

First, inspect:

- Existing frontend project structure and dependencies.
- Existing backend API endpoints and response formats.
- Prisma models and enums.
- Existing validation rules.

Do not recreate either project or modify the backend unnecessarily. Use the actual backend API contract rather than assuming request and response structures.

## 2. Technology Stack

Use:

- Vue 3
- TypeScript
- Vite
- Composition API (`<script setup lang="ts">`)
- Pinia for state management
- Vue Router where appropriate
- Axios for API integration

Reuse existing dependencies and configurations whenever possible.

## 3. UI Requirements

Build a modern, professional ERP dashboard with a clean enterprise SaaS design.

**Layout:**

- Sidebar with SuDu AI branding and navigation.
- Top navigation bar.
- Main dashboard content.
- Responsive layout for desktop, tablet, and mobile.

**Dashboard Summary Cards:**

- Total Orders
- Pending Orders
- In Progress Orders
- Completed Orders

Statistics must come from actual backend data.

**Production Order Table:**

Display:

- Order ID
- Product Name
- Quantity
- Status
- Due Date
- Priority (only if supported by the backend)
- Actions

Include:

- Search by Order ID or Product Name.
- Filter by status.
- Sort by due date.
- Pagination if appropriate.
- Clear empty and loading states.

## 4. Functional Requirements

**Create Production Order**

Provide a modal or drawer form containing:

- Product Name
- Quantity
- Due Date

Implement form validation:

- Required product name.
- Positive integer quantity.
- Valid due date.
- Prevent duplicate submissions.

**Update Order Status**

Allow users to update order statuses through an intuitive action.

Support valid status transitions based on backend rules, such as Pending → In Progress → Completed.

Show loading indicators, success notifications, and error messages.

## 5. API Integration

Integrate with the existing backend:

- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/:id`

Create a centralized API service layer.

Use Pinia to manage order data, loading states, and errors.

Do not use hardcoded mock data in the final implementation.

## 6. Code Quality and UX

Follow these principles:

- Modular and reusable Vue components.
- Strong TypeScript typing.
- Separation of API, business logic, and presentation.
- Avoid unnecessary abstractions and dependencies.
- Semantic HTML and accessibility best practices.
- Keyboard navigation and visible focus indicators.
- Responsive design.
- Consistent styling and spacing.

Include appropriate loading, empty, error, and success states.

## 7. Implementation Workflow

1. Inspect the existing frontend and backend.
2. Briefly explain your proposed implementation.
3. Implement the frontend directly in the existing project.
4. Integrate all required backend APIs.
5. Run the production build and fix TypeScript or build errors.
6. Provide a summary of completed features and any remaining issues.

**Important:** Focus on a polished, functional production order management dashboard rather than adding unrelated ERP modules or unnecessary features.

The result should demonstrate clean architecture, practical engineering decisions, and professional UI/UX suitable for a senior full-stack developer assessment.
