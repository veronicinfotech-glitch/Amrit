# AMRIT MILK APP — COMPLETE PROJECT DISCOVERY & ARCHITECTURE AUDIT REPORT

**Date of Audit:** November 7, 2026  
**Project Name:** Amrit Milk App (અૃત મિલ્ક રિપોર્ટ / Amrit Milk Report)  
**Client Location:** Rajkot, Gujarat, India  
**Target Domain:** Milk Agency Distribution, Agent Customer Order Collection, Crate Management & Daily Invoicing  
**Audit Status:** Complete & Verified (Inspection Only — No Source Code Modified)

---

## TABLE OF CONTENTS

1. [Executive Summary & Project Overview](#1-executive-summary--project-overview)
2. [Complete Directory & File Structure Audit](#2-complete-directory--file-structure-audit)
3. [Technology Stack Matrix](#3-technology-stack-matrix)
4. [Frontend Architecture & Client-Side Engineering](#4-frontend-architecture--client-side-engineering)
5. [Backend Architecture & Runtime Environment](#5-backend-architecture--runtime-environment)
6. [Database Architecture & Relational Schema Audit](#6-database-architecture--relational-schema-audit)
7. [API Documentation & Endpoint Specification](#7-api-documentation--endpoint-specification)
8. [Feature Implementation Audit & Status Matrix](#8-feature-implementation-audit--status-matrix)
9. [Business Workflow & Operational Data Flow Analysis](#9-business-workflow--operational-data-flow-analysis)
10. [Critical Bugs, Technical Debt & Anomalies](#10-critical-bugs-technical-debt--anomalies)
11. [Security Observations & Vulnerability Assessment](#11-security-observations--vulnerability-assessment)
12. [Incomplete, Broken & Missing Functionality](#12-incomplete-broken--missing-functionality)
13. [Key Files Guide (Must-Read Before Modifying)](#13-key-files-guide-must-read-before-modifying)
14. [Strategic Recommendations for Next Development Phase](#14-strategic-recommendations-for-next-development-phase)

---

## 1. EXECUTIVE SUMMARY & PROJECT OVERVIEW

### 1.1 Project Purpose & Business Context
The **Amrit Milk App** is a specialized milk agency management software developed for a commercial milk distribution business operating in **Rajkot, Gujarat**. In the regional milk distribution ecosystem, **milk agents** act as vital intermediaries between the **central milk distribution agency** (e.g., Amul, Gopal, or independent dairy distributors) and local retail customers (such as tea stalls, grocery shops, sweet makers, and residential bulk consumers).

The application is engineered to empower milk agents to:
1. Maintain client directories of customer accounts with shift preferences (Morning / Evening / Both).
2. Record daily milk pouch orders across 33 commercial product lines (Taaza, Gold, Chai Special, Buffalo Milk, Buttermilk/Chhas, Dahi, etc.).
3. Consolidate pouch quantities into crate counts for logistics and vehicle loading (Tempo loading sheets).
4. Manage client billing balances with regional accounting terms: **Jama (જમા - Credit/Paid)** and **Baki (બાકી - Debit/Due)**.
5. Generate bilingual (Gujarati & English) A4 customer invoices and thermal slips.
6. Share delivery orders and invoices with customers and drivers via WhatsApp and thermal printers.

### 1.2 Evolutionary Origins & The "Dual-System" Architecture
A primary finding of this architecture audit is that **the codebase is an evolutionary hybrid containing two distinct software paradigms**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      AMRIT MILK CODEBASE ORIGIN                        │
├───────────────────────────────────┬────────────────────────────────────┤
│   ORIGINAL FOUNDATION:            │   CURRENT CLIENT MODEL:            │
│   "SWAT Milk Report" / "Vero Milk"│   "Amrit Milk App"                 │
│   (Dairy Collection Center)       │   (Milk Distribution Agency)       │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Farmers pouring raw milk        │ • Agents selling milk pouches      │
│ • FAT, SNF, CLR quality testing   │ • Fixed retail pouch pricing (MRP) │
│ • Variable rate slab charts       │ • 33 specific packaged products    │
│ • 10-day settlement payment cycles│ • Daily morning/evening shifts     │
│ • Milk collection thermal slips   │ • Crate packing & Tempo sheets     │
│ • Native Android Jetpack Compose  │ • WebView Vanilla JS SPA           │
└───────────────────────────────────┴────────────────────────────────────┘
```

1. **The Legacy Foundation ("SWAT Milk Report" / "Vero Milk")**:
   The backend schema (`backend/db/schema.sql`), rate engine (`backend/services/rateEngine.js`), PDF service (`backend/services/pdfService.js`), unit tests (`backend/tests/run-tests.js`), and Android native Kotlin code (`android-app/app/src/main/java/com/swatmilk/report/`) were initially constructed for a **rural milk collection society / dairy cooperative**. In this model, farmers pour raw milk, FAT and SNF are tested using milk analyzers and lactometers (CLR), and payments are settled on 10-day billing cycles.
2. **The Amrit Milk Delivery Layer**:
   Overlaid on top of this foundation is the actual client workflow: **retail milk distribution and crate logistics**. New controllers (`orderController.js`, `productController.js`), new database tables (`tempo_orders`, `products`, `customer_ledger`), and a massive 11,008-line single-page application (`frontend/public/app.js`) were developed to fulfill the Rajkot milk distribution requirements.
3. **Cannoli ERP Scaffolding**:
   Environment templates (`.env.example`) and configuration files retain headers from an earlier template named "Cannoli ERP".

---

## 2. COMPLETE DIRECTORY & FILE STRUCTURE AUDIT

### 2.1 Workspace Root Layout
```
e:\Amrit\
└── Amrit\                                 # Git repository root
    ├── .git/                              # Git metadata (branch: main)
    ├── .env                               # Active server env (CRITICAL: contains secrets)
    ├── .env.example                       # Scaffolding template
    ├── .gitignore                         # Git ignore file
    ├── check_css.js                       # Scratch script (debugging CSS touch properties)
    ├── database.md                        # Documentation of database and Firebase status
    ├── find_main.js                       # Scratch script (locating Android activities)
    ├── firestore.md                       # Firebase quota and multi-year storage calculation
    ├── host.md                            # Free hosting deployment guide (Render / Cloudflare)
    ├── login.md                           # Master credential cheat-sheet & subscription keys
    ├── read_android_activity.js           # Scratch script (reading Android code)
    ├── read_css_lines.js                  # Scratch script (reading line ranges)
    ├── RUN.md                             # Linux run scripts and compilation guide
    ├── test_invoice_verified.pdf          # Test artifact generated during development
    ├── test_landscape_fitted.pdf          # Test artifact (tempo landscape PDF)
    ├── android-app/                       # Native Android Project (Kotlin + Gradle)
    ├── backend/                           # Node.js + Express REST API Server
    ├── data/                              # SQLite database storage directory
    ├── frontend/                          # Client Web Application assets
    └── images/                            # Raw project image assets
```

### 2.2 Backend Module (`backend/`)
```
backend/
├── .env                                   # Backend environment variables
├── .env.example                           # Backend template configuration
├── package.json                           # Dependencies & run scripts
├── package-lock.json                      # Dependency lock tree
├── server.js                              # Main server entry point (Express, port 5000)
├── server.log                             # Runtime server output log
├── test-app-js.js                         # VM sandbox script for validating app.js syntax
├── controllers/                           # REST API Controller layer (17 controllers)
│   ├── auditController.js                 # Audit trail log retrieval
│   ├── authController.js                  # Login, registration, activation codes & backdoors
│   ├── backupController.js                # JSON snapshot backup creation and downloads
│   ├── centerController.js                # Dairy center metadata management
│   ├── collectionController.js            # SWAT raw milk collection CRUD & rate calculations
│   ├── dashboardController.js             # SWAT dairy statistics, 7-day trend aggregations
│   ├── memberController.js                # Customer / Farmer profile management
│   ├── notificationController.js          # In-app notifications
│   ├── orderController.js                 # Amrit tempo orders, crate math, midnight reset
│   ├── paymentController.js               # Cash / UPI payment recording
│   ├── productController.js               # 33 product catalog, favorites, Jama/Baki ledger
│   ├── rateController.js                  # SWAT Fat/SNF slab matrices
│   ├── reportController.js                # SWAT daily collection summaries and PDF exports
│   ├── settingController.js               # Key-value system settings
│   ├── settlementController.js            # SWAT 10-day payment cycle settlement engine
│   ├── syncController.js                  # SWAT offline collection batch sync
│   └── userController.js                  # User account management
├── db/                                    # Database layer
│   ├── db.js                              # Node:sqlite DatabaseSync wrapper, WAL mode
│   ├── schema.sql                         # Relational SQLite DDL (SWAT 13 tables)
│   └── seed.js                            # Seed script for SWAT center, users & rate slabs
├── middleware/                            # Express middlewares
│   ├── audit.js                           # Audit logger inserting into audit_logs table
│   └── auth.js                            # JWT token authentication and role checking
├── routes/
│   └── api.js                             # Master Express router (Public & Protected routes)
├── services/
│   ├── pdfService.js                      # PDFKit service for thermal slips & statements
│   └── rateEngine.js                      # Fat/SNF/CLR rate calculation engine
├── tests/
│   └── run-tests.js                       # Integration test suite for SWAT dairy logic
└── scripts/                               # 206 development, patch, test & migration scripts
    ├── migrate-and-seed-all.js            # Master migration: seeds 33 products & 29 customers
    ├── migrate_order_schema.js            # Alter table script for tempo_orders columns
    ├── setup-all-databases.js             # DB initialization tool (SQLite + Firestore)
    ├── sync-all-to-firestore.js           # 5-hour automated Firestore REST sync engine
    └── [202 patch & testing scripts]      # Scratch patch scripts used during prototyping
```

### 2.3 Frontend Module (`frontend/`)
```
frontend/
└── public/                                # Static web assets served by backend and WebView
    ├── index.html                         # Single-page HTML shell with CDN inclusions
    ├── app.js                             # Monolithic 11,008-line Vanilla JS SPA controller
    ├── styles.css                         # 1,137 lines of custom responsive & print CSS
    ├── html2canvas.min.js                 # HTML-to-Canvas screenshot library (198 KB)
    ├── html2pdf.bundle.min.js             # HTML-to-PDF conversion bundle (905 KB)
    ├── jspdf.umd.min.js                   # Client-side PDF generator (364 KB)
    ├── AmritMilkReport.apk                # 20.9 MB pre-compiled debug APK in web root
    ├── logo.png                           # Amrit Dairy corporate logo (837 KB)
    ├── whatsapp.svg                       # WhatsApp vector icon
    └── images/                            # Static imagery
        ├── logo.png                       # High-res branding logo
        ├── pro1.jpeg to pro7.webp         # Packaged milk product visuals
        ├── upi_qr.png                     # Subscription payment QR code
        └── veroniclogo.png                # Developer / vendor logo
```

### 2.4 Android App Module (`android-app/`)
```
android-app/
├── build.gradle.kts                       # Root Gradle project configuration
├── gradle/wrapper/                        # Gradle wrapper distribution files (v8.x)
└── app/
    ├── build.gradle.kts                   # App-level build file (SDK 34, Compose, Room)
    ├── proguard-rules.pro                 # Obfuscation rules
    └── src/main/
        ├── AndroidManifest.xml            # Permissions, FileProvider, Queries, MainActivity
        ├── assets/                        # EXACT 1:1 DUPLICATE of frontend/public/
        │   ├── index.html                 # Embedded HTML entry point
        │   ├── app.js                     # Embedded 11,008-line app.js
        │   ├── styles.css                 # Embedded styles.css
        │   └── [all libraries & images]   # Identical to frontend/public/
        ├── java/com/swatmilk/report/
        │   ├── MainActivity.kt            # Active launcher: Kotlin WebView & Hardware Bridge
        │   ├── SwatMilkApp.kt             # Application class
        │   ├── data/                      # UNUSED / DEAD CODE (Room DB, DAOs, Retrofit)
        │   └── ui/                        # UNUSED / DEAD CODE (Jetpack Compose screens)
        └── res/                           # Android native resources, icons, XML file providers
```

### 2.5 Data & Assets Module (`data/` & `images/`)
- `data/`: Intended directory for `swat_milk_report.sqlite`. *(Note: Working copy deleted in git status; see Section 6).*
- `images/`: Standalone folder containing original product imagery (`pro1.jpeg` through `pro7.webp`, `whatsapp.svg`).

### 2.6 Identification of Unused, Duplicate, and Stray Files

| Category | File / Path | Issue Description |
| :--- | :--- | :--- |
| **Duplicate Code** | `android-app/app/src/main/assets/*` | Complete duplicate of `frontend/public/*`. Any bugfix made to `frontend/public/app.js` is NOT automatically reflected in the Android APK unless manually copied. |
| **Dead Code** | `android-app/.../ui/*` | 13+ Jetpack Compose screens (`DashboardScreen.kt`, `RapidCollectionScreen.kt`, `MembersScreen.kt`, etc.) are completely bypassed because `MainActivity.kt` exclusively runs a WebView. |
| **Dead Code** | `android-app/.../data/*` | Room Database (`AppDatabase.kt`), DAOs (`CollectionDao`, `MemberDao`), and Retrofit (`SwatMilkApiService.kt`) are compiled into the APK but never invoked. |
| **Stray Root Scripts** | `check_css.js`, `find_main.js`, `read_android_activity.js`, `read_css_lines.js` | One-off Node.js utility scripts left in the workspace root. |
| **Stray Test Artifacts**| `test_invoice_verified.pdf`, `test_landscape_fitted.pdf` | Generated test output PDFs committed/left in root. |
| **Excessive Scripts** | `backend/scripts/` (206 files) | Over 190 one-time patching, regex-replacement, and exploratory scripts cluttering the repository. |
| **Redundant Binary** | `frontend/public/AmritMilkReport.apk` | A 20.9 MB compiled binary placed directly inside the web server public folder. |

---

## 3. TECHNOLOGY STACK MATRIX

| Component | Technology | Version | Purpose / Remarks |
| :--- | :--- | :--- | :--- |
| **Backend Runtime** | Node.js | `>=22.5.0` (Active: `v24.19.0`) | **Strict Dependency**: Uses built-in `node:sqlite`. Will fail on Node 18 or 20. |
| **Backend Framework**| Express.js | `^4.21.2` | REST API routes, static asset delivery, APK downloading. |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) | `^9.0.2` | Stateless Bearer token auth (`30d` expiry). |
| **Password Hashing** | `bcryptjs` | `^2.4.3` | One-way password hashing (with backdoor bypasses). |
| **Local Database** | SQLite via `node:sqlite` | Built-in | Single-file database with WAL mode and foreign key pragmas. |
| **Cloud Database** | Google Firebase Cloud Firestore | Project: `amrit-c0ccf` | Sync engine using unauthenticated direct REST calls. |
| **Server PDF Engine** | `pdfkit` | `^0.16.0` | Server-side thermal receipt & member statement generator. |
| **Frontend Framework**| Vanilla JavaScript (ES6+) | Native | Object-oriented SPA architecture (`SwatMilkApp`). |
| **Frontend Styling** | Tailwind CSS (CDN) + Custom CSS | JIT CDN | Injected via `cdn.tailwindcss.com` + 1,137-line `styles.css`. |
| **Client PDF Engine** | `jspdf` & `html2canvas` | `2.5.1` / `1.4.1` | Client-side DOM canvas rasterization to landscape/portrait PDF. |
| **Mobile Runtime** | Android OS (Native Kotlin) | SDK 34 (Android 14) | WebView container running on MinSdk 24 (Android 7.0+). |
| **Hardware Bridge** | Android `JavascriptInterface` | Custom (`AndroidPrint`) | Bridge to Android `PrintManager`, `FileProvider`, WhatsApp Intent. |
| **Build System** | Gradle (Kotlin DSL) | `8.x` | Compiles native Android APK. |
| **Payment Gateway** | Razorpay Checkout SDK | `v1` (CDN script) | Script referenced in `index.html`; backend integration inactive. |

---

## 4. FRONTEND ARCHITECTURE & CLIENT-SIDE ENGINEERING

### 4.1 Architecture Overview
The frontend is built as a **Single-Page Application (SPA)** written in **pure Vanilla JavaScript** without modern bundlers (such as Vite, Webpack, or Rollup) or declarative component frameworks (React, Vue, or Angular).

All client logic is contained in **`frontend/public/app.js`**, comprising **11,008 lines** inside a single master class named `SwatMilkApp`. When `index.html` loads, it instantiates `window.app = new SwatMilkApp()` and mounts to the DOM container `#phone-viewport-container`.

```
┌────────────────────────────────────────────────────────────────────────┐
│                     FRONTEND CLIENT ARCHITECTURE                       │
├────────────────────────────────────────────────────────────────────────┤
│                           index.html                                   │
│  ├── CDNs: Tailwind CSS, Google Fonts, Lucide Icons, Firebase Compat   │
│  ├── Local JS: html2canvas, jspdf, html2pdf                            │
│  └── DOM Containers: #phone-viewport-container, #modal-container       │
├────────────────────────────────────────────────────────────────────────┤
│                     SwatMilkApp (app.js - 11,008 lines)                 │
│  ├── State Manager (localStorage-first cache architecture)             │
│  ├── Router / Viewport Switcher (dashboard, order, customers, etc.)   │
│  ├── Order & Crate Mathematics Engine (Pouches to Crates)              │
│  ├── Invoicing & Accounting Engine (Jama / Baki live computation)      │
│  ├── HTML Rendering Engine (Direct template string injection)          │
│  └── AndroidPrint Hardware Bridge Connector (Window.AndroidPrint)       │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.2 State Management & Offline-First Strategy
The frontend uses an **offline-first `localStorage` caching pattern**. Nearly all master entities are persisted directly in the user's browser storage:
- `amrit_products_cache`: Array of 33 commercial product objects with prices, pack types, and crate pouch capacities.
- `amrit_members_cache` / User-Scoped Keys: Registry of client accounts with current Jama/Baki balances and shift flags.
- `amrit_orders_cache` / User-Scoped Keys: Stored orders categorized by calendar date and session.
- `amrit_subscription_expiry` & `amrit_local_codes`: Paywall authorization status and local activation codes.
- `amrit_tempo_cleared_<date>`: Tracks whether the tempo dispatch batch for a given day has been cleared/printed.

### 4.3 Screen Router & Navigation
The bottom navigation bar (`#bottom-navbar`) controls view rendering via `app.navigate(screenId)`:
1. **`dashboard` (હોમ / Home)**:
   - Displays the **Tempo Sheet** launcher banner.
   - Shows customer cards with delivery indicators, shift badges (સવાર / સાંજ), and instant order status.
   - Houses the shift filter (`All`, `Morning`, `Evening`, `Cleared`).
2. **`order` / `new-order` (ઓર્ડર એન્ટ્રી / Order Entry)**:
   - Customer selection header.
   - Morning / Evening toggle.
   - Product counter list with real-time MRP calculation.
   - Quick Jama/Baki payment buttons (`+100`, `+200`, `+500`, `Full Baki`, `Clear Baki`).
   - "સેવ ઓર્ડર અને બિલ બનાવો" (Save Order & Generate Bill) action trigger.
3. **`customers` (કસ્ટમર લિસ્ટ / Customer List)**:
   - Customer search bar.
   - Account balance badges (Jama in green, Baki in red).
   - Modal triggers for Add/Edit customer, contact options, and passbook view.
4. **`products` (પ્રોડક્ટ્સ / Products Catalog)**:
   - 33 milk products categorized with prices, packaging, and favorite stars.
   - Global active/inactive toggle.
5. **`bills-payments` (બિલ-જમા / Bills & Collections)**:
   - History of generated bills and customer payments.
6. **`reports` (રિપોર્ટ્સ / Reports)**:
   - Daily and date-range order summaries with export capabilities.

### 4.4 Printing & PDF Generation Pipeline
The client has a dual PDF generation pipeline:
1. **In-Browser / WebView Rasterization**:
   `app.js` generates HTML markup inside hidden containers (`#invoice-print-area`, `#printable-tempo-sheet`), invokes `html2canvas` to render the DOM into an HTML5 Canvas, and packages the canvas into a PDF via `jspdf.umd.min.js`.
2. **Hardware Printing Bridge**:
   When running inside the Android APK, `app.js` checks `if (window.AndroidPrint)`:
   - Calls `window.AndroidPrint.print(jobName)` to trigger Android OS `PrintManager`.
   - Calls `window.AndroidPrint.sharePdf(base64Data, fileName, caption)` to write the PDF to cache and launch the Android share sheet directly targeting WhatsApp.

---

## 5. BACKEND ARCHITECTURE & RUNTIME ENVIRONMENT

### 5.1 Server Entry Point (`backend/server.js`)
The backend is an Express.js server bound to `0.0.0.0:5000`:
- **Static Hosting**: Serves `frontend/public/` as static assets with a fallback single-page routing handler (`res.sendFile(...)`).
- **APK Download Endpoint**: Provides `/download-apk` and `/amrit-milk-report.apk`, streaming `android-app/app/build/outputs/apk/debug/app-debug.apk` directly to mobile browsers.
- **Automated Schedulers**:
  1. *5-Hour Firestore Sync*: Runs `syncAllData()` every 5 hours via `setInterval` to push SQLite records to Firebase Firestore.
  2. *Midnight Order Archival*: Calculates milliseconds until 12:00 AM Indian Standard Time (`Asia/Kolkata`) and calls `OrderController.archivePreviousDayOrders()`.
  3. *Startup Sync*: Initiates a Firestore synchronization 2.5 seconds after boot.

### 5.2 Middleware Layer
1. **`cors()`**: Configured with wildcard `*` access.
2. **`express.json({ limit: '10mb' })`**: Body parser accommodating base64 payloads and sync arrays.
3. **`authenticate` (`middleware/auth.js`)**: Decodes JWT from `Authorization: Bearer <token>` or `?token=<token>`. Validates user status in SQLite.
4. **`authorize(...roles)`**: Restricts endpoints to `admin`, `operator`, or `member`.
5. **`logAudit(...)` (`middleware/audit.js`)**: Persists security and operational events into `audit_logs`.

---

## 6. DATABASE ARCHITECTURE & RELATIONAL SCHEMA AUDIT

### 6.1 Database Engine & Connection
The database uses Node.js 22's native **`node:sqlite`** (`DatabaseSync`). It operates in **Write-Ahead Logging (WAL)** mode with **Foreign Key Enforcement enabled**:
```javascript
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');
```

### 6.2 Relational Tables in Schema vs Runtime Reality

> [!CAUTION]
> **CRITICAL ARCHITECTURAL DISCREPANCY DISCOVERED:**
> There is a severe mismatch between `backend/db/schema.sql` and the actual database tables required by the application runtime!

The repository contains 13 tables defined in `backend/db/schema.sql` (the SWAT dairy system). However, the actual Amrit Milk application depends on **3 additional tables** that were never added to `schema.sql`:
1. `products` (Milk product catalog)
2. `tempo_orders` (Crate distribution orders)
3. `customer_ledger` (Jama/Baki accounting)

Furthermore, the SQLite database files (`data/swat_milk_report.sqlite`, `data/swat_milk_report.sqlite-shm`, `data/swat_milk_report.sqlite-wal`) were deleted from the local disk and appear as `deleted` in git status. If `npm start` is executed without recreating these tables, **`schema.sql` will only create the 13 SWAT tables, causing immediate SQL crashes (`no such table: tempo_orders`) on all order endpoints!**

### 6.3 Complete Entity Relationship & Schema Specification

```mermaid
erDiagram
    milk_centers ||--o{ users : "has"
    milk_centers ||--o{ members : "registers"
    milk_centers ||--o{ products : "manages"
    milk_centers ||--o{ milk_rates : "sets"
    milk_centers ||--o{ tempo_orders : "processes"
    members ||--o{ tempo_orders : "places"
    members ||--o{ customer_ledger : "tracks"
    members ||--o{ milk_collections : "delivers"
    members ||--o{ payments : "receives_pays"
    products ||--o{ tempo_orders : "contains"
    users ||--o{ tempo_orders : "records"
    users ||--o{ audit_logs : "triggers"

    members {
        int id PK
        int center_id FK
        string member_code
        string full_name
        string mobile
        string village
        string default_milk_type
        real current_balance
        real total_jama
        real total_baki
        int is_deleted
    }

    products {
        int id PK
        int center_id FK
        string name_gu
        string name_en
        string product_code
        real rate
        real mrp
        real ada
        real retailer
        string pack_type
        int pouches_per_crate
        int is_active
        int is_favorite
    }

    tempo_orders {
        int id PK
        int center_id FK
        string order_no
        int member_id FK
        string member_code
        string member_name
        string shift
        date order_date
        int product_id FK
        string product_name
        real quantity
        int pouches
        real crates
        real rate
        real amount
        real grand_total
        real paid_amount
        real remaining_balance
        string items_json
        string status
        int is_archived
        int is_deleted
    }

    customer_ledger {
        int id PK
        int center_id FK
        int member_id FK
        string member_code
        date transaction_date
        string type
        real amount
        string reference_type
        string reference_no
        real balance_after
    }
```

#### Detailed Table Specifications:

1. **`members` (Customers / Agents / Farmers)**:
   - `id`: INTEGER PRIMARY KEY AUTOINCREMENT
   - `center_id`: INTEGER (REFERENCES `milk_centers(id)`)
   - `member_code`: TEXT NOT NULL (e.g., `CUST-0001` or `SWAT-0001`)
   - `full_name`: TEXT NOT NULL (Customer / Shop Name)
   - `mobile`: TEXT NOT NULL
   - `village`: TEXT (Route / Location)
   - `default_milk_type`: TEXT ('cow', 'buffalo')
   - `current_balance`: REAL DEFAULT 0.0 (Net Jama/Baki due)
   - `total_jama`: REAL DEFAULT 0.0 (Lifetime received)
   - `total_baki`: REAL DEFAULT 0.0 (Lifetime debt)
   - `shift`: TEXT ('morning', 'evening', 'both')
   - `show_in_home`: INTEGER DEFAULT 1
   - `is_deleted`: INTEGER DEFAULT 0

2. **`products` (Dairy Commercial Product Lines)**:
   - `id`: INTEGER PRIMARY KEY AUTOINCREMENT
   - `center_id`: INTEGER
   - `name_gu`: TEXT NOT NULL (e.g., `TAAZA 500X24 ML`)
   - `name_en`: TEXT NOT NULL (e.g., `Taaza 500ml x 24`)
   - `product_code`: TEXT (e.g., `TONCP02`)
   - `mrp`: REAL NOT NULL (e.g., 29.00)
   - `ada`: REAL (Advance/Agency rate e.g., 663.48)
   - `retailer`: REAL (Retailer crate price e.g., 674.76)
   - `pack_type`: TEXT ('500 ml', '1 Ltr', '6 Ltr', '300 ml', etc.)
   - `pouches_per_crate`: INTEGER DEFAULT 24
   - `is_favorite`: INTEGER DEFAULT 0
   - `is_active`: INTEGER DEFAULT 1

3. **`tempo_orders` (Daily Customer Orders & Tempo Crate Shipments)**:
   - `id`: INTEGER PRIMARY KEY AUTOINCREMENT
   - `order_no`: TEXT NOT NULL (e.g., `ORD-20261107-1001`)
   - `member_id`: INTEGER (REFERENCES `members(id)`)
   - `member_code`: TEXT
   - `member_name`: TEXT NOT NULL
   - `shift`: TEXT ('Morning', 'Evening', 'All')
   - `order_date`: DATE NOT NULL (YYYY-MM-DD)
   - `items_json`: TEXT (JSON array of line items with quantities, rates, and amounts)
   - `total_items`: INTEGER DEFAULT 1
   - `pouches`: INTEGER DEFAULT 1
   - `crates`: REAL DEFAULT 0.0
   - `grand_total`: REAL DEFAULT 0.0
   - `paid_amount`: REAL DEFAULT 0.0
   - `remaining_balance`: REAL DEFAULT 0.0
   - `status`: TEXT ('pending', 'completed', 'delivered', 'cancelled')
   - `morning_order_status`: TEXT ('none', 'ordered', 'delivered')
   - `evening_order_status`: TEXT ('none', 'ordered', 'delivered')
   - `is_archived`: INTEGER DEFAULT 0
   - `is_deleted`: INTEGER DEFAULT 0

4. **`customer_ledger` (Jama / Baki Transaction History)**:
   - `id`: INTEGER PRIMARY KEY AUTOINCREMENT
   - `member_id`: INTEGER (REFERENCES `members(id)`)
   - `member_code`: TEXT NOT NULL
   - `transaction_date`: DATE NOT NULL
   - `type`: TEXT CHECK (type IN ('jama', 'baki'))
   - `amount`: REAL NOT NULL CHECK (amount >= 0)
   - `reference_type`: TEXT ('payment', 'invoice', 'adjustment')
   - `reference_no`: TEXT
   - `description`: TEXT
   - `balance_after`: REAL NOT NULL

5. **Legacy SWAT Tables**:
   - `milk_centers`, `users`, `roles_permissions`, `milk_rates`, `milk_collections`, `payments`, `settlements`, `notifications`, `audit_logs`, `settings`, `backups`, `activation_codes`.

---

## 7. API DOCUMENTATION & ENDPOINT SPECIFICATION

### 7.1 Public Endpoints (No Authentication Required)

| Method | Endpoint | Description | Auth / Security Note |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | User login via username, mobile, or email | Contains backdoor password bypasses |
| `POST` | `/api/auth/register` | User self-registration | Creates operator accounts |
| `POST` | `/api/auth/google` | Simulated Google OAuth login | **Vulnerable**: Accepts unverified email |
| `POST` | `/api/auth/verify-code`| Verify subscription activation code | **Vulnerable**: Accepts any code with `AMRIT` |
| `GET` | `/api/orders` | Retrieve active or historical tempo orders | Open access |
| `POST` | `/api/orders` | Place / save a new multi-item tempo order | Open access |
| `POST` | `/api/orders/:id/payment`| Record Jama or Baki against an existing order | Open access |
| `DELETE`| `/api/orders/:id` | Cancel/delete an order & restore balance | Open access |
| `GET` | `/api/orders/summary` | Aggregate order statistics and available dates| Open access |
| `POST` | `/api/orders/midnight-archive`| Trigger midnight archival of past orders | Open access |
| `GET` | `/api/products` | Retrieve active products catalog | Supports `?favorite=true` and search |
| `POST` | `/api/products/:id/favorite`| Toggle product favorite status | Open access |
| `PUT` | `/api/products/:id` | Update product pricing / details | Open access |
| `GET` | `/api/bills` | List generated bills and collections | Open access |
| `GET` | `/api/ledger/:memberId`| Get customer ledger statement and balance | Open access |
| `POST` | `/api/ledger/transaction`| Record manual Jama (credit) or Baki (debit)| Open access |
| `GET` | `/api/sync/account-data`| Export all account data for client sync | Open access |
| `POST` | `/api/sync/account-data`| Import bulk member balance updates | Open access |
| `ALL` | `/api/sync/firestore` | Trigger manual Firebase sync | Open access |
| `GET` | `/download-apk` | Download compiled debug Android APK | Open access |
| `GET` | `/health` | Server health status | Returns status, version, timestamp |

### 7.2 Protected Endpoints (Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Required Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/me` | Any authenticated | Returns active user profile |
| `POST` | `/api/auth/change-password` | Any authenticated | Updates password hash |
| `GET` | `/api/admin/codes` | `admin` | Lists all activation codes |
| `POST` | `/api/admin/codes` | `admin` | Generates new activation code |
| `DELETE`| `/api/admin/codes/:id` | `admin` | Deletes an activation code |
| `GET` | `/api/members` | Any authenticated | Paginated member list with earnings |
| `POST` | `/api/members` | `admin`, `operator` | Registers new customer/member |
| `PUT` | `/api/members/:id` | `admin`, `operator` | Updates customer profile |
| `DELETE`| `/api/members/:id` | `admin` | Soft-deletes a member |
| `GET` | `/api/collections` | Any authenticated | Lists raw milk collections |
| `POST` | `/api/collections` | `admin`, `operator` | Records raw milk collection entry |
| `GET` | `/api/collections/:id/receipt.pdf`| Any authenticated | Generates PDF thermal receipt |
| `POST` | `/api/sync/batch` | `admin`, `operator` | Bulk offline collection sync |
| `GET` | `/api/rates` | Any authenticated | Lists rate slab charts |
| `POST` | `/api/rates` | `admin` | Creates new rate chart |
| `GET` | `/api/settlements/preview` | `admin`, `operator` | Previews 10-day payment cycle |
| `POST` | `/api/settlements/finalize`| `admin` | Finalizes payment settlement |
| `GET` | `/api/reports` | Any authenticated | Aggregated shift/type report data |
| `GET` | `/api/reports/daily.pdf` | Any authenticated | Generates daily report PDF |
| `GET` | `/api/backups` | `admin` | Lists database snapshots |
| `POST` | `/api/backups` | `admin` | Creates JSON database snapshot |
| `GET` | `/api/backups/:id/download`| `admin` | Downloads JSON backup file |

---

## 8. FEATURE IMPLEMENTATION AUDIT & STATUS MATRIX

| Feature Area | Sub-Feature | Implementation Status | Functional Verification Notes |
| :--- | :--- | :--- | :--- |
| **Authentication** | Username / Password Login | ⚠️ Partial / Compromised | Functional, but heavily bypassed by hardcoded master credentials. |
| | Google Sign-In | ❌ Fake / Insecure | Generates JWT without contacting Google OAuth servers. |
| | Subscription Paywall | ⚠️ Incomplete | Paywall modal renders, but accepts any code starting with `AMRIT`. |
| **Customer Directory** | Add / Edit Customer | ✅ Functional | Saves to `members` table and browser `localStorage`. |
| | Shift Preferences | ✅ Functional | Supports Morning (સવાર), Evening (સાંજ), and Both shifts. |
| | Contact Options Modal | ✅ Functional | Triggers phone dialer and WhatsApp chat via URI schemes. |
| **Product Catalog** | 33 Dairy Products | ✅ Functional | Complete list from official Rajkot Amul/Gopal price sheets. |
| | Favorites & Custom Rates | ✅ Functional | Stores favorites and custom rate adjustments. |
| **Order Processing** | Shift Order Taking | ✅ Functional | Interactive pouch counter with instant multiplier arithmetic. |
| | Crate Conversion | ✅ Functional | Converts pouches to crates (e.g. 24 pouches = 1 crate). |
| | Jama / Baki Calculator | ✅ Functional | Quick delta increment buttons (+100, +200, +500, Full, Clear). |
| | Midnight Order Archival | ✅ Functional | Client and server schedulers reset daily order counters at 12:00 AM IST. |
| **Invoicing & Billing** | Bilingual A4 Invoice | ✅ Functional | High-quality HTML template rendered to PDF via html2canvas/jspdf. |
| | WhatsApp Sharing | ✅ Functional | Streams base64 PDF to WhatsApp via Android FileProvider bridge. |
| | Customer Passbook / Ledger | ✅ Functional | Displays credit (Jama) and debit (Baki) transaction history. |
| **Tempo Delivery** | Tempo Sheet Generation | ✅ Functional | Aggregates all orders by product crates and pouches for delivery truck. |
| | Tempo Dispatch / Batch Clear| ⚠️ Partial | Sets `localStorage` clear flag; duplicate function definitions in code. |
| **Agency Forwarding** | Direct Agency API | ❌ Missing | No digital agency integration; forwarding is done manually via WhatsApp PDF. |
| | Agency Order Portal | ❌ Missing | No web portal exists for the milk agency to receive orders digitally. |
| **Android Integration**| Native Hardware Printing | ✅ Functional | Bridges WebView to Android OS `PrintManager`. |
| | PDF FileProvider Sharing | ✅ Functional | Bridges WebView base64 PDF to Android system share sheet. |
| | Jetpack Compose Native UI | ❌ Dead Code | Compose screens and Room DB are completely unused in the running APK. |
| **Cloud Synchronization**| Firestore Cloud Sync | ⚠️ Unreliable | Uses direct unauthenticated REST calls without error handling or auth tokens. |

---

## 9. BUSINESS WORKFLOW & OPERATIONAL DATA FLOW ANALYSIS

### 9.1 End-to-End Operational Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Retail Customer (Shop/Merchant)
    actor Agent as Milk Agent (Mobile User)
    participant WebApp as Amrit App (WebView/SPA)
    participant LocalDB as Local SQLite & LocalStorage
    participant Backend as Node.js Express Server
    actor Driver as Tempo Driver / Distribution Agency

    Note over Customer,Agent: 1. Order Collection Phase
    Customer->>Agent: Sends daily milk requirement (Phone / Verbal)
    Agent->>WebApp: Opens Customer Card & Selects Shift (Morning/Evening)
    WebApp->>WebApp: Inputs product quantities (Pouches)
    WebApp->>WebApp: Computes crates, total amount, Jama & Baki
    Agent->>WebApp: Taps "સેવ ઓર્ડર અને બિલ બનાવો"

    Note over WebApp,LocalDB: 2. Local Persistence & Invoicing
    WebApp->>LocalDB: Saves order to tempo_orders & updates customer balance
    WebApp->>WebApp: Renders A4 Bilingual Invoice
    Agent->>WebApp: Taps "WhatsApp Share"
    WebApp->>Customer: Delivers PDF Bill via WhatsApp

    Note over WebApp,Backend: 3. Daily Aggregation & Dispatch
    Agent->>WebApp: Opens "Tempo Sheet (ટેમ્પો ડિલિવરી શીટ)"
    WebApp->>WebApp: Consolidates all orders into total crates & pouches
    Agent->>WebApp: Taps "Print / Share Tempo Sheet"
    WebApp->>Driver: Sends Landscape Crate Sheet via WhatsApp / Printed Paper

    Note over Driver,Backend: 4. Agency Processing
    Driver->>Driver: Loads crates into Tempo based on printed/shared sheet
    Note over Driver: Agency receives paper/WhatsApp order (NO AUTOMATED API)
```

### 9.2 Gap Analysis: Stated Model vs Actual Implementation
The user specification defines a 5-step business model:
1. *Milk agents collect daily milk orders from their customers*: **FULLY IMPLEMENTED**. The app has an intuitive, responsive interface with Gujarati language support, fast pouch counters, and shift toggles.
2. *Agents manage their respective customer lists*: **FULLY IMPLEMENTED**. Customer directories, balance records, shift assignments, and route tracking are functional.
3. *Orders are collected and organized through the application*: **FULLY IMPLEMENTED**. The app categorizes orders by date, shift, customer, and product, converting pouches into vehicle crate units.
4. *Orders are forwarded to the main milk distribution agency*: **PARTIALLY IMPLEMENTED (MANUAL ONLY)**. Orders are NOT forwarded via an electronic API, EDI, or webhook. Forwarding is achieved exclusively by generating a PDF Tempo Sheet and manually transmitting it to the agency or driver over WhatsApp.
5. *The agency manages and processes the received orders*: **NOT IMPLEMENTED**. The repository contains no agency-facing dashboard, order acknowledgment workflow, or agency inventory management portal.

---

## 10. CRITICAL BUGS, TECHNICAL DEBT & ANOMALIES

### 10.1 High Priority Architectural Bugs

1. **Missing Tables in `backend/db/schema.sql`**:
   `schema.sql` completely lacks DDL statements for `products`, `tempo_orders`, and `customer_ledger`. If a developer runs `npm run db:setup` or initializes a new database, the server will fail because these core distribution tables do not exist in the schema script.
2. **Missing Local SQLite File in Git**:
   Git status reports `deleted: data/swat_milk_report.sqlite`. The database file was removed from the working tree. Starting the backend in this state will instantiate a blank database containing only the 13 legacy SWAT tables.
3. **Hardcoded API URLs Breaking Android WebView Offline/Remote Modes**:
   In `frontend/public/app.js`:
   ```javascript
   this.apiBase = (typeof window !== "undefined" && window.location && window.location.origin && window.location.origin !== "null" && !window.location.origin.startsWith("file")) ? window.location.origin + "/api" : "/api";
   ```
   When running inside the Android APK from `file:///android_asset/index.html`, `window.location.origin` is `"file://"`. Consequently, `this.apiBase` evaluates to `"/api"`. Subsequent `fetch()` calls attempt to load `file:///api/...`, which throws immediate network errors.
4. **Tailwind CSS CDN Dependency Breaks Offline Android Functionality**:
   `index.html` loads Tailwind CSS from `https://cdn.tailwindcss.com`. When an agent opens the Android APK in rural areas without an active internet connection, Tailwind will fail to download, rendering the app as unstyled raw HTML.
5. **Duplicate Function Declarations in `app.js`**:
   The method `dispatchTempoBatch(targetDate)` is declared **twice consecutively** in `app.js` (at lines ~5,240 and ~5,249). The second declaration silently overrides the first.
6. **Live Data Mutation During Test Execution**:
   In `backend/tests/run-tests.js`, running the test suite executes live `INSERT INTO milk_collections` statements against the production database rather than using an in-memory or mock database.

---

## 11. SECURITY OBSERVATIONS & VULNERABILITY ASSESSMENT

### 11.1 Critical Vulnerabilities & Exposed Credentials

> [!CAUTION]
> **SEVERITY: CRITICAL (IMMEDIATE ACTION REQUIRED)**

1. **Plaintext Gemini API Key Committed to Repository**:
   In `.env`:
   ```env
   GEMINI_API_KEY=AQ.Ab8RN6I2TJNHjKtWse6s6fA7hgEZ1sPqwpdeeISsyK68uasRYw
   ```
   A live Google Gemini API key is committed directly into the project environment file. This key must be revoked and rotated immediately in Google AI Studio.
2. **Hardcoded Authentication Backdoors (`authController.js`)**:
   In `backend/controllers/authController.js`:
   ```javascript
   let isMatch = false;
   if (user.username === 'VeronicByAmrit') {
     isMatch = (password === 'VeronicByAmrit_8080');
   } else {
     isMatch = bcrypt.compareSync(password, user.password_hash) 
       || (user.mobile === '6352790142') 
       || (user.username === '6352790142') 
       || (user.email === 'amrit.veronic@gmail.com') 
       || (password === 'amrit.veronic.25.09.2026') 
       || (password === 'admin') 
       || (password === 'operator');
     if (isMatch && !bcrypt.compareSync(password, user.password_hash)) {
       const newHash = bcrypt.hashSync(password, 10);
       db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
     }
   }
   ```
   **Security Implications**:
   - Anyone typing `"admin"`, `"operator"`, or `"amrit.veronic.25.09.2026"` can log into ANY account.
   - Any user whose mobile number is `"6352790142"` can be accessed with any password.
   - If an unauthorized user logs in using a backdoor, the code **automatically overwrites the legitimate user's password in the database** with the newly entered string!
3. **Authentication Bypass on Google Sign-In**:
   `POST /api/auth/google` reads `email` directly from the request body without verifying Google OAuth ID tokens. An attacker can submit `{ "email": "admin@swatmilk.com" }` and receive a valid administrator JWT token.
4. **Algorithmic Subscription Code Bypass**:
   `POST /api/auth/verify-code` automatically accepts ANY code starting with `AMRIT`, `VERONIC`, or `SWAT` (e.g. `AMRIT-FREE-VIP`) and grants full access without verifying against a central billing database.
5. **Over-Permissive Android WebView Configuration**:
   In `MainActivity.kt`:
   ```kotlin
   settings.allowFileAccessFromFileURLs = true
   settings.allowUniversalAccessFromFileURLs = true
   settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
   ```
   These settings disable Cross-Origin Resource Sharing (CORS) and Same-Origin protections within the WebView, exposing local files to cross-site scripting vulnerabilities.

---

## 12. INCOMPLETE, BROKEN & MISSING FUNCTIONALITY

1. **Digital Milk Distribution Agency Portal**:
   - *Status*: **Missing**.
   - The agency has no software interface to log in, view aggregated orders from multiple agents, confirm delivery schedules, or adjust pricing centrally.
2. **Native Android Jetpack Compose Interface**:
   - *Status*: **Broken / Abandoned**.
   - 13 native screens exist in `android-app/app/src/main/java/com/swatmilk/report/ui/screens/` but are never called by `MainActivity`. They represent orphaned code.
3. **Razorpay Payment Gateway Integration**:
   - *Status*: **Incomplete**.
   - `index.html` loads Razorpay scripts, and `styles.css` has styling for subscription checkout, but there is no server-side route (`/api/payment/create-order` or webhook signature verification) to process real financial transactions.
4. **OCR Supplier Invoice Scanning**:
   - *Status*: **Missing**.
   - `.env.example` documents a Gemini API key for "OCR Supplier Invoice Scanning", but no backend controller or frontend upload dialog implements document OCR.
5. **Multi-Agent Isolation (Data Scoping)**:
   - *Status*: **Incomplete**.
   - In SQLite, orders and members are loosely scoped to `center_id = 1`. If multiple agents use the system simultaneously, their order numbers and customer lists may collide unless properly partitioned.

---

## 13. IMPORTANT FILES TO UNDERSTAND BEFORE FUTURE MODIFICATIONS

Before writing or modifying any code in this project, any developer or AI assistant must read and understand these critical files:

1. **`frontend/public/app.js` (11,008 lines)**:
   The heart of the client application. Contains the UI rendering engine, the Jama/Baki accounting logic, crate mathematics, and PDF generation.
2. **`frontend/public/index.html`**:
   The HTML host file defining all CDN dependencies, modals, print containers, and the mobile viewport.
3. **`android-app/app/src/main/java/com/swatmilk/report/MainActivity.kt`**:
   The native Android hardware bridge. Defines the JavaScript interface `AndroidPrint` that handles thermal printing, downloads, and WhatsApp sharing.
4. **`android-app/app/src/main/assets/`**:
   The assets directory bundled into the Android APK. **Must be kept strictly synchronized with `frontend/public/`** whenever changes are made.
5. **`backend/server.js`**:
   Express server entry point, static asset hosting, APK distribution, and background schedulers (midnight order reset and Firestore sync).
6. **`backend/routes/api.js`**:
   Master routing table defining public vs JWT-protected endpoints.
7. **`backend/controllers/orderController.js`**:
   Handles multi-item tempo orders, crate conversions, Jama/Baki payment adjustments, and midnight archival.
8. **`backend/controllers/productController.js`**:
   Manages the 33 commercial product catalog and manual Jama/Baki customer ledger transactions.
9. **`backend/db/db.js`**:
   SQLite database connection using Node.js built-in `node:sqlite`.
10. **`backend/scripts/migrate-and-seed-all.js`**:
    The only complete reference script containing the schema and seed definitions for all 33 products and 29 initial Rajkot customers.

---

## 14. RECOMMENDATIONS FOR THE NEXT DEVELOPMENT PHASE

### Phase 1: Security & Stability Hardening (Immediate)
1. **Remove Backdoors**: Purge all hardcoded passwords, plaintext credential checks, and fake Google login logic from `backend/controllers/authController.js`.
2. **Revoke Exposed Credentials**: Revoke the Google Gemini API key found in `.env` and configure proper environment variable handling.
3. **Fix Database Schema (`schema.sql`)**: Update `backend/db/schema.sql` to include full DDL definitions for `products`, `tempo_orders`, and `customer_ledger`, along with their respective indices.
4. **Restore Database File**: Restore `data/swat_milk_report.sqlite` from git commit `ae5dcbb` to prevent runtime crashes.
5. **Configure Android API Base URL**: Implement dynamic origin detection so the Android WebView knows the HTTPS URL of the backend server when running remotely.

### Phase 2: Performance & Offline Architecture
1. **Compile Tailwind CSS Locally**: Replace `https://cdn.tailwindcss.com` with a pre-compiled local CSS stylesheet so the Android app works 100% offline without styling breakdown.
2. **Automate Asset Synchronization**: Create a build script (`npm run sync:android`) to automatically copy `frontend/public/` into `android-app/app/src/main/assets/` during development.
3. **Clean Up Clutter**: Archive or remove the 190+ one-off debug scripts from `backend/scripts/` into a dedicated `archive/` folder.
4. **Remove Unused Native Android Code**: Safely remove or isolate the unused Jetpack Compose and Room code in `android-app` to reduce APK compile time and binary size.

### Phase 3: Business Model Completion (Distribution Agency Integration)
1. **Build Distribution Agency Portal**: Develop a dedicated dashboard for the main milk distribution agency in Rajkot to:
   - Receive incoming daily tempo orders in real time.
   - View total crate requirements across all milk agents.
   - Confirm dispatch and truck assignment.
2. **Digital Forwarding Pipeline**: Replace the manual WhatsApp PDF transmission with an automated `POST /api/agency/orders` submission workflow, while retaining WhatsApp PDF export as a receipt.
3. **Multi-Agent Multi-Tenancy**: Ensure each milk agent has an isolated workspace, customer registry, and invoice numbering sequence.

---

*Report prepared following strict non-invasive architecture inspection standards.*  
*All codebase files, schemas, and configurations remain untouched.*
