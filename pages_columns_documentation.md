# StockBill 2.0 — All Pages & Columns Documentation

Complete reference of all **24 pages** in `frontend/src/pages/`, including routes, role access, table columns, KPI cards, charts, filters, modals/form fields, and actions.

> **Shared `DataTable` Behavior ([DataTable.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/components/DataTable.jsx)):**
> - **Pagination:** 10 rows per page (`Previous` / `Next` controls appear when `rows.length > 10`).
> - **`Actions` column:** Added automatically at the end only when at least one row has actions.
> - **Mobile:** Rows stack vertically with each header name shown via `data-label`.
> - **Roles:** Internal `'Admin'` role is displayed as **`Manager`** (`getRoleLabel()`). `'MainAdmin'` is displayed as **`Main Admin`**.

---

## Quick Index (All 24 Pages)

| # | Page | Route | File | Main Admin | Manager (`Admin`) | Staff |
|---|---|---|---| :---: | :---: | :---: |
| 1 | Login / Register | `/login` | [LoginPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/LoginPage.jsx) | Public | Public | Public |
| 2 | All Shops Overview (HQ) | `/hq` | [HqOverviewPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqOverviewPage.jsx) | Yes | No | No |
| 3 | Branch Details (HQ) | `/hq/branches` | [HqBranchesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqBranchesPage.jsx) | Yes | No | No |
| 4 | Staff Work Report (HQ) | `/hq/staff-activity` | [HqStaffActivityPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqStaffActivityPage.jsx) | Yes | No | No |
| 5 | All Customers & Udhar (HQ) | `/hq/customers` | [HqCustomersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqCustomersPage.jsx) | Yes | No | No |
| 6 | Dashboard | `/dashboard` | [DashboardPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/DashboardPage.jsx) | Yes | Yes | No |
| 7 | Reports | `/reports` | [ReportsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ReportsPage.jsx) | Yes | Yes | No |
| 8 | Billing (POS) | `/billing` | [BillingPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/BillingPage.jsx) | Yes | Yes | Yes |
| 9 | Invoices | `/invoices` | [InvoicesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InvoicesPage.jsx) | All branches | Own branch | Own bills |
| 10 | Invoice Detail | `/invoices/*` | [InvoiceDetailPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InvoiceDetailPage.jsx) | Yes (cancel) | Yes (cancel) | View/print/WA |
| 11 | Products | `/products` | [ProductsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ProductsPage.jsx) | Full | Full | Read-only (no cost) |
| 12 | Categories | `/categories` | [CategoriesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/CategoriesPage.jsx) | Yes | Yes | No |
| 13 | Inventory | `/inventory` | [InventoryPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InventoryPage.jsx) | Yes | Yes | No |
| 14 | Stock History | `/history` | [HistoryPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HistoryPage.jsx) | Yes | Yes | No |
| 15 | Suppliers | `/suppliers` | [SuppliersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/SuppliersPage.jsx) | Yes | Yes | No |
| 16 | Purchases | `/purchases` | [PurchasesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/PurchasesPage.jsx) | Yes | Yes | No |
| 17 | Customers | `/customers` | [CustomersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/CustomersPage.jsx) | Yes | Yes | Yes |
| 18 | Customer Ledger | `/ledger` | [LedgerPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/LedgerPage.jsx) | Yes | Yes | No |
| 19 | Sales Return | `/returns` | [ReturnsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ReturnsPage.jsx) | All branches | Own branch | No |
| 20 | IMEI & Warranty | `/imei` | [ImeiPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ImeiPage.jsx) | Yes | Yes | Yes |
| 21 | Expenses | `/expenses` | [ExpensesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ExpensesPage.jsx) | Yes | Yes | No |
| 22 | Staff & Managers | `/staff` | [StaffPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/StaffPage.jsx) | Yes | Yes | No |
| 23 | Settings | `/settings` | [SettingsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/SettingsPage.jsx) | Yes | Yes | No |
| 24 | Profile | `/profile` | [ProfilePage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ProfilePage.jsx) | Yes | Yes | Yes |

