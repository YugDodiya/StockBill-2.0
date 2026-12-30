# StockBill — Working Flow Documentation

**Project:** Multi-Branch Mobile & Accessories Inventory and GST Billing System  
**Scope:** Frontend (`frontend/`) — React + Vite + React Router DOM + Plain CSS  
**Themes:** Light & Dark Mode (persisted) · **Responsive:** Desktop & 390px Mobile · Print-ready

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    A["User Opens StockBill (Browser)"] --> B["main.jsx (Loads CSS & App)"]
    B --> C{"Active Session in sessionStorage?"}
    C -- No --> D["LoginPage (/login)"]
    D --> D1["Sign In (Email + Password)"]
    D --> D2["Register Shop Branch (Branch Admin)"]
    D --> D3["Register Main Admin (Owner HQ)"]
    D1 --> E["App.jsx (State Hub + Role Guard)"]
    D2 --> E
    D3 --> E
    C -- Yes --> E
    E --> F{"Check user.role"}
    F -- MainAdmin --> G["HQ Routes (/hq, /hq/branches, /hq/staff-activity, /hq/customers) + All Branch Layouts via Switcher"]
    F -- Admin --> H["Branch Dashboard & Full Management (Own branchId Only)"]
    F -- Staff --> I["Restricted Staff Layout: Billing, My Invoices, Products, Customers, IMEI, Profile"]
