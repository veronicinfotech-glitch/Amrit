# AMRIT MILK — KNOWN ARCHITECTURAL LIMITATIONS & ACCEPTED RESIDUAL RISKS
## Transparent Security Disclosure for Firebase Spark Operation

**Document ID:** `KNOWN_LIMITATIONS.md`  
**Repository:** `E:\Amrit\Amrit`  
**Execution Context:** Production Deployment without Cloud Functions / Trusted Backend Server  

---

## 1. Client-Side Arithmetic Execution (Self-Account Risk)

### Limitation Description:
Because Firebase Spark does not provide a trusted backend server or Google Cloud Functions, all business arithmetic (order totals, remaining balance deltas, spot payment subtotals) is executed inside the distributor's mobile WebView / JavaScript application (`app.js`).

### Enforced Mitigations:
1. **Monotonicity**: Rules enforce that `total_baki` and `total_jama` can only move upward. A distributor cannot arbitrarily decrement counters.
2. **Formula Identity**: Rules enforce that $B_{curr} \equiv B_{open} + T_{baki} - T_{jama}$.
3. **Single-Use Cryptographic Lock**: Every change in balance requires creating a brand new ledger document in the same transaction.

### Residual Risk:
A distributor with advanced technical knowledge who reverses the Android APK or crafts direct HTTP requests to Firestore using their legitimate authentication token can:
- Record a delivery order for an item that was not physically delivered.
- Record a cash collection that was not actually received in cash.
- **Scope of Exposure**: **STRICTLY CONTAINED TO THAT DISTRIBUTOR'S OWN AGENCY**. The attacker cannot view, modify, or corrupt any other distributor's customers, balances, or orders.

---

## 2. Google Cloud IAM Console Owners vs Application Admins

### Limitation Description:
Firestore Security Rules apply strictly to client requests coming through the Firebase Client SDK (Web SPA and Android WebView). They **do not constrain** Google Cloud Console / Firebase Console users holding IAM Project Owner roles.

### Enforced Mitigations:
1. **Application Role Hardening**: Application Admins (`role: 'admin'`) connecting via the web or mobile app are strictly blocked from reading or writing all distributor customer balances, ledgers, orders, payments, and invoices.
2. **Access Control Policy**: Depot managers, route operators, and administrative staff are provisioned strictly as Application Admins.
3. **Executive Credential Containment**: Google Cloud Console credentials must be held exclusively by corporate business ownership.

---

## 3. Physical Inventory vs Digital Record Discrepancy

### Limitation Description:
Firestore Security Rules enforce database consistency, schema validity, and financial ledger coupling. They cannot physically verify whether 10 packets of milk were handed over to the retailer or whether physical banknotes were received.

### Enforced Mitigations:
1. Physical inventory reconciliation must be conducted at the distribution depot during morning and evening truck dispatches and returns.
2. Invoices generated in the app provide legal customer dispute receipts.

---

## 4. Hard Daily Quotas During High-Volume Surges

### Limitation Description:
Firebase Spark enforces a hard ceiling of 50,000 document reads and 20,000 document writes per 24-hour cycle (resetting at midnight Pacific Time).

### Enforced Mitigations:
1. **Hybrid Checkpointing**: Balances are cached on customer documents ($O(1)$ reads) rather than scanning historical ledgers ($O(N)$ reads).
2. **Zero-Write Shift Rollover**: Shifts rollover by updating a single state document per distributor (12 writes/day total), preserving 99.8% of daily write headroom.
3. **Capacity Ceiling**: The architecture comfortably supports up to 12 distributors with 60 retail shops each under normal daily delivery operations.

