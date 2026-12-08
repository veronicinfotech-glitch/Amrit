# AMRIT MILK — DATA PRESERVATION AND MIGRATION PLAN
**Project:** Amrit Milk App  
**Target Environment:** Production (`amrit-c0ccf`) & Android Device Local Storage  
**Date:** 2026-11-16  
**Document:** `AMRIT_DATA_PRESERVATION_AND_MIGRATION_PLAN.md`  

---

## 1. Principles of Data Preservation

Amrit Milk serves active daily milk distribution operations. Under no circumstances may production data be deleted, reset, or modified to accommodate testing or architectural upgrades.

### Strict Preservation Mandates:
1. **Zero Destructive Migration:** All schema adaptations must be backwards-compatible additions. No collections, tables, or fields may be dropped or purged.
2. **Customer Balance Inviolability:** Existing customer balances, opening balances, total Baki, and total Jama must never be reset to ₹0 or recalculated without audit trail.
3. **Historical Order Preservation:** All orders from prior business dates remain permanently in the `/orders` collection and local history.
4. **Permanent Shift Preservation:** Customer morning (`સ`), evening (`બ`), or both (`both`) shift assignments are immutable across daily midnight rollovers.
5. **Existing Tenant Stability:** Existing production distributor tenants `DIST-01` through `DIST-12` remain untouched. New distributor registrations receive independent IDs without colliding with or overwriting existing tenants.

---

## 2. Production Data Inventory

### 2.1 Cloud Firestore Collections (`amrit-c0ccf`)

| Collection | Role | Current Status | Preservation Strategy |
| :--- | :--- | :--- | :--- |
| `/users` | User Auth Profiles | Contains master admin and distributor accounts | Preserve existing UIDs. New accounts create new documents using Auth UID as key. |
| `/distributor_customers` | Customer Roster | Keyed by `{distributor_id}_{customer_id}` | Never overwrite existing records. Idempotent check before provisioning. |
| `/orders` | Order Documents | Keyed by `order_no` (`ORD-XXXXXX-XXX`) | Strictly append-only. No deletion. Dual-normalized fields supported. |
| `/payments` | Payment Transactions | Keyed by `PAY_XXXXXX` | Strictly append-only. Idempotent submission. |
| `/customer_ledger` | Financial Ledger | Keyed by `LED_[B\|J]_XXXXXX` | Append-only double-entry records. Never modified or pruned. |
| `/products` | Catalog | 30 verified Amul products | Read-only catalog. Per-distributor overrides stored in tenant-scoped collections. |
| `/distributor_meta` | Operational Meta | Routes, business info for DIST-01..12 | Retain existing routes and distributor names. |
| `/admin_audit_logs` | Audit Trail | Security and onboarding log | Immutable append-only log for platform security. |

### 2.2 Local Storage & IndexedDB (Android Client)

| Store | Technology | Schema / Key | Preservation Strategy |
| :--- | :--- | :--- | :--- |
| `amrit_offline_db` | IndexedDB (v2) | Store `draft_transactions`, key: `draft_id` | Versioned migration from legacy `AmritMilkOfflineDB`. Records purged only after verified cloud commit. |
| `swat_milk_members_{distId}` | LocalStorage | JSON array of distributor customer objects | Scoped per tenant. Restored from Firestore or IndexedDB upon login. |
| `amrit_orders_user_{distId}` | LocalStorage | JSON array of distributor order objects | Retains both active and archived historical orders. |
| `amrit_ledger_user_{distId}` | LocalStorage | JSON array of ledger entries | Append-only local mirror of customer ledger. |

---

## 3. Migration & Ingest Standardization Strategy

### 3.1 Non-Destructive Dual-Schema Normalization
To bridge the gap between Firestore field names and client-rendered properties without altering Firestore data, `normalizeOrdersCache` applies dual-field mapping:

```javascript
// Function executes during every cache load or sync pull:
normalizeOrderRecord(o) {
  // 1. Date normalization
  const dateStr = o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : '');
  o.date = dateStr;
  o.order_date = dateStr;

  // 2. Customer identity normalization
  const custName = o.customer_name || o.member_name || o.customerName || 'Customer';
  o.customer_name = custName;
  o.member_name = custName;
  o.customerName = custName;

  const custId = o.customer_id || o.member_id || o.customerId;
  o.customer_id = custId;
  o.member_id = custId;

  // 3. Financial totals normalization
  const amt = parseFloat(o.total_amount || o.grand_total || o.grandTotal || o.amount || 0);
  o.total_amount = amt;
  o.grand_total = amt;
  o.grandTotal = amt;
  o.amount = amt;

  // 4. Quantity normalization
  const items = Array.isArray(o.items) && o.items.length > 0 ? o.items : [];
  const totalQty = items.length > 0 
    ? items.reduce((s, it) => s + (parseFloat(it.quantity || it.packet_quantity || it.qty || 0) || 0), 0)
    : (parseFloat(o.quantity || o.totalQuantity || 0) || 0);
  o.quantity = totalQty;
  o.totalQuantity = totalQty;

  // 5. Line items normalization
  o.items = items.map(it => ({
    productId: it.productId || it.product_id || it.id,
    productName: it.productName || it.nameGu || it.nameEn || it.product_name || 'Milk',
    nameGu: it.nameGu || it.productName || 'Milk',
    nameEn: it.nameEn || it.nameGu || 'Milk',
    quantity: parseFloat(it.quantity || it.packet_quantity || it.qty || 0),
    unitPrice: parseFloat(it.unitPrice || it.rate || it.selling_price_at_sale || 0),
    totalPrice: parseFloat(it.totalPrice || it.amount || it.selling_total || 0),
    session: it.session || o.session || 'morning'
  }));

  return o;
}
```

### 3.2 Tenant Isolation During Migration
- Every query to Firestore includes an equality filter on `distributor_id`:
  `db.collection('distributor_customers').where('distributor_id', '==', activeDistId)`
- When switching distributor accounts, `app.handleLogout()` purges in-memory caches (`membersCache`, `ordersCache`, `ledgerCache`), disconnects Firestore real-time snapshot listeners, and isolates local storage keys.

---

## 4. Rollback and Disaster Recovery Plan

1. **Firestore Security Rules Rollback:** The authoritative `firestore.rules` is tracked in Git. Should any rule modification cause client access errors, the previous known-good ruleset can be restored and deployed.
2. **Offline Draft Preservation:** Unsynced transactions in `amrit_offline_db` remain stored permanently until server acknowledgment is received. App termination, device reboot, or crash will never purge pending drafts.
3. **Reversible Client Updates:** The Android APK assets are bundled within the app. No remote code execution or dynamic script injection is used, ensuring repeatable, deterministic execution.
