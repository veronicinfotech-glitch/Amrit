# 🥛 Amrit Milk Report - Database & Architecture Status

> [!NOTE]
> ### 🟢 System Status & Health Summary
> - **Node.js Backend**: Express.js REST API on Port `5000` (`backend/server.js`) — ✅ **WORKING**
> - **Frontend**: Web Client (`frontend/public/`) & Android APK WebView (`android-app/`) — ✅ **WORKING**
> - **Local SQLite DB**: `data/swat_milk_report.sqlite` with WAL Mode & Foreign Keys — ✅ **WORKING** (15 Members, 378 Collections, Centers, Settings)
> - **Firebase Cloud DB**: Google Firestore Project `amrit-c0ccf` — ✅ **CONNECTED & SYNCED**
> - **Real-time Sync**: Automatic sync between SQLite, Frontend localStorage, and Firestore Cloud — ✅ **ACTIVE**
>
> **Quick Start Commands:**
> ```bash
> # Start Node.js Backend Server
> cd backend && npm start
> 
> # Setup / Seed SQLite & Firebase Firestore
> npm run db:setup
> ```

---

## 1. Overview & Technology Stack

### 🚀 Backend Runtime: **Node.js with Express.js**
- **Application Name**: **Amrit Milk Report (અમૃત મિલ્ક રિપોર્ટ / अमृत)**
- **Runtime Environment**: Node.js (`v18+` / `v20+` / `v26+`)
- **Web Framework**: Express.js (`v4.18.2`)
- **Port**: `5000`
- **Server Entry Point**: `backend/server.js`

```
┌────────────────────────────────────────────────────────┐
│                   Frontend Clients                     │
│  - Amrit Web App (HTML5 / Tailwind CSS / JS)           │
│  - Amrit Android App (WebView Native Hardware Bridge)  │
└──────────────────────────┬─────────────────────────────┘
                           │ HTTP REST / JSON
                           ▼
┌────────────────────────────────────────────────────────┐
│           Node.js + Express Backend Engine             │
│  - Authentication (JWT + Role-Based Access)            │
│  - Shift Milk Delivery / Collection Processing         │
│  - Real-time Rate Calculation Engine                   │
│  - Batch Synchronization & Offline Replay Queue        │
│  - Audit Logging & Soft Deletion Engine                │
└──────────────┬───────────────────────────┬─────────────┘
               │                           │
               ▼                           ▼
┌───────────────────────────┐ ┌───────────────────────────┐
│     SQLite Database       │ │   Firebase Cloud Firestore│
│  - File: amrit_milk.db    │ │  - Real-time Multi-Device │
│  - WAL Mode (High Speed)  │ │  - amrit_collections      │
│  - Relational Integrity   │ │  - amrit_members          │
│  - Local Data Persistence │ │  - amrit_rate_charts      │
│  - Zero-Latency Access    │ │  - amrit_daily_summaries  │
└───────────────────────────┘ └───────────────────────────┘
```

---

## 2. Firebase Cloud Firestore Collections & Local Database

The system utilizes a dual-engine persistence layer:
- **Local Relational Database**: SQLite with WAL (Write-Ahead Logging) mode and foreign keys enabled.
- **Cloud Database**: Google Firebase Cloud Firestore with automatic offline caching and synchronization.