```

### Core Technical Rules
- **Single State Hub (`App.jsx`):** All shared data lives in `useState` inside [App.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/App.jsx) and flows downward through **props**. No Context API, `useReducer`, Redux, TypeScript, Tailwind, UI libraries, or chart libraries are used.
- **Integer Money Rule:** All currency values are stored internally as integer **paise** (`₹100 = 10000 paise`) in state and formatted to Indian Rupees (`₹1,234.50`) only for display via [money.js](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/utils/money.js).
- **Live Device Dates:** All transactions, charts, KPIs, and the header date pill dynamically use local device date helpers in [billing.js](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/utils/billing.js) (`getToday()`, `getDateOffset()`, `getMonthStart()`, `getCurrentMonthInfo()`).
- **Portal Modals:** Every form modal ([Drawer.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/components/Drawer.jsx)) and confirmation dialog ([ConfirmModal.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/components/ConfirmModal.jsx)) uses React `createPortal(..., document.body)` so forms always open dead-center in the viewport with locked background scroll and `Escape` close.

---

## 2. Role-Based Access Control Matrix

| Module / Route | Main Admin (`MainAdmin`) | Branch Admin (`Admin`) | Staff (`Staff`) |
|---|:---:|:---:|:---:|
| `/hq` — All Shops Overview | Full | Blocked | Blocked |
| `/hq/branches` — Branch Details / Create / Delete Branch | Full | Blocked | Blocked |
| `/hq/staff-activity` — Staff Work Report & Global Activity Log | Full | Blocked | Blocked |
| `/hq/customers` — Consolidated Customers & Udhar | Full | Blocked | Blocked |
| Branch Switcher Dropdown in Header | Yes | No | No |
| `/dashboard` & `/reports` | Selected Branch | Own Branch | Blocked |
| `/billing` — POS Billing | Selected Branch | Own Branch | Own Branch |
| `/invoices` & `/invoices/*` — List, Print, WhatsApp, Cancel | All in Branch (Can Cancel) | All in Branch (Can Cancel) | Own Bills Only (No Cancel) |
| `/products` — View / Search | Selected Branch | Own Branch | Own Branch (No Cost Price) |
| `/products` — Add / Edit / Deactivate / CSV Import | Yes | Yes | No |
| `/categories`, `/inventory`, `/history`, `/purchases`, `/suppliers` | Selected Branch | Own Branch | Blocked |
| `/customers` | Selected Branch | Own Branch | Own Branch |
| `/ledger` — Udhar Collection & `/expenses` | Selected Branch | Own Branch | Blocked |
| `/returns` — Bill-Number Sales Return | Selected Branch | Own Branch | Blocked |
| `/imei` — IMEI & 12-Month Warranty Lookup | Selected Branch | Own Branch | Own Branch |
| `/staff` — Add Admin/Staff, Activate/Deactivate, Delete | Selected Branch | Own Branch | Blocked |
| `/settings` — Shop Details, GSTIN, Prefix, Default GST% | Selected Branch | Own Branch | Blocked |
| `/profile` — Account Info | Yes | Yes | Yes |

> **Note:** Protected routes are enforced by `ProtectedPage` inside [App.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/App.jsx) using `canAccessPage(role, key)` from [navItems.js](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/data/navItems.js).

---

## 3. Data Storage & Multi-Branch Isolation Model

Every business record carries a unique `branchId`, so one branch can **never** view or modify another branch's records.

```mermaid
flowchart LR
    subgraph LS["localStorage (Shared Data, prefix: stockbill_mb_v1_)"]
        BR["branches (id, name, address, gstin, prefix, tax, cats)"]
        US["users (id, branchId, name, email, password, role, active)"]
        PR["products (id, branchId, sku, cost, price, stock, min, rate)"]
        IN["invoices (no, branchId, date, cust, items, disc, total, paid, byUserId)"]
        OT["customers, suppliers, purchases, history, returns, payments, expenses"]
    end

    subgraph SS["sessionStorage (Per-Tab Isolation)"]
        CU["currentUserId"]
        SB["selectedBranchId (MainAdmin only)"]
    end

    CU --> FIL["inBranch = item => item.branchId === activeBranchId"]
    SB --> FIL
    LS --> FIL
    FIL --> UI["Pages Receive ONLY Active Branch Data"]
```

- **Per-Tab Login Safety:** Keeping `currentUserId` in `sessionStorage` lets Tab 1 stay logged into **Branch A** while Tab 2 stays logged into **Branch B** simultaneously.
- **Cross-Tab Sync:** A `window.addEventListener('storage', ...)` listener in `App.jsx` keeps data arrays synchronized across tabs without overwriting another tab's login.
- **Component Reset:** `<AppLayout key={user.id}>` clears all local search/filter/modal state cleanly whenever the logged-in user changes.
- **No Global User Leak:** `StaffPage` receives only `branchStaff`; global email uniqueness is validated inside `App.jsx` (`handleAddStaff`).

---

## 4. End-to-End Working Flows

### A. Registration & Login Flow ([LoginPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/LoginPage.jsx))
1. **Register → Shop Branch:**
   - User enters shop name, optional address, admin full name, email, password (min 6 chars), confirm password.
   - Optional checkbox (default checked) loads **24 starter mobile & accessories products** isolated to that new `branchId`.
   - Creates branch + `Admin` user, saves to storage, and logs straight into `/dashboard`.
2. **Register → Main Admin:**
   - Owner enters name, email, password.
   - Creates `MainAdmin` user (`branchId: null`) and opens `/hq` with instant visibility into all existing & future branches.
3. **Sign In:**
   - Validates email exists, account is `active`, and password matches.
   - Redirects based on role: `MainAdmin` → `/hq`, `Admin` → `/dashboard`, `Staff` → `/billing`.
   - No hardcoded demo login accounts exist.

---

### B. Product & Inline Category Flow ([ProductsPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/ProductsPage.jsx))
1. Click **`+ Add product`** → centered 2-column form modal opens.
2. In **Category** dropdown, choose an existing category **OR** pick **`+ Create new category...`**.
3. If creating new (e.g. `Gaming`), type the name in the **`New category name`** field.
4. On Save:
   - Duplicate SKUs within the same branch are blocked.
   - Rupees input is converted to integer paise (`rupeesToPaise`).
   - New category is added automatically to the branch's `cats` array (appears immediately in Categories, Products chips, Billing, Dashboard, and Reports).
5. **CSV Import ([CsvImportPanel.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/components/CsvImportPanel.jsx)):**
   - Download sample CSV → upload `.csv` file (read client-side via `FileReader`, max 1 MB) or click **`Try with demo file`**.
   - Validates headers, SKUs, prices, and stock counts; highlights invalid rows in red and skips them on import.
   - Valid rows are added to the branch, missing categories are auto-created, and opening stock logs a `PURCHASE` entry in stock history.

---

### C. POS Billing & GST Calculation Flow ([BillingPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/BillingPage.jsx))

```mermaid
sequenceDiagram
    participant U as Cashier (Admin / Staff)
    participant B as BillingPage
    participant A as App.jsx
    participant I as InvoiceDetailPage

    U->>B: Scan barcode / type partial SKU (e.g. "MOB") or tap tile
    B->>B: Show matching suggestions & filter tiles
    U->>B: Adjust qty, enter 15-digit IMEI (if Mobiles)
    U->>B: Enter customer name & 10-digit mobile (or Walk-in)
    U->>B: Set Discount %, Payment Method (Cash/UPI/Card), Amount Paid
    B->>B: Live GST-inclusive math (Taxable, CGST, SGST, Grand Total)
    U->>B: Click "Save invoice"
    B->>A: Validate stock, IMEI uniqueness, credit customer rule
    A->>A: Deduct stock, append SALE history (with byUserId), save new customer if new
    A-->>I: Navigate to /invoices/INV/... (Print / PDF / WhatsApp link)
```

#### GST-Inclusive Formula (MRP Prices, in Integer Paise)
1. $\text{Subtotal} = \sum (\text{price} \times \text{qty})$
2. $\text{Grand Total} = \text{round}\left(\text{Subtotal} - \frac{\text{Subtotal} \times \text{discount}\%}{100}\right)$
3. $\text{Taxable Value} = \sum \frac{\text{line total after discount} \times 100}{100 + \text{GST rate}}$
4. $\text{GST} = \text{Grand Total} - \text{Taxable Value}$
5. $\text{CGST} = \text{round}(\text{GST} / 2)$, $\text{SGST} = \text{GST} - \text{CGST}$

#### Validation Rules on Save
- Cart must have at least 1 product; quantity cannot exceed available stock.
- Discount must be `0–100`.
- `Mobiles` category requires **1 unique 15-digit IMEI per unit** (blocks already-sold active IMEIs).
- If `Amount paid < Grand total` (udhar/balance due), customer **name + 10-digit mobile** are mandatory (cannot be Walk-in).

---

### D. Invoices, Print, WhatsApp & Cancel Flow ([InvoicesPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/InvoicesPage.jsx), [InvoiceDetailPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/InvoiceDetailPage.jsx))
- Filter invoices by search text and chips: `All`, `Paid`, `Due`, `Cancelled`.
- Wildcard route `/invoices/*` safely supports invoice numbers containing slashes (e.g. `INV/2627/00004`).
- **Print / Save as PDF:** Calls `window.print()`. `@media print` forces clean white background & dark text even in Dark Mode and hides Sidebar, Header, and buttons.
- **Send on WhatsApp:** Builds a `https://wa.me/91<10-digits>?text=...` link with itemized bill details, GST total, paid, and pending balance.
- **Cancel Bill (Admin / MainAdmin only):** Confirmation modal → marks status `CANCELLED` and restores remaining non-returned quantities back into stock (`CANCEL` entry in stock history).

---

### E. Bill-Number Sales Return Flow ([ReturnsPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/ReturnsPage.jsx))
1. The **Sales Return** page lists **only returned products** alongside 3 KPIs (`Returned units`, `Total return value`, `Total refunded`).
2. Click **`+ New return`** → centered modal opens.
3. Enter/pick the **Bill / Invoice Number** (e.g. `INV/2627/00004`) → only **that bill's** returnable items appear in the dropdown.
4. Choose the exact product (e.g. `Wireless Mouse — Sold: 5, Returnable: 5`), enter exact **Return quantity** (e.g. `1`), and enter **Reason** (e.g. `1 mouse damaged`).
5. Live inline preview confirms: `Returning 1 × Wireless Mouse from INV/2627/00004 (4 will remain sold).`
6. On Save:
   - Only that selected item & quantity are returned (other items/units remain sold).
   - Product stock increases by returned qty; `RETURN` entry logged in history.
   - Return value reduces invoice balance due first, and any excess is recorded as `refund`.

---

### F. Customer Ledger & Udhar Collection Flow ([LedgerPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/LedgerPage.jsx))
- Displays all customers with unpaid balances (`Total to collect`, `Collected`).
- Clicking **`Receive payment`** applies the received amount to the customer's **oldest unpaid active invoices first** (FIFO settlement), updates each invoice's `paid` field, and logs the payment record (`Cash` / `UPI` / `Card`).

---

### G. Inventory, Purchases, Suppliers & Expenses Flow
- **Inventory ([InventoryPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/InventoryPage.jsx)):** Stock KPIs, category unit/value charts, `Low stock` chip, and **`Adjust`** form (`+` or `-` whole number + required reason → logs `ADJUSTMENT` in history).
- **Purchases ([PurchasesPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/PurchasesPage.jsx)):** Requires at least 1 supplier and 1 active product; recording a purchase increases stock, updates unit purchase cost, and logs `PURCHASE` in history.
- **Expenses ([ExpensesPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/ExpensesPage.jsx)):** Tracks shop expenses (`Rent`, `Electricity`, `Salary`, `Transport`, `Other`), shows expense donut chart, and calculates **Net Profit = Gross Profit (excl. GST) − Expenses**.
- **Stock History ([HistoryPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/HistoryPage.jsx)):** Immutable audit log of `SALE`, `PURCHASE`, `RETURN`, `ADJUSTMENT`, and `CANCEL`.

---

### H. Main Admin HQ Flow ([HqOverviewPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/HqOverviewPage.jsx), [HqBranchesPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/HqBranchesPage.jsx), [HqStaffActivityPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/HqStaffActivityPage.jsx), [HqCustomersPage.jsx](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/pages/HqCustomersPage.jsx))
1. **All Shops Overview (`/hq`):** Combined KPIs across all branches, **"Most customers shop"** & **"Highest sales shop"** rankings, 5 comparison charts, branch summary table, **`+ Create branch`**, and **`Delete`** branch (cascade-deletes all records belonging to that branch while keeping `MainAdmin` safe).
2. **Branch Details (`/hq/branches`):** Select any branch chip to inspect its low stock list, staff performance, udhar bills, and customers — or click **`Open full layout`** to browse that shop's normal pages via the header Branch Switcher.
3. **Staff Work Report (`/hq/staff-activity`):** Tracks every branch Admin & Staff member's **bills created, today's bills, total sales, udhar bills, stock work (purchases + adjustments), and returns** (attributed accurately via `byUserId`), plus a full filterable cross-branch activity log.
4. **All Customers & Udhar (`/hq/customers`):** Global directory across all shops with branch filter, **`Udhar only`** chip, and direct **`Open ledger`** shortcut.

---

## 5. UI / Design System Summary

| File | Responsibility |
|---|---|
| [index.css](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/index.css) | Indigo/Violet Light & Dark CSS variables, `Plus Jakarta Sans` font, 18px base typography, buttons, inputs, cards, base animations |
| [layout.css](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/styles/layout.css) | 280px Sidebar, frosted-glass sticky Header with live date pill, modal overlay, mobile 5-tab bottom bar (`<= 860px`), print resets |
| [app.css](file:///Users/yugdodiya/Desktop/Stockbill/frontend/src/styles/app.css) | Animated aurora Login hero, 2-column Register form, centered Form Modal grid, KPI gradient cards, plain-CSS charts, responsive `.stack` tables, Billing tiles, white-paper Receipt & Invoice |

---

## 6. Folder Structure (`frontend/src/`)

```text
frontend/src/
├── main.jsx                   # Entry point & CSS imports
├── index.css                  # Design tokens & base styles
├── App.jsx                    # Shared state, storage sync, handlers, routes & role guards
├── styles/
│   ├── layout.css             # App shell, Sidebar, Header, TabBar, Print
│   └── app.css                # Pages, forms, charts, animations, mobile rules
├── data/
│   ├── demoData.js            # DEFAULT_CATS, createNewBranch, createStarterProducts
│   └── navItems.js            # Routes, groups, icons, role permissions
├── utils/
│   ├── money.js               # Paise <-> Rupees formatting & conversion
│   ├── billing.js             # Local date helpers, GST-inclusive calc, barcode, WhatsApp link
│   ├── csv.js                 # CSV parser, validator, sample & demo text
│   ├── storage.js             # localStorage / sessionStorage helpers & makeId
│   └── tallies.js             # Sales, units & stock grouping helpers for charts
├── components/
│   ├── Logo.jsx, Icon.jsx, Toast.jsx
│   ├── Sidebar.jsx, Header.jsx, BottomTabBar.jsx, PageJumpModal.jsx
│   ├── Drawer.jsx             # Centered portal Form Modal (2-col balanced)
│   ├── ConfirmModal.jsx       # Portal confirmation dialog
│   ├── DataTable.jsx          # 10-row paginated, mobile-stacked table
│   ├── Charts.jsx             # Plain CSS DailyBarChart, DonutChart, HorizontalBarChart
│   └── CsvImportPanel.jsx     # FileReader CSV upload & preview
└── pages/
    ├── LoginPage.jsx
    ├── HqOverviewPage.jsx, HqBranchesPage.jsx, HqStaffActivityPage.jsx, HqCustomersPage.jsx
    ├── DashboardPage.jsx, ReportsPage.jsx
    ├── BillingPage.jsx, InvoicesPage.jsx, InvoiceDetailPage.jsx
    ├── ProductsPage.jsx, CategoriesPage.jsx
    ├── InventoryPage.jsx, HistoryPage.jsx, SuppliersPage.jsx, PurchasesPage.jsx
    ├── CustomersPage.jsx, LedgerPage.jsx, ReturnsPage.jsx, ImeiPage.jsx, ExpensesPage.jsx
    └── StaffPage.jsx, SettingsPage.jsx, ProfilePage.jsx
```

---

## 7. Current Limitation & Future Backend Roadmap

> [!IMPORTANT]
> Because this version is **frontend-only**, all data lives inside each browser's `localStorage`. Logging in as **Main Admin** or **Branch Admin** from a **different computer or phone** will not show the same data until connected to a shared backend and database.

When moving to Full-Stack (`backend/` + `frontend/`):
1. Build **Node.js + Express** REST APIs with a shared database (**MongoDB / PostgreSQL / MySQL / SQLite**).
2. Hash passwords with **`bcrypt`** and authenticate requests with **JWT** tokens (`Authorization: Bearer <token>`).
3. Enforce `branchId` and `role` (`MainAdmin`, `Admin`, `Staff`) authorization strictly on the **server**.
4. Replace `localStorage` state persistence in `App.jsx` with API `fetch` / Axios calls using `VITE_API_URL` from `.env`.
5. Host backend (e.g. Render / Railway) + frontend (e.g. Vercel / Netlify) so every branch and Main Admin shares **live real-time data** across all computers and phones.
