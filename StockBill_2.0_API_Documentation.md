# StockBill 2.0 — REST API Specification & Backend Documentation

Production-ready REST API blueprint for migrating StockBill 2.0 from browser `localStorage` to a multi-branch **Node.js + Express + Database** backend. Every endpoint maps directly to existing frontend pages and [App.jsx](file:///d:/fullstack/StockBill-2.0-main/frontend/src/App.jsx) handlers.

---

## 1. API Conventions & Global Rules

| Rule | Standard |
|---|---|
| **Base URL** | `https://<domain>/api/v1` (local dev: `http://localhost:5000/api/v1`) |
| **Content-Type** | `application/json; charset=utf-8` |
| **Authentication** | `Authorization: Bearer <jwt_token>` on all protected routes |
| **Branch Scoping** | `Admin` (Manager) & `Staff` are **always locked** to `req.user.branchId` (server ignores any client-sent `branchId`). `MainAdmin` may pass header `x-branch-id: <branchId>` or query `?branchId=<branchId>` on branch-scoped endpoints. |
| **Currency Unit** | **Integer Paise** (`₹100 = 10000`). Server **never trusts** client-calculated totals/GST/discounts — always recomputes server-side from authoritative DB product prices. |
| **Dates** | ISO strings: `YYYY-MM-DD` for business dates (`date`), ISO-8601 UTC (`createdAt`, `updatedAt`) for audit timestamps. |
| **Pagination** | Query params `?page=1&limit=10` (default `limit=10` matching `DataTable.jsx`, max `limit=100`). |
| **Invoice Numbers** | Since invoice numbers contain slashes (e.g. `INV/2627/00004`), prefer internal `id` in path params (`/:id`) or URL-encoded `no` (`INV%2F2627%2F00004`) / query param `?no=`. |
| **Role Labels** | Internal DB/JWT roles: `'MainAdmin'` (Owner HQ), `'Admin'` (displayed as Manager), `'Staff'`. |

### Standard Success Response
```json
{
  "success": true,
  "message": "Invoice saved and stock updated.",
  "data": { },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```
*(Omit `meta` on non-paginated single-object endpoints.)*

### Standard Error Response
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Only 3 of Nova 5G 128GB in stock.",
    "details": { "productId": 1, "available": 3, "requested": 5 }
  }
}
```

### HTTP Status & Domain Error Codes
| Status | Usage | Example `error.code` |
|---|---|---|
| `200 OK` | Successful GET / PATCH / action | — |
| `201 Created` | Resource created (branch, product, invoice, etc.) | — |
| `400 Bad Request` | Invalid input / business rule violation | `VALIDATION_ERROR`, `CATEGORY_NOT_EMPTY`, `INVALID_IMEI`, `CREDIT_CUSTOMER_REQUIRED`, `NEGATIVE_STOCK`, `REFUND_EXCEEDS_PAID` |
| `401 Unauthorized` | Missing, expired, or invalid JWT / wrong login | `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `ACCOUNT_INACTIVE` |
| `403 Forbidden` | Role or branch access denied | `FORBIDDEN_ROLE`, `FORBIDDEN_BRANCH`, `SELF_ACTION_BLOCKED` |
| `404 Not Found` | Resource / invoice / branch not found | `NOT_FOUND`, `INVOICE_NOT_FOUND` |
| `409 Conflict` | Duplicate unique value / already sold IMEI / cancelled bill | `EMAIL_EXISTS`, `DUPLICATE_SKU`, `IMEI_ALREADY_SOLD`, `INVOICE_ALREADY_CANCELLED`, `INSUFFICIENT_STOCK` |
| `500 Server Error` | Unexpected server/DB error | `INTERNAL_ERROR` |

---

## 2. Recommended Backend Folder Structure

Matches the existing scaffolded directories in `backend/src/`:

```text
backend/
├── .env                          # PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, CORS_ORIGIN
├── package.json
└── src/
    ├── server.js                 # Entry point & Express app setup
    ├── config/
    │   └── db.js                 # DB connection (PostgreSQL / MongoDB / MySQL)
    ├── middleware/
    │   ├── auth.js               # verifyJwt, requireRole(...roles)
    │   ├── branchScope.js        # Resolves req.activeBranchId safely
    │   └── errorHandler.js       # Global JSON error responder
    ├── models/                   # Branch, User, Product, Invoice, Customer, Supplier, Purchase, History, Return, Payment, Expense
    ├── utils/
    │   ├── money.js              # Paise integer helpers
    │   ├── billing.js            # calcInvoice (GST-inclusive), getInvoiceDue, getBarcode, getNetItems
    │   ├── csv.js                # CSV row validator
    │   └── starterProducts.js    # DEFAULT_CATS & 24 starter items
    ├── services/
    │   ├── invoiceService.js     # Transactional bill create / cancel / return logic
    │   ├── ledgerService.js      # Transactional FIFO payment settlement
    │   └── analyticsService.js   # Dashboard, Reports & HQ aggregation queries
    ├── controllers/              # auth, hq, branch, staff, category, product, inventory, history, supplier, purchase, customer, ledger, invoice, return, imei, expense, report
    └── routes/
        └── index.js              # Mounts all /api/v1/* routers
```

---

## 3. Complete Endpoint Reference

### 3.1 Auth & Profile (`/api/v1/auth`)

| Method | Endpoint | Access | Frontend Page | Description |
|---|---|---|---|---|
| `POST` | `/auth/register` | Public | `LoginPage` | Register new Shop Branch (`Admin` + branch + optional 24 starter products) or `MainAdmin` |
| `POST` | `/auth/login` | Public | `LoginPage` | Sign in with email & password, returns JWT + user + active branch |
| `POST` | `/auth/logout` | Any Auth | `Sidebar` / `PageJumpModal` | Revoke refresh token / clear auth cookie |
| `GET` | `/auth/me` | Any Auth | `ProfilePage` / App bootstrap | Fetch signed-in user profile & assigned branch |
| `PATCH` | `/auth/me/password` | Any Auth | *(Recommended)* | Update own password (requires `currentPassword` & `newPassword`) |

#### `POST /auth/register` — Request Body
```json
{
  "accountType": "BranchAdmin",
  "shopName": "Vadodara Main",
  "address": "Alkapuri, Vadodara, Gujarat",
  "name": "Rahul Patel",
  "email": "rahul@shop.com",
  "password": "StrongPassword123",
  "loadSampleProducts": true
}
```
*(For `accountType: "MainAdmin"`, omit `shopName`, `address`, and `loadSampleProducts`.)*

#### `POST /auth/login` — Response (`200`)
```json
{
  "success": true,
  "data": {
    "token": "<jwt_token>",
    "user": {
      "id": "usr_123",
      "branchId": "br_456",
      "name": "Rahul Patel",
      "email": "rahul@shop.com",
      "role": "Admin",
      "roleLabel": "Manager",
      "active": true
    },
    "branch": {
      "id": "br_456",
      "name": "Vadodara Main",
      "address": "Alkapuri, Vadodara",
      "gstin": "",
      "prefix": "INV/2627/",
      "tax": "18",
      "cats": ["Mobiles", "Audio", "Chargers", "Cables", "Computer", "Accessories"]
    }
  }
}
```
> **Security:** Never return `password` or `passwordHash` in any API response.

---

### 3.2 Main Admin HQ (`/api/v1/hq`) — `MainAdmin` Only

| Method | Endpoint | Frontend Page | Query Params | Description |
|---|---|---|---|---|
| `GET` | `/hq/overview` | `HqOverviewPage` | `chartRange=week\|month` | Global KPIs, top customer/sales shops, 5 charts & branch summary table |
| `GET` | `/hq/branches` | `HqOverviewPage` / `Header` | — | List all branches with live summary metrics |
| `POST` | `/hq/branches` | `HqOverviewPage` / `HqBranchesPage` | — | Create a new branch (`shopName`, `address?`, `loadSampleProducts`) |
| `GET` | `/hq/branches/:branchId` | `HqBranchesPage` | — | Branch KPIs, low stock list, staff work, udhar bills, customers |
| `DELETE` | `/hq/branches/:branchId` | `HqOverviewPage` / `HqBranchesPage` | — | **Transactional cascade delete** of branch & all its records (keeps `MainAdmin` safe) |
| `GET` | `/hq/staff-activity` | `HqStaffActivityPage` | `branchId=`, `action=`, `search=`, `page=`, `limit=` | KPIs, sales/bills charts, staff performance ranking & filterable cross-branch activity log |
| `GET` | `/hq/customers` | `HqCustomersPage` | `branchId=`, `udharOnly=true\|false`, `search=`, `page=`, `limit=` | Global customer directory & udhar balances across all branches |