---

## Detailed Page-by-Page Breakdown

### 1. Login / Register (`/login`)
- **File:** [LoginPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/LoginPage.jsx)
- **Access:** Public (signed-out users only; redirects to role home if signed in)
- **Tables:** None (split-screen auth card)
- **Mode Toggle:** `Sign in` | `Register`
- **Sign in Form Fields:**
  - `Email (Login ID)` (email, required)
  - `Password` (password, required)
- **Register Account Type Toggle:** `Shop Branch` | `Main Admin`
- **Register Form Fields:**
  - `Shop / branch name` (Shop Branch only, required)
  - `Address (optional)` (Shop Branch only)
  - `Manager full name` / `Owner full name` (required)
  - `Email (Login ID)` (email, required)
  - `Password (min 6)` (password, required, min 6 chars)
  - `Confirm password` (password, must match)
  - Checkbox: `Load 24 starter mobile & accessories products` (Shop Branch only, default checked)
- **Buttons:** `Sign in`, `Create branch & sign in`, `Create Main Admin & sign in`, `Light mode` / `Dark mode` toggle

---

### 2. All Shops Overview (`/hq`)
- **File:** [HqOverviewPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqOverviewPage.jsx)
- **Access:** Main Admin only
- **Header Buttons:** `+ Create branch`, `Staff work report`
- **KPI Cards (5):**
  1. `Today's total sales` (sub: Month total)
  2. `Total stock units` (sub: Value at purchase price)
  3. `Total low stock` (sub: Across N shops)
  4. `Total customers` (sub: Most: `<branch>` / All registered shops)
  5. `Total udhar due` (sub: Pending across all shops)
- **Highlight Cards (2):** `Most customers shop`, `Highest sales this month`
- **Charts (5):**
  - `Combined daily sales (All shops)` (Bar chart, Week/Month toggle)
  - `Customers by shop` (Horizontal bar)
  - `Udhar (balance due) by shop` (Horizontal bar)
  - `Sales share by shop` (Donut)
  - `Stock units by shop` (Horizontal bar)
- **Table — `All branches summary (N)`:**

  | Column | Description |
  |---|---|
  | `Branch` | Branch name (bold) |
  | `Stock` | Active product stock units |
  | `Stock value` | Stock value at cost price (₹) |
  | `Low stock` | Count of active items where `stock <= min` |
  | `Customers` | Total customers in that branch |
  | `Today sales` | Active sales today (₹) |
  | `Month sales` | Active sales this month (₹) |
  | `Udhar due` | Total unpaid balance on active invoices (₹) |
  | `Staff` | Number of branch accounts (excludes Main Admin) |
  | `Actions` | `Details`, `Open layout`, `Delete` (danger) |

- **Modal — `Create new shop branch`:**
  - `Shop / branch name` (required)
  - `Address (optional)`
  - `Starter products` (select: `Load 24 starter mobile & accessories products` / `Start with an empty product list`)
- **Confirm Modal:** `Delete branch "<name>"?` (cascade-deletes all data for that branch)

---

### 3. Branch Details (`/hq/branches`)
- **File:** [HqBranchesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqBranchesPage.jsx)
- **Access:** Main Admin only
- **Header Buttons:** `Open full layout`, `+ Create branch`, `Delete branch`
- **Filters:** Branch picker chips (one chip per branch)
- **KPI Cards (5):** `Today's sales`, `Stock units`, `Low stock items`, `Customers`, `Udhar due`
- **Tables (4):**
  1. **`Low stock products (N)`**
     - Columns: `Product` · `SKU` · `Stock` · `Minimum`
  2. **`Staff & Managers work (N)`**
     - Columns: `Name` · `Email` · `Role` · `Bills` · `Sales` · `Status` (`Active` / `Inactive`)
  3. **`Bills with udhar due (N)`**
     - Columns: `Invoice` · `Date` · `Customer` · `Amount` · `Due` · `Actions` (`View bill`)
  4. **`Customers (N)`**
     - Columns: `Name` · `Phone` · `Bills` · `Total bought` · `Udhar due`
