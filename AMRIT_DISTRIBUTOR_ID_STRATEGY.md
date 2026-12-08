# AMRIT MILK — DISTRIBUTOR IDENTITY ARCHITECTURE & ID ALLOCATION STRATEGY

**Project:** Amrit Milk App (`com.swatmilk.report`)  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android / Web / Firebase Spark ($0/month)  
**Date:** 2026-11-16  

---

## 1. ARCHITECTURAL CHALLENGE

Under Firebase Spark Free Tier:
1. **No Cloud Functions:** Server-side atomic increments via Cloud Functions are unavailable.
2. **Offline-First Resilience:** Distributors register in varied network environments.
3. **Shared Counter Vulnerability:** Attempting to maintain a sequential counter (e.g., `/metadata/counters/distributor_id`) on client writes introduces:
   - Race conditions and lock contention.
   - Sequence exhaustion attacks.
   - Forgery of sequence numbers.
   - Broken offline registration if counter read fails.

---

## 2. DUAL-SCHEME ID STRATEGY

To resolve these constraints while preserving all historical production data, Amrit Milk implements a **Dual-Scheme Deterministic Identity Architecture**:

```mermaid
flowchart TD
    subgraph Legacy Tenants
        L1["Veronic Admin Pre-Provisioned"] --> L2["DIST-01 ... DIST-12"]
    end
    subgraph Public Self-Registration
        S1["Firebase Auth UID: <uid>"] --> S2["Deterministic Tenant ID: TEN-<uid>"]
    end
    L2 --> FSR["Firestore Rules Authorization Engine"]
    S2 --> FSR
    FSR --> DB[("Isolated Multi-Tenant Collections")]
```

### A. Legacy Tenant Range (`DIST-01` to `DIST-12`)
- **Origin:** Hand-crafted, pre-provisioned Veronic distributor accounts.
- **Preservation:** Maintained completely intact in Firestore and local IndexedDB caches.
- **Authorization:** Only the master admin (`amrit.veronic@gmail.com` / UID `oyXekYilVBeLS9dsLmNrXzqTIC12`) can administer legacy profiles.

### B. Public Self-Registered Tenants (`TEN-<uid>`)
- **Format:** `TEN-` followed by the user's Firebase Authentication UID:
  ```
  TEN-<request.auth.uid>
  ```
  Example: `TEN-aB8kL9pQ2xZ0mN3r`
- **Characteristics:**
  - **Deterministic:** Computed directly from `authUser.uid`.
  - **Zero Contention:** No shared sequence counter or transaction required.
  - **Collision-Proof:** Guaranteed unique by Firebase Authentication's UUID-based UID generator.
  - **Cryptographically Bound:** A user cannot register with any ID other than their own authenticated UID.

---

## 3. FIRESTORE SECURITY RULES VALIDATION

Firestore Security Rules enforce the identity strategy at the database perimeter:

```javascript
// Rule in /users/{userId} create
request.resource.data.role == 'distributor' &&
request.resource.data.distributor_id == ('TEN-' + request.auth.uid)
```

Any attempt by a registering user to claim an arbitrary ID (such as `DIST-01`, `DIST-13`, or `TEN-anotherUser`) is rejected by Firestore with `PERMISSION_DENIED`.

### Query & Collection Authorization
All subcollections (`distributor_customers`, `distributor_products`, `orders`, `payments`, `daily_summaries`) validate access using the resolved distributor ID:
```javascript
function isAuthorizedDistributor(distId) {
  return request.auth != null && (
    // Legacy mapping
    (distId.matches('^DIST-[0-9]{2}$') && getUserDistributorId() == distId) ||
    // Self-registered deterministic mapping
    (distId == ('TEN-' + request.auth.uid))
  );
}
```

---

## 4. IMPACT ON CLIENT & REPORTING

1. **Local Storage Indexing:**
   IndexedDB stores drafts and caches keyed by `distributor_id`. Both `DIST-` and `TEN-` prefixes are indexed identically as strings.
2. **Invoice Generation:**
   Receipts and invoices print `TEN-<uid>` as the official Distributor Code, providing clear traceability.
3. **Admin Visibility:**
   The Veronic Master Admin portal lists both `DIST-` and `TEN-` accounts cleanly in the distributor roster.

---
*Certified by Principal Systems Architect.*