---

### 3.3 Branch Settings (`/api/v1/branches`)

| Method | Endpoint | Access | Frontend Page | Description |
|---|---|---|---|---|
| `GET` | `/branches/current` | Any Auth | `Header` / `SettingsPage` | Active branch details (respects `x-branch-id` for `MainAdmin`) |
| `PATCH` | `/branches/current/settings` | `MainAdmin`, `Admin` | `SettingsPage` | Update `name`, `address`, `gstin`, `prefix`, `tax` |

#### `PATCH /branches/current/settings` — Request Body
```json
{
  "name": "Vadodara Main",
  "address": "Alkapuri Road, Vadodara",
  "gstin": "24AAAAA0000A1Z5",
  "prefix": "INV/2627/",
  "tax": "18"
}
```
*Validation:* `name` required; `tax` numeric `>= 0`. Does **not** overwrite `cats`.

---

### 3.4 Staff & Managers (`/api/v1/staff`) — `MainAdmin`, `Admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/staff` | `MainAdmin`, `Admin` | List accounts strictly inside active branch |
| `POST` | `/staff` | `MainAdmin`, `Admin` | Create `Staff` or `Admin` (Manager) account; globally unique email; bcrypt hash password |
| `PATCH` | `/staff/:id/status` | `MainAdmin`, `Admin` | Activate / deactivate (`{ "active": false }`); blocks self-deactivation (`403`) |
| `DELETE` | `/staff/:id` | `MainAdmin`, `Admin` | Permanently delete account; blocks self-deletion (`403`) |

#### `POST /staff` — Request Body
```json
{
  "name": "Kiran Shah",
  "email": "kiran@shop.com",
  "role": "Staff",
  "password": "TempPassword123"
}
```
*Validation:* `role` must be `'Staff'` or `'Admin'` (cannot create `'MainAdmin'` here).

---

### 3.5 Categories (`/api/v1/categories`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/categories` | Any Auth | List branch categories with `productCount` |
| `POST` | `/categories` | `MainAdmin`, `Admin` | Add category (`{ "name": "Gaming" }`, unique case-insensitive within branch) |
| `PATCH` | `/categories/:name` | `MainAdmin`, `Admin` | Rename category (`{ "newName": "Gaming Gear" }`) — **updates all matching products in branch** |
| `DELETE` | `/categories/:name` | `MainAdmin`, `Admin` | Delete category — **returns `400 CATEGORY_NOT_EMPTY` if any product uses it** |

*(Tip: Using an internal `categoryId` in SQL/MongoDB is cleaner if names contain spaces or special characters.)*

---

### 3.6 Products & CSV Bulk Import (`/api/v1/products`)

| Method | Endpoint | Access | Frontend Page | Description |
|---|---|---|---|---|
| `GET` | `/products` | Any Auth | `ProductsPage` / `BillingPage` | Paginated product list (`?search=&category=&active=&page=&limit=`) |
| `GET` | `/products/lookup` | Any Auth | `BillingPage` | Scan barcode / partial SKU / name (`?q=MOB`, max 8 suggestions) |
| `GET` | `/products/:id` | Any Auth | — | Single product details |
| `POST` | `/products` | `MainAdmin`, `Admin` | `ProductsPage` | Create product (auto-creates new category; logs `PURCHASE` history if `stock > 0`) |
| `PATCH` | `/products/:id` | `MainAdmin`, `Admin` | `ProductsPage` | Edit `name`, `sku`, `cat`, `cost`, `price`, `min`, `rate?`, `hsn?` |
| `PATCH` | `/products/:id/status` | `MainAdmin`, `Admin` | `ProductsPage` | Toggle active state (`{ "active": true\|false }`) |
| `POST` | `/products/import` | `MainAdmin`, `Admin` | `CsvImportPanel` | Bulk import validated rows (auto-creates missing categories, logs opening stock `PURCHASE`) |
| `POST` | `/products/starter` | `MainAdmin`, `Admin` | `ProductsPage` / `BillingPage` | Seed 24 starter mobile & accessories products into active branch |

> **RBAC Field Masking:** For `role === 'Staff'`, **omit `cost` (purchase price)** from every product response!

#### `POST /products` — Request Body
```json
{
  "name": "Gaming Finger Band",
  "sku": "GMG-FB1",
  "cat": "Gaming",
  "cost": 6000,
  "price": 19900,
  "stock": 50,
  "min": 10,
  "rate": 18,
  "hsn": "9504"
}
```
*Note:* `cost` & `price` are integer **paise**. `barcode` is computed as `"890" + String(id).padStart(10, "0")`.

