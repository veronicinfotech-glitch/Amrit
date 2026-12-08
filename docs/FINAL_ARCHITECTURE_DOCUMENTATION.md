# AMRIT MILK — FINAL ARCHITECTURE DOCUMENTATION
**Platform Owner:** Veronic Enterprise  
**Project:** Amrit Milk Report  
**Firebase Project ID:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report`  
**Target Release:** v2.4.4 (VersionCode 20)  
**Date:** 2026-11-16

---

## 1. System Overview

Amrit Milk Report is a multi-tenant distributor dairy management system tailored for the Veronic distribution network. The architecture provides complete operational autonomy for individual milk distributors (`DIST-01` through `DIST-12`) while centralizing administrative oversight with Veronic Enterprise.

### Core Architectural Principles
1. **Private Multi-Tenancy:** Strictly private accounts. No public self-registration.
2. **Distributor-to-Distributor Isolation:** No distributor can ever read or modify another distributor's customers, orders, inventory pricing, or ledgers.
3. **Admin Financial Confidentiality:** Veronic Platform Administrators supervise user accounts and routing, but are cryptographically and rule-wise restricted from accessing distributor financial ledgers and customer balances.
4. **Offline-First Resilience:** Complete order entry and billing operations operate without an active internet connection, synchronizing atomically upon reconnection.
5. **Zero Recurring Infrastructure Cost:** Built strictly within the bounds of the **Firebase Spark Free Plan ($0/month)**.

---

## 2. Infrastructure & Cost Model

* **Cloud Provider:** Google Cloud Platform / Firebase
* **Hosting Plan:** Firebase Spark (Free Tier)
* **Monthly Cost:** ₹0.00 / $0.00 (Guaranteed zero recurring expense)
* **Services Utilized:**
  - **Firebase Authentication:** Secure email/password login.
  - **Cloud Firestore:** NoSQL multi-tenant document database with fine-grained security rules.
  - **Android WebView Hybrid Client:** Kotlin native shell hosting local offline HTML5/JS assets.

---

## 3. Data Model & Collection Hierarchy

Firestore document schemas are segregated into non-financial directory collections, administrative audit logs, and distributor-scoped financial transaction collections.

```
/users/{uid}
  ├── uid: string
  ├── role: "distributor" | "veronic_admin"
  ├── distributor_id: "DIST-01" .. "DIST-12"
  ├── status: "active" | "suspended"
  ├── full_name: string
  ├── email: string
  ├── mobile: string
  └── route: string

/admin_audit_logs/{logId}
  ├── action: string
  ├── target_distributor: string
  ├── admin_uid: string
  └── timestamp: ISO8601

/distributor_customers/{distId}_{customerId}
  ├── distributor_id: string
  ├── customer_id: string
  ├── customer_code: string (e.g. "CUST-0001")
  ├── customer_name: string
  ├── mobile: string
  ├── village: string
  ├── shift: "morning" | "evening" | "both"
  ├── opening_balance: number
  ├── current_balance: number
  ├── total_baki: number
  ├── total_jama: number
  ├── last_ledger_id: string
  ├── status: "active" | "inactive" (tombstone)
  └── is_default_seed: boolean

/orders/{orderId}  [Append-Only]
  ├── distributor_id: string
  ├── customer_id: string
  ├── total_amount: number
  ├── paid_amount: number
  ├── remaining_balance: number
  ├── items: list of {product_id, qty, rate, amount}
  ├── shift: "morning" | "evening"
  ├── order_date: string (YYYY-MM-DD)
  └── created_at: ISO8601

/payments/{paymentId}  [Append-Only]
  ├── distributor_id: string
  ├── customer_id: string
  ├── amount: number
  ├── payment_mode: "cash" | "upi" | "bank"
  └── payment_date: string

/customer_ledger/{ledgerId}  [Append-Only]
  ├── distributor_id: string
  ├── customer_id: string
  ├── type: "baki" | "jama"
  ├── amount: number
  ├── description: string
  ├── balance_after: number
  └── timestamp: ISO8601

/distributor_products/{distId}_{productId}
  ├── distributor_id: string
  ├── product_id: number
  ├── nameGu: string
  ├── nameEn: string
  ├── packet_size: number (packets per crate)
  ├── purchase_price: number
  ├── selling_price: number
  └── is_active: boolean
```

---

## 4. Veronic Master Admin Architecture

The Veronic Master Admin portal (`admin-portal`) provides a 7-tab administrative control surface:

1. **Overview Dashboard:** Active distributor counts, route coverage metrics, and platform health telemetry.
2. **Distributors Directory:** Complete roster of distributors (`DIST-01` to `DIST-12`) with assigned routes and account statuses.
3. **Create / Register Account:** Support for both:
   - **Recommended Spark Production Flow:** Console/CLI Auth UID registration & binding.
   - **In-Panel Secondary Worker Flow:** Ephemeral secondary Firebase client instance creation.
4. **Account Management:** Status toggle (active / suspended), route updates, and password reset dispatches.
5. **Customer Provisioning:** Manual or bulk trigger for provisioning the 29 verified default retail customers.
6. **Activity Logs:** Append-only audit trail recording all administrative actions.
7. **Security Settings:** Read-only security policy inspection, active Firestore rule hashes, and compliance status.

---

## 5. Customer Provisioning & 29 Default Retail Customers

Each distributor possesses their own independent copy of the 29 verified default customers (`CUST-0001` through `CUST-0029`).

### Provisioning Guarantees:
* **Idempotency:** Re-running provisioning never duplicates existing customers.
* **Concurrency Protection:** Writes utilize `{ merge: true }` to prevent race conditions.
* **Tombstone Respect:** Soft-deleted customers (`status: 'inactive'`) are never resurrected by automatic provisioning.
* **Accounting Protection:** Provisioning sets initial balances strictly to ₹0 (`opening_balance: 0, current_balance: 0, total_baki: 0, total_jama: 0`). Existing non-zero balances are never overwritten.
* **Caller Authorization:** Provisioning can only be initiated by the owning distributor or an authorized Veronic Administrator.

---

## 6. Double-Entry Accounting Invariant Engine

The core financial integrity of Amrit Milk is guaranteed by the fundamental accounting equation:
$$\text{current\_balance} = \text{opening\_balance} + \text{total\_baki} - \text{total\_jama}$$

* **Baki (Debit):** Increases customer liability (orders placed on credit).
* **Jama (Credit):** Decreases customer liability (payments collected, cash down-payments, controlled order reversals).
* **Atomic State Progression:** Every update to `distributor_customers` must be accompanied by an atomic ledger record in `customer_ledger`.
* **Zero Orphan Transactions:** No order or payment document can exist in Firestore without its corresponding balanced ledger entry.

---

## 7. Offline-First Resilience & Android WebView Bridge

1. **Client Storage:** Local operations leverage IndexedDB via `OfflineDraftStore.js`.
2. **Queueing:** Draft orders created while disconnected are queued with deterministic keys.
3. **Server Synchronization:** Upon network availability, `syncDraft()` executes an atomic multi-document transaction against Firestore.
4. **Android Packaging:** The Kotlin application (`com.swatmilk.report`) loads local assets directly from `file:///android_asset/`, preventing remote hosting latency and guaranteeing offline availability.