- **Modal:** `Create new shop branch` (same fields as HQ Overview) + Confirm Modal `Delete branch "<name>"?`

---

### 4. Staff Work Report (`/hq/staff-activity`)
- **File:** [HqStaffActivityPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqStaffActivityPage.jsx)
- **Access:** Main Admin only
- **Filters:**
  - Search input: `Search staff, branch, product...`
  - Branch chips: `All shops` + each branch
  - Activity type chips (for log table): `All`, `SALE`, `PURCHASE`, `ADJUSTMENT`, `RETURN`, `CANCEL`
- **KPI Cards (4):** `Total staff & managers` (sub: Active count), `Bills made today`, `Total returns logged`, `Total stock actions`
- **Charts (2):** `Sales value by staff` (Horizontal bar), `Bills created by staff` (Horizontal bar)
- **Tables (2):**
  1. **`Staff performance (N)`**

     | Column | Description |
     |---|---|
     | `Name` | Staff / Manager name (bold) |
     | `Branch` | Assigned branch name |
     | `Role` | `Manager` or `Staff` |
     | `Bills` | Total active bills created |
     | `Today` | Active bills created today |
     | `Sales` | Total sales amount (₹) |
     | `Udhar bills` | Count of active bills with balance due |
     | `Stock work` | Count of `PURCHASE` + `ADJUSTMENT` actions |
     | `Returns` | Count of `RETURN` history actions |
     | `Status` | `Active` / `Inactive` |

  2. **`All branches activity log (N)`**
     - Columns: `Date` · `Branch` · `Done by` · `Action` · `Product` · `Qty change` (`+`/`-`) · `Note`

---

### 5. All Customers & Udhar (`/hq/customers`)
- **File:** [HqCustomersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HqCustomersPage.jsx)
- **Access:** Main Admin only
- **KPI Cards (4):** `Total customers`, `Customers with udhar`, `Total udhar due`, `Total sales to customers`
- **Filters:** Search input (`Search customer, phone, or branch...`), `Udhar only` toggle chip, Branch chips (`All shops` + each branch)
- **Table — `Customers (N)`:**

  | Column | Description |
  |---|---|
  | `Customer` | Customer name (bold) |
  | `Branch` | Branch name |
  | `Phone` | Mobile number |
  | `City` | City (or `-`) |
  | `Bills` | Count of active bills |
  | `Total bought` | Total billed value (₹) |
  | `Udhar due` | Total unpaid due (₹) |
  | `Actions` | `Open ledger` (switches to branch & opens `/ledger`) |

---

### 6. Dashboard (`/dashboard`)
- **File:** [DashboardPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/DashboardPage.jsx)
- **Access:** Main Admin, Manager
- **Header Buttons:** `New bill`, `Add purchase`, `Add expense`
- **KPI Cards (4, clickable):** `Today's sales`, `This month`, `To collect`, `Low stock`
- **Charts (4):**
  - `Daily sales` (Bar, Week/Month toggle)
  - `Sales by category` (Donut)
  - `Payment methods` (Donut)
  - `Top products` (Horizontal bar, `Value` / `Units` toggle)
- **Tables (2):**
  1. **`Recent bills`** (latest 5 invoices)
     - Columns: `Invoice` · `Customer` · `Amount` · `Status` (`Paid` / `₹X due` / `Cancelled`) · `Actions` (`View`)
  2. **`Low stock`**
     - Columns: `Product` · `Stock` · `Minimum`

---