---

### 3.7 Inventory & Stock History (`/api/v1/inventory`, `/api/v1/history`) — `MainAdmin`, `Admin`

| Method | Endpoint | Access | Frontend Page | Query Params | Description |
|---|---|---|---|---|---|
| `GET` | `/inventory` | `MainAdmin`, `Admin` | `InventoryPage` | `lowOnly=`, `search=`, `page=`, `limit=` | KPIs (`totalUnits`, `stockValue`, `lowCount`), category unit/value charts, stock rows |
| `POST` | `/inventory/adjust` | `MainAdmin`, `Admin` | `InventoryPage` | — | Atomic stock adjustment + `ADJUSTMENT` history log |
| `GET` | `/history` | `MainAdmin`, `Admin` | `HistoryPage` | `type=`, `search=`, `page=`, `limit=` | Immutable audit log (`type`: `SALE\|PURCHASE\|RETURN\|ADJUSTMENT\|CANCEL`) |

#### `POST /inventory/adjust` — Request Body
```json
{
  "productId": 12,
  "change": -2,
  "reason": "Damaged during display setup"
}
```
*Validation:* `change` must be a non-zero integer; `product.stock + change >= 0`; `reason` required.

---

### 3.8 Suppliers & Purchases (`/api/v1/suppliers`, `/api/v1/purchases`) — `MainAdmin`, `Admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/suppliers` | `MainAdmin`, `Admin` | List suppliers with `purchasesCount` (`?search=&page=&limit=`) |
| `POST` | `/suppliers` | `MainAdmin`, `Admin` | Create supplier (`name`, `phone` min 10 digits, `city?`) |
| `GET` | `/purchases` | `MainAdmin`, `Admin` | Purchase history (`?page=&limit=`) |
| `POST` | `/purchases` | `MainAdmin`, `Admin` | **Transactional** purchase save: if `productName` matches existing branch product (case-insensitive), increments `stock` & updates `cost`; logs `PURCHASE` history |

#### `POST /purchases` — Request Body
```json
{
  "supplier": "Shree Mobile Distributors",
  "productName": "Tempered Glass",
  "qty": 50,
  "cost": 4000
}
```

---

### 3.9 Customers & Customer Ledger (`/api/v1/customers`, `/api/v1/ledger`)

| Method | Endpoint | Access | Frontend Page | Description |
|---|---|---|---|---|
| `GET` | `/customers` | Any Auth | `CustomersPage` | List customers with `billsCount` & `totalBought` (`?search=&page=&limit=`) |
| `POST` | `/customers` | Any Auth | `CustomersPage` | Add customer (`name`, `phone` min 10 digits, `city?`) |
| `GET` | `/ledger` | `MainAdmin`, `Admin` | `LedgerPage` | KPIs (`totalToCollect`, `totalCollected`), customers with balance, due bills, payments list (`?search=`) |
| `POST` | `/ledger/payments` | `MainAdmin`, `Admin` | `LedgerPage` | **Transactional FIFO payment settlement** against customer's oldest unpaid active invoices |
| `GET` | `/ledger/payments` | `MainAdmin`, `Admin` | `LedgerPage` | Paginated payment receipts (`?page=&limit=`) |

#### `POST /ledger/payments` — Request Body
```json
{
  "customerName": "Maheshbhai Patel",
  "amount": 500000,
  "method": "UPI"
}
```
*Validation:* `amount > 0` and `amount <= customerTotalDue` (in paise); `method` ∈ `['Cash', 'UPI', 'Card']`.

---

### 3.10 Billing & Invoices (`/api/v1/invoices`)

| Method | Endpoint | Access | Frontend Page | Description |
|---|---|---|---|---|
| `GET` | `/invoices` | Any Auth | `InvoicesPage` | `?branchId=&status=all\|paid\|due\|cancelled&search=&page=&limit=`. **MainAdmin:** all branches (`branchName`, `by`); **Admin:** own branch; **Staff:** `byUserId === req.user.id` only |
| `GET` | `/invoices/next-number` | Any Auth | `BillingPage` | Preview next invoice number (`branch.prefix + 5 digits`) |
| `GET` | `/invoices/:id` | Any Auth | `InvoiceDetailPage` | Invoice details, computed GST breakdown, WhatsApp share link (`Staff` only own bills) |
| `POST` | `/invoices` | Any Auth | `BillingPage` | **Transactional bill create** — server validates stock, IMEIs, customer credit rule & recomputes GST totals |
| `POST` | `/invoices/:id/cancel` | `MainAdmin`, `Admin` | `InvoiceDetailPage` | **Transactional bill cancel** — sets `CANCELLED`, restores non-returned item qty to stock, logs `CANCEL` |