### 📋 1. Collection: `amrit_collections` (Orders & Deliveries)
Stores every milk delivery / order record for customers per shift.

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `id` | String / Integer | Unique order record ID (e.g. `ORD-1001`) |
| `offline_id` | String | Client UUID for offline deduplication (`OFF-...`) |
| `member_id` | Integer | Customer / Farmer reference ID |
| `member_code` | String | Member Code (e.g. `AMRIT-0001`) |
| `member_name` | String | Customer Full Name (e.g. `Rajeshbhai Patel`) |
| `mobile` | String | Customer Contact Number |
| `village` | String | Customer Village / Route |
| `session` | String | Shift: `'morning'` (સવાર) or `'evening'` (સાંજ) |
| `collection_date`| String | Date string (`YYYY-MM-DD`) |
| `collection_time`| String | Time string (e.g. `07:30 AM`) |
| `product_id` | Integer | Product ID (Taaza, Gold, Shakti, Buffalo, etc.) |
| `product_name` | String | Milk / Product type name |
| `milk_type` | String | `'cow'` (ગાય) or `'buffalo'` (ભેંસ) |
| `quantity` | Number | Volume in Liters (e.g. `2.0`) |
| `fat` | Number | Fat percentage (e.g. `4.0`) |
| `snf` | Number | Solids-Not-Fat percentage (e.g. `8.5`) |
| `rate` | Number | Calculated Price per Liter (₹) |
| `amount` | Number | Total Money (`quantity * rate`) (₹) |
| `status` | String | `'pending'` (ચાલુ / Active) or `'completed'` (પૂર્ણ / Done) |
| `completed_at` | Timestamp | Timestamp when marked completed |
| `is_deleted` | Integer / Boolean | Soft delete indicator (`0` = active, `1` = deleted) |
| `created_at` | Timestamp | Creation timestamp |
| `updated_at` | Timestamp | Last update timestamp |

---

### 👥 2. Collection: `amrit_members` (Customers / Farmers)
Stores registered dairy farmers and delivery members.

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `id` | Integer | Member ID |
| `member_code` | String | Unique Code (e.g. `AMRIT-0001`) |
| `full_name` | String | Full Name |
| `mobile` | String | Mobile Number |
| `village` | String | Village / Route Location |
| `bank_name` | String | Bank Name |
| `bank_account_no`| String | Bank Account Number |
| `default_milk_type`| String | Preferred Milk Type (`cow` / `buffalo`) |
| `is_active` | Boolean | Active status |

---

### 📈 3. Collection: `amrit_rate_charts` (Pricing & Formulas)
Stores formula and matrix charts for Fat/SNF based milk pricing.

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `product_id` | Integer | Product Identifier |
| `product_name` | String | Product Name (Taaza, Shakti, Gold, Buffalo) |
| `milk_type` | String | `'cow'` or `'buffalo'` |
| `base_fat` | Number | Base Fat percentage |
| `base_snf` | Number | Base SNF percentage |
| `rate` | Number | Benchmark Rate per Liter (₹) |
| `pack_type` | String | Packaging (`500 ml`, `1 Ltr`, `6 Ltr`, `180 ml`) |

---

### 📊 4. Collection: `amrit_daily_summaries`
Maintains pre-aggregated shift and daily metrics for instant dashboard and reporting performance.

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `date` | String | Date string (`YYYY-MM-DD`) |
| `session` | String | `'morning'` or `'evening'` |
| `total_orders` | Integer | Total recorded orders count |
| `active_orders` | Integer | Pending delivery count |
| `completed_orders`| Integer | Delivered orders count |
| `total_liters` | Number | Total Milk Volume (L) |
| `total_amount` | Number | Total Gross Money Amount (₹) |
| `average_fat` | Number | Weighted Average Fat % |

---

## 3. Order Status Lifecycle

```
1. Add Order
   └─► Status: 'pending' (ચાલુ / Active)
       • Displays in Dashboard Active Orders Show Box
       • Real-time synced to SQLite and Firebase 'amrit_collections'

2. Complete Order (Click '✓ ઓર્ડર પૂર્ણ કરો' Right Checkmark)
   └─► Status: 'completed' (પૂર્ણ / Completed)
       • Instantly removed from Active Orders box
       • Stored securely in Order History (ઓર્ડર હિસ્ટ્રી)
       • Completion timestamp recorded

3. Update & Delete
   └─► ✏️ Update: Live recalculation of Qty, Fat, Rate, and Amount.
   └─► 🗑️ Delete: Soft-deleted with audit logging.

4. Comprehensive PDF Export
   └─► Tabular report of all orders with Date & Time, Customer details, Liters, Rates, and Grand Totals.
```

---

## 4. How to Run the Backend Server

```bash
# Navigate to workspace
cd /home/vijay-odedra/Documents/vero-milk

# Start Node.js backend
cd backend && npm start
```