### 7. Reports (`/reports`)
- **File:** [ReportsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ReportsPage.jsx)
- **Access:** Main Admin, Manager
- **KPI Cards (5):** `Sales`, `Invoices`, `Estimated profit` (Excl. GST), `Net profit` (After expenses), `Balance due`
- **Range Chips:** `Today`, `Last 7 days`, `This month`
- **Charts (5):**
  - `Daily sales, this month` (Bar)
  - `Sales by category, <range>` (Donut)
  - `Payment methods, <range>` (Donut)
  - `Best sellers` (Horizontal bar — units)
  - `Stock by category` (Horizontal bar — units now)
- **Tables (2):**
  1. **`Top products (before discount)`** (top 6)
     - Columns: `Product` · `Units` · `Value`
  2. **`Low stock`**
     - Columns: `Product` · `SKU` · `Stock` · `Minimum`

---

### 8. Billing / POS (`/billing`)
- **File:** [BillingPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/BillingPage.jsx)
- **Access:** Main Admin, Manager, Staff
- **Tables:** None (two-column POS screen: Product Picker left + Receipt/Cart right)
- **Left Pane:**
  - Barcode / SKU scan input (`Add item`, `Demo scan`) + partial match suggestion list (up to 8 matches)
  - Search input: `Search product by name or SKU`
  - Category chips: `All` + branch categories
  - Product tile grid showing: Category icon, `Name`, `SKU`, `Price`, Stock status (`Out of stock` / `X left` / `X in stock`)
  - Empty-state button (Manager / Main Admin only): `Load starter products (24)`
- **Right Pane (`Bill` Receipt):**
  - Auto-generated Invoice No. (using shop `prefix`)
  - `Customer name (empty for walk-in)` (autocomplete from saved customers)
  - `Mobile number` (10 digits)
  - Cart items: Name, Unit price, `−` / Qty / `+`, Line total
    - Conditional for `Mobiles` category: `IMEI numbers` (15 digits each, comma separated) + `Demo IMEI` button
  - `Discount %`
  - Summary lines: `Subtotal`, `Discount`, `Taxable value (included)`, `CGST`, `SGST`, `Grand total`
  - Payment method toggle: `Cash` | `UPI` | `Card`
  - `Amount paid (empty means full)`
  - Submit button: `Save invoice`

---

### 9. Invoices (`/invoices`)
- **File:** [InvoicesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InvoicesPage.jsx)
- **Access:** Main Admin (all branches), Manager (own branch), Staff (only bills they created)
- **Filters:**
  - Search input (`Search bill, branch, staff, customer...` for Main Admin; `Search this list` otherwise)
  - Status chips: `All`, `Paid`, `Due`, `Cancelled`
  - Branch chips (Main Admin only): `All branches` + each branch
- **Table — `All branches invoices (N)` / `All invoices` / `My invoices`:**
  - **Main Admin columns (7 + Actions):** `Invoice` · `Branch` · `Created by` · `Date` · `Customer` · `Amount` · `Status` · `Actions` (`View`)
  - **Manager / Staff columns (5 + Actions):** `Invoice` · `Date` · `Customer` · `Amount` · `Status` · `Actions` (`View`)

---

### 10. Invoice Detail (`/invoices/*`)
- **File:** [InvoiceDetailPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InvoiceDetailPage.jsx)
- **Access:** Main Admin, Manager, Staff
- **Action Bar:** `Back to invoices`, `Cancel bill` (Manager/Main Admin & ACTIVE bills only), `Print or save as PDF`, `Send on WhatsApp` (ACTIVE bills only)
- **Invoice Header Fields:** Shop `name`, `address`, `GSTIN`, `Tax invoice`, Invoice `no`, `date`, Status (`PAID` / `BALANCE DUE` / `CANCELLED`), `Customer`, `Paid by <method>`, `billed by <name>`
- **Line Items Table:**

  | Column | Description |
  |---|---|
  | `Item` | Product name (sub-notes if present: `IMEI: ...`, `Returned: ...`) |
  | `SKU` | Product SKU (monospace) |
  | `Qty` | Quantity sold |
  | `Price` | Unit selling price (₹) |
  | `Total` | `price × qty` (₹) |