#### `POST /invoices` — Request Body
```json
{
  "cust": "Maheshbhai Patel",
  "phone": "9876543210",
  "items": [
    {
      "productId": 1,
      "qty": 1,
      "imei": ["356938035643809"]
    },
    {
      "productId": 21,
      "qty": 2
    }
  ],
  "disc": 5,
  "paid": 1000000,
  "method": "UPI"
}
```
*Server Validations (inside DB Transaction):*
1. `items.length >= 1` and `0 <= disc <= 100`.
2. Every item exists, belongs to active branch, is `active`, and `qty <= product.stock` (row-level lock recommended to prevent overselling).
3. For `cat === 'Mobiles'`: exactly `qty` unique 15-digit IMEIs, none currently sold on another active non-returned invoice line.
4. Compute `sub`, `discount`, `total`, `taxable`, `cgst`, `sgst` **on the server** from authoritative DB product `price` & `rate`.
5. Validate `0 <= paid <= total`. If `paid < total`, customer `name` + valid 10-digit `phone` are **mandatory** (Walk-in blocked).
6. Auto-create customer record if phone not yet saved (reject duplicate name with different phone).
7. Generate unique sequential invoice number atomically (`branch.prefix + paddedSeq`).
8. Deduct stock, insert `invoice`, and insert `SALE` entries in `history` with `byUserId: req.user.id`.

---

### 3.11 Sales Return (`/api/v1/returns`) — `MainAdmin`, `Admin`

| Method | Endpoint | Access | Query Params | Description |
|---|---|---|---|---|
| `GET` | `/returns` | `MainAdmin`, `Admin` | `branchId=`, `search=`, `page=`, `limit=` | Returned products list + KPIs (`returnedUnits`, `totalValue`, `totalRefunded`). MainAdmin sees all branches unless filtered |
| `GET` | `/returns/lookup-invoice` | `MainAdmin`, `Admin` | `no=INV/2627/00004` | Find active invoice & return only returnable lines (`soldQty`, `retBefore`, `left`) |
| `POST` | `/returns` | `MainAdmin`, `Admin` | — | **Transactional return** — updates invoice line `ret`, `returned`, `paid`, restores stock, writes `returns` & `RETURN` history |

#### `POST /returns` — Request Body
```json
{
  "invoiceNo": "INV/2627/00004",
  "branchId": "br_456",
  "lineIndex": 0,
  "qty": 1,
  "refund": 54900,
  "reason": "1 mouse damaged"
}
```
*Server Validations:* Active invoice only; `1 <= qty <= (line.qty - line.ret)`; `0 <= refund <= invoice.paid`; `reason` required. Server calculates discount-adjusted return `amount` (`round(qty * line.price * (inv.total / grossSub))`).

---

### 3.12 IMEI & Warranty (`/api/v1/imei`)

| Method | Endpoint | Access | Query Params | Description |
|---|---|---|---|---|
| `GET` | `/imei` | Any Auth | `search=`, `page=`, `limit=` | Lists sold handsets with `imei`, `phone`, `customer`, `invoiceNo`, `soldOn`, `warrantyTill` (`soldOn + 1 year`), `status` (`In warranty` / `Returned` / `Bill cancelled`) |

---

### 3.13 Expenses (`/api/v1/expenses`) — `MainAdmin`, `Admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/expenses` | `MainAdmin`, `Admin` | Expenses list (`?page=&limit=`), KPIs (`grossProfit`, `totalExpenses`, `netProfit`), & `byType` donut totals |
| `POST` | `/expenses` | `MainAdmin`, `Admin` | Add expense (`type`: `Rent\|Electricity\|Salary\|Transport\|Other`, `amount > 0` paise, `note?`) |

---

### 3.14 Dashboard & Reports (`/api/v1/dashboard`, `/api/v1/reports`) — `MainAdmin`, `Admin`

