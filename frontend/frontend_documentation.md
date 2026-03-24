# PaySmall Frontend Setup & Architecture

This document provides a detailed overview of the frontend architecture, technology stack, and implementation patterns used in the PaySmall Progressive Web Application (PWA).

## 1. Technology Stack

- **Build Tool**: Vite (Lightning-fast HMR and optimized builds)
- **Framework**: React 19 (Hooks-based functional components)
- **Routing**: React Router DOM (Declarative view routing)
- **Styling**: Tailwind CSS v4 (Utility-first CSS, configured via modern `@theme` syntax)
- **Icons**: Lucide React (Clean, consistent SVG icon set)
- **UI Utilities**: `clsx` and `tailwind-merge` (For dynamic class composition)

## 2. Directory Structure

The source code is located in the `src/` directory with the following structure:

```
src/
├── api.js                   # Proxy API service with fallback logic
├── App.jsx                  # Main router and layout orchestrator
├── main.jsx                 # Application entry point & AuthProvider wrapper
├── index.css                # Global stylesheet containing Tailwind v4 theme tokens
├── components/              # Shared, reusable UI components
│   ├── CreateBillModal.jsx  # Modal for staff to assign new bills
│   ├── MakePaymentModal.jsx # Modal to process payments (deposits/installments)
│   ├── MetricCard.jsx       # Standardized KPI display widget
│   └── PatientSlideOver.jsx # Slide-out panel for deep-dive patient details
├── context/
│   └── AuthContext.jsx      # Global state for simulated role-based authentication
└── pages/                   # Top-level route components
    ├── Login.jsx            # Entry view with role-bypass controls
    ├── PatientDashboard.jsx # Consumer-facing B2C dashboard
    └── StaffDashboard.jsx   # Admin-facing B2B operations dashboard
```

## 3. Core Mechanisms

### A. Resilient API Proxy ([api.js](file:///home/redacted/Documents/src/paysmall/paysmall/src/api.js))
Instead of directly connecting to the backend, components call functions in [api.js](file:///home/redacted/Documents/src/paysmall/paysmall/src/api.js) (`getBills`, `createPayment`, etc.). 
- **The Wrapper**: Every network call to the real backend (`http://localhost:8000/api`) is wrapped in a `try/catch` block.
- **The Fallback**: If the backend is unavailable (CORS, 500 error, Network down), the `catch` block intercepts the failure and returns **exact hardcoded schemas** mirroring the backend design. 
- **Mutation Mocking**: For `POST` requests (like `createBill`), the mock logic locally modifies the in-memory array so the UI feels perfectly responsive even completely disconnected from the server.

### B. State Management & Authentication ([AuthContext.jsx](file:///home/redacted/Documents/src/paysmall/paysmall/src/context/AuthContext.jsx))
We utilize React Context to manage a mock authentication state.
- **Roles**: Exposes `user` (which contains `role: 'staff'` or `role: 'patient'`).
- **Bypass**: Provides `loginAsStaff` and `loginAsPatient` primitives used by the [Login.jsx](file:///home/redacted/Documents/src/paysmall/paysmall/src/pages/Login.jsx) demo view to bypass real credential validation during development.

### C. Protected Routing ([App.jsx](file:///home/redacted/Documents/src/paysmall/paysmall/src/App.jsx))
`react-router-dom` handles navigation. 
- A custom `<ProtectedRoute>` component wraps the dashboard routes. 
- It inspects the `AuthContext` to ensure a `patient` cannot access the `/staff` route and vice versa, safely redirecting unauthorized access back to the login screen.

## 4. UI/UX Design System ([index.css](file:///home/redacted/Documents/src/paysmall/paysmall/src/index.css))

The project utilizes the new Tailwind CSS v4 paradigm. Rather than a `tailwind.config.js` file, variables are declared directly in CSS using `@theme`:
- **Color Palette**: A curated premium teal/green brand palette (`--color-brand-*`).
- **Typography**: The `Inter` font family is set globally.
- **Glassmorphism**: Custom utility classes (like `.card-premium` and `.glass-card`) combine `backdrop-blur`, subtle borders, and soft shadows to establish a high-end fintech aesthetic.
- **Localization**: All financial components dynamically wrap values with `Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })` to natively output Naira (₦).

## 5. View Implementations

### Staff Dashboard
An operational command center featuring:
- **KPI Metrics**: Dynamically calculated sums of outstanding balances, total active exposures, and default rates.
- **Data Table**: Rendered list of recent bills.
- **Patient Sidebar**: A searchable real-time list of patients. Clicking a patient triggers the `PatientSlideOver` component.
- **Complex Forms**: Modals that enforce rigorous frontend business logic (e.g., verifying a patient has $<3$ missed payments before allowing an installment, and enforcing the strict $40\%$ minimum deposit UI limitation).

### Patient Dashboard
A consumer-friendly portal featuring:
- **Welcome Header**: Personalized greetings leveraging the AuthContext mock data.
- **Payment Gateway UI**: Simple actions allowing patients to initiate their own installments or partial deposits linked directly to their specific active bills.