- **Summary Rows:** `Subtotal`, `Discount <x>%`, `Grand total (incl. GST)`, `Taxable value`, `CGST`, `SGST`, `Returned` (shown only if `> 0`), `Amount paid`, `Balance`
- **Confirm Modal:** `Cancel bill <no>?`

---

### 11. Products (`/products`)
- **File:** [ProductsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ProductsPage.jsx)
- **Access:** Main Admin & Manager (full CRUD + CSV), Staff (read-only, no purchase price)
- **Header Buttons (Manager / Main Admin):** `+ Add product`, `Import CSV`, `Load starter products (24)` (only if 0 products)
- **Filters:** Search input (`Search this list`), Category chips (`All` + branch categories)
- **Table — `<N> products`:**
  - **Main Admin / Manager columns (8 + Actions):** `Product` · `SKU` · `Barcode` · `Category` · `Purchase` · `Selling` · `Stock` · `Status` · `Actions` (`Edit`, `Deactivate` / `Activate`)
  - **Staff columns (7, no Actions):** `Product` · `SKU` · `Barcode` · `Category` · `Selling` · `Stock` · `Status`
- **Modal — `Product` / `Edit product`:**
  - `Product name` (required)
  - `SKU` (required, unique per branch)
  - `Category` (dropdown with branch categories + `+ Create new category...`)
  - `New category name` (shown only when `+ Create new category...` is selected)
  - `Purchase price (₹)` (required, `>= 0`)
  - `Selling price with GST (₹)` (required, `>= 0`)
  - `Opening stock` (Add mode only)
  - `Minimum stock` (required, `>= 0`)