| Method | Endpoint | Query Params | Response Payload Highlights |
|---|---|---|---|
| `GET` | `/dashboard` | `chartRange=week\|month`, `topMode=value\|units` | KPIs (`todaySales`, `todayBills`, `yesterdaySales`, `monthSales`, `toCollect`, `unpaidBills`, `lowStockCount`), 4 chart series (`dailySales`, `byCategory`, `byMethod`, `topProducts`), `recentBills` (5), `lowStock[]` |
| `GET` | `/reports` | `range=today\|7d\|month` | KPIs (`sales`, `invoiceCount`, `grossProfit`, `netProfit`, `balanceDue`), 5 chart series (`dailySalesMonth`, `byCategory`, `byMethod`, `bestSellersUnits`, `stockByCategory`), `topProducts` (6), `lowStock[]` |

---

## 4. `App.jsx` Handler → API Endpoint Mapping

| Existing Frontend Handler (`App.jsx`) | Target REST API Call |
|---|---|
| `handleRegister` | `POST /api/v1/auth/register` |
| `handleLogin` | `POST /api/v1/auth/login` |
| `handleLogout` | `POST /api/v1/auth/logout` |
| `handleCreateBranch` | `POST /api/v1/hq/branches` |
| `handleDeleteBranch` | `DELETE /api/v1/hq/branches/:branchId` |
| `handleSaveShop` | `PATCH /api/v1/branches/current/settings` |
| `handleAddStaff` | `POST /api/v1/staff` |
| `handleToggleStaff` | `PATCH /api/v1/staff/:id/status` |
| `handleDeleteStaff` | `DELETE /api/v1/staff/:id` |
| `handleSaveCategory` | `POST /api/v1/categories` or `PATCH /api/v1/categories/:oldName` |
| `handleDeleteCategory` | `DELETE /api/v1/categories/:name` |
| `handleSaveProduct` | `POST /api/v1/products` or `PATCH /api/v1/products/:id` |
| `handleToggleProduct` | `PATCH /api/v1/products/:id/status` |
| `handleImportProducts` | `POST /api/v1/products/import` |
| `handleLoadStarterProducts` | `POST /api/v1/products/starter` |
| `handleAdjustStock` | `POST /api/v1/inventory/adjust` |
| `handleAddSupplier` | `POST /api/v1/suppliers` |
| `handleAddPurchase` | `POST /api/v1/purchases` |
| `handleAddCustomer` | `POST /api/v1/customers` |
| `handleReceivePayment` | `POST /api/v1/ledger/payments` |
| `handleSaveBill` | `POST /api/v1/invoices` |
| `handleCancelBill` | `POST /api/v1/invoices/:id/cancel` |
| `handleReturnItem` | `POST /api/v1/returns` |
| `handleAddExpense` | `POST /api/v1/expenses` |

---

## 5. Recommended Database Indexes & Security Checklist

### Key Database Indexes
- `users`: UNIQUE(`email`), INDEX(`branchId`, `active`)
- `products`: UNIQUE(`branchId`, `sku`), INDEX(`branchId`, `cat`, `active`)
- `invoices`: UNIQUE(`branchId`, `no`), INDEX(`branchId`, `date`, `status`), INDEX(`branchId`, `byUserId`)
- `customers`: INDEX(`branchId`, `phone`), INDEX(`branchId`, `name`)
- `history`: INDEX(`branchId`, `type`, `date`)
- `returns`: INDEX(`branchId`, `no`, `date`)
- `purchases`, `payments`, `expenses`: INDEX(`branchId`, `date`)

### Production Security Checklist
1. **Password Hashing:** `bcrypt` with cost factor `>= 10`; never store or return plaintext passwords.
2. **JWT Authentication:** Short-lived access tokens (`1d` or `15m` + HttpOnly refresh cookie); verify `user.active === true` on every request so deactivated staff lose access immediately.
3. **Strict Branch & Role Enforcement:** Never trust `branchId`, `role`, `byUserId`, `total`, `cgst`, `sgst`, or `amount` from request bodies.
4. **Field Projection:** Strip `cost` from product responses for `Staff`.
5. **Input Validation & Rate Limiting:** Use `zod`/`joi` schemas, `helmet`, strict `CORS`, and rate limiting on `/auth/login` & `/auth/register`.
6. **Atomic Transactions:** Wrap **invoice creation, bill cancellation, sales return, purchase entry, FIFO payment settlement, and branch cascade delete** in DB transactions.