- **CSV Import Panel ([CsvImportPanel.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/components/CsvImportPanel.jsx) & [csv.js](file:///d:/fullstack/StockBill-2.0-main/frontend/src/utils/csv.js)):**
  - **CSV File Columns:** `name`*, `sku`*, `category`*, `purchase_price`*, `selling_price`*, `stock`*, `min_stock` (default `5`), `gst` (default shop tax), `hsn` (`*` required)
  - **Preview Table Columns:** `Row` · `Name` · `SKU` · `Category` · `Purchase` · `Selling` · `Stock` · `Result` (`Ready` / `Ready, new category` / validation error)
  - **Controls:** `1. Download sample`, `2. Choose CSV file` (max 1 MB), `Try with demo file`, `Close`, `Import N products`

---

### 12. Categories (`/categories`)
- **File:** [CategoriesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/CategoriesPage.jsx)
- **Access:** Main Admin, Manager
- **Header Button:** `+ Add category`
- **Table — `All categories`:**
  - Columns: `Category` · `Products` · `Actions` (`Rename`, `Delete`)
- **Modal — `Category`:**
  - `Category name` (must be unique within branch)

---

### 13. Inventory (`/inventory`)
- **File:** [InventoryPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/InventoryPage.jsx)
- **Access:** Main Admin, Manager
- **KPI Cards (3):** `Units in stock` (clickable → `/products`), `Stock value` (at purchase price), `Low stock` (clickable → sets `Low stock` filter)
- **Charts (2):** `Stock by category` (Horizontal bar, units), `Stock value by category` (Horizontal bar, ₹)
- **Filters:** Search input (`Search this list`), Chips (`All`, `Low stock`)
- **Table — `Stock levels`:**
  - Columns: `Product` · `SKU` · `Stock` · `Minimum` · `Actions` (`Adjust`)
- **Modal — `Stock adjustment: <product>`:**
  - `Change (+ or -)` (non-zero whole number; stock cannot go below 0)
  - `Reason` (required)

---

### 14. Stock History (`/history`)
- **File:** [HistoryPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/HistoryPage.jsx)
- **Access:** Main Admin, Manager
- **Filters:** Search input (`Search this list`), Type chips (`All`, `SALE`, `PURCHASE`, `RETURN`, `ADJUSTMENT`, `CANCEL`)
- **Table — `Every stock change`:**
  - Columns: `Date` · `Product` · `Type` · `Change` (`+`/`-`) · `Stock after` · `By` · `Note`

---

### 15. Suppliers (`/suppliers`)
- **File:** [SuppliersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/SuppliersPage.jsx)
- **Access:** Main Admin, Manager
- **Header Button:** `+ Add supplier`
- **Filters:** Search input (`Search this list`)
- **Table — `All suppliers`:**
  - Columns: `Name` · `Phone` · `City` · `Purchases` (purchase record count)
- **Modal — `New supplier`:**
  - `Name` (required)
  - `Phone` (required, min 10 digits)
  - `City` (optional)

---

### 16. Purchases (`/purchases`)
- **File:** [PurchasesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/PurchasesPage.jsx)
- **Access:** Main Admin, Manager
- **Header Button:** `+ New purchase` (disabled until at least 1 supplier exists)
- **Table — `Purchase history`:**
  - Columns: `Date` · `Supplier` · `Product` · `Qty` · `Unit cost` · `Total`
- **Modal — `New purchase`:**
  - `Supplier` (dropdown of branch suppliers)
  - `Product name` (text input; auto-updates stock & cost if it matches an existing product)
  - `Quantity` (integer `>= 1`)
  - `Unit cost (₹)` (`>= 0`)

---

### 17. Customers (`/customers`)
- **File:** [CustomersPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/CustomersPage.jsx)
- **Access:** Main Admin, Manager, Staff
- **Header Button:** `+ Add customer`
- **Filters:** Search input (`Search this list`)
- **Table — `All customers`:**
  - Columns: `Name` · `Phone` · `City` · `Bills` · `Total bought`
- **Modal — `New customer`:**
  - `Name` (required)
  - `Phone` (required, min 10 digits)
  - `City` (optional)

---

### 18. Customer Ledger (`/ledger`)
- **File:** [LedgerPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/LedgerPage.jsx)
- **Access:** Main Admin, Manager
- **KPI Cards (2):** `Total to collect` (sub: customer count), `Collected` (total payments received)
- **Filters:** Search input (`Search this list`)
- **Tables (3):**
  1. **`Customers with balance`**
     - Columns: `Customer` · `Phone` · `Bills due` · `Balance` · `Actions` (`Receive payment`)
  2. **`Bills with balance`**
     - Columns: `Invoice` · `Date` · `Customer` · `Amount` · `Status` (`₹X due`) · `Actions` (`View`)
  3. **`Payments received`**
     - Columns: `Date` · `Customer` · `Amount` · `Method`
- **Modal — `Receive payment: <customer>`:**
  - `Amount (₹)` (`> 0` and `<= customer due`, settled oldest bill first / FIFO)
  - `Method` (`Cash`, `UPI`, `Card`)

---

### 19. Sales Return (`/returns`)
- **File:** [ReturnsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ReturnsPage.jsx)
- **Access:** Main Admin (all branches), Manager (own branch)
- **Header Button:** `+ New return` (disabled if no active invoices exist)
- **KPI Cards (3):** `Returned units` (sub: return record count), `Total return value` (stock restored), `Total refunded` (paid back to customers)
- **Filters:**
  - Search input (`Search bill, branch, product, staff, reason...`)
  - Branch chips (Main Admin only): `All branches` + each branch
- **Table — `Returned products (N)`:**

  | Column | Description |
  |---|---|
  | `Date` | Return date |
  | `Branch` | Branch name (bold) |
  | `Invoice` | Bill / invoice number (monospace) |
  | `Product` | Returned product name (bold) |
  | `Qty` | Returned quantity |
  | `Value` | Discount-adjusted return value (₹) |
  | `Refunded` | Cash/amount refunded to customer (₹) |
  | `Taken by` | Staff / Manager / Main Admin who logged return |
  | `Reason` | Return reason |

- **Modal — `New sales return`:**
  - `Bill / Invoice number` (text + datalist + `Find bill` button)
  - Read-only bill info strip: Invoice No., Branch, Customer, Paid
  - `Product to return (from this bill only)` (dropdown showing Sold, Returned, Returnable)
  - `Return quantity (max X)` (integer `1..left`)
  - `Money back to customer (₹)` (auto-filled with suggested refund, editable up to bill's paid amount)
  - `Reason` (required)
  - Live inline summary showing remaining sold units, return value, and refund amount

---

### 20. IMEI & Warranty (`/imei`)
- **File:** [ImeiPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ImeiPage.jsx)
- **Access:** Main Admin, Manager, Staff
- **Filters:** Search input (`Search this list` — matches IMEI, customer, invoice, phone name)
- **Table — `<N> handsets`:**
  - Columns: `IMEI` · `Phone` · `Customer` · `Invoice` · `Sold on` · `Warranty till` (+1 year) · `Status` (`In warranty` / `Returned` / `Bill cancelled`) · `Actions` (`View bill`)

---

### 21. Expenses (`/expenses`)
- **File:** [ExpensesPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ExpensesPage.jsx)
- **Access:** Main Admin, Manager
- **Header Button:** `+ Add expense`
- **KPI Cards (3):** `Gross profit` (excl. GST), `Expenses`, `Net profit` (`Gross profit − expenses`)
- **Chart (1):** `Where money is spent` (Donut — expenses by type)
- **Table — `All expenses`:**
  - Columns: `Date` · `Type` · `Amount` · `Note`
- **Modal — `New expense`:**
  - `Type` (`Rent`, `Electricity`, `Salary`, `Transport`, `Other`)
  - `Amount (₹)` (required, `> 0`)
  - `Note` (optional)

---

### 22. Staff & Managers (`/staff`)
- **File:** [StaffPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/StaffPage.jsx)
- **Access:** Main Admin, Manager (scoped strictly to active branch)
- **Header Button:** `+ Add account`
- **Table — `<shop> accounts (N)`:**
  - Columns: `Name` (appends `(You)` for current user) · `Email` · `Role` (`Manager` / `Staff`) · `Status` (`Active` / `Inactive`) · `Actions` (`Deactivate`/`Activate`, `Delete` — hidden for own account)
- **Modal — `Add account (<shop>)`:**
  - `Full name` (required)
  - `Email (Login ID)` (required, globally unique)
  - `Role` (`Staff` / `Manager`)
  - `Password (min 6 characters)` (required)
- **Confirm Modal:** `Delete account <name>?`

---

### 23. Settings (`/settings`)
- **File:** [SettingsPage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/SettingsPage.jsx)
- **Access:** Main Admin, Manager
- **Header Button:** `Edit settings`
- **Table — `Business`:**
  - Columns: `Setting` · `Value`
  - Rows:
    1. `Shop name`
    2. `Address`
    3. `GSTIN`
    4. `Invoice prefix`
    5. `Default GST % (new products)`
    6. `Price type` (`MRP, GST included`, fixed)
- **Modal — `Business settings`:**
  - `Shop name` (required)
  - `Address`
  - `GSTIN`
  - `Invoice prefix`
  - `Default GST %` (required, `>= 0`)

---

### 24. Profile (`/profile`)
- **File:** [ProfilePage.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/pages/ProfilePage.jsx)
- **Access:** Main Admin, Manager, Staff
- **Table — `My account`:**
  - Columns: `Field` · `Value`
  - Rows:
    1. `Name`
    2. `Email (Login ID)`
    3. `Role` (`Main Admin (All Branches)` / `Manager` / `Staff`)
    4. `Branch / Shop` (`All branches (HQ access)` or branch name)
