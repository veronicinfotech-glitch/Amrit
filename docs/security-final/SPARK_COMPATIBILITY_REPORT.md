# AMRIT MILK — FIREBASE SPARK ($0/MONTH) COMPATIBILITY AUDIT
## Independent Verification of Zero-Cost Infrastructure Feasibility

**Document ID:** `SPARK_COMPATIBILITY_REPORT.md`  
**Repository:** `E:\Amrit\Amrit`  
**Target Plan:** Firebase Spark (Strictly $0/month, Free Tier, Zero Billing Account / No Credit Card)  
**Distributor Tenants:** 12 Independent Milk Agencies  
**Baseline Retail Network:** 33 Verified Default Shops per Distributor  

---

## 1. Absolute Prohibition of Paid Cloud Dependencies

The proposed security and data architecture has been strictly audited to verify the total elimination of all paid cloud components:

| Cloud Component | Required on Blaze (Paid) | Spark Status | Amrit Architecture Alternative |
| :--- | :---: | :---: | :--- |
| **Google Cloud Functions (Gen 1/2)** | YES (Credit Card Required) | **DECOMMISSIONED** | Atomic client-side Firestore transactions (`db.runTransaction()`) enforced by declarative rules. |
| **Google Cloud Scheduler** | YES (Billing Account Required) | **DECOMMISSIONED** | Client-Side Lazy Date-Based Rollover triggered on app activation in Indian Standard Time (IST). |
| **Virtual Private Server (VPS)** | YES ($5 - $40/month) | **REJECTED** | Pure Serverless Direct-to-Firestore connection via Firebase JavaScript SDK v9 compat. |
| **Paid Payment Gateway** | YES (Transaction Fees) | **REJECTED** | Manual recording of cash, UPI reference nonces, and bank collections for local hisab. |
| **Firebase Extensions (Paid)** | YES (Blaze Only) | **REJECTED** | Zero third-party cloud extensions. |

---

## 2. Quantitative Daily Quota Consumption Budget

Firebase Spark provides specific hard quotas that reset daily at midnight Pacific Time. Exceeding these quotas halts database reads/writes until reset.

### Spark Free Quota Limits:
- **Document Reads**: 50,000 reads / day
- **Document Writes**: 20,000 writes / day
- **Document Deletes**: 20,000 deletes / day
- **Database Storage**: 1.0 GiB total stored data
- **Network Egress**: 10.0 GiB / month

### Exact Quota Budgeting for 12 Distributors (35 Customers Each):

#### A. Daily Read Consumption
- **App Launch & Customer Screen Load**:
  - Each distributor reads their 35 customer cards (`distributor_customers`): $35 \text{ reads}$.
  - Estimated app launches/reloads per distributor: 5 times / day.
  - $12 \text{ distributors} \times 35 \text{ docs} \times 5 = \mathbf{2,100\text{ reads/day}}$.
- **Order & Report Queries**:
  - Daily order review (date-based filtered queries): ~50 reads / distributor.
  - $12 \text{ distributors} \times 50 = \mathbf{600\text{ reads/day}}$.
- **Total Estimated Daily Reads**: $\mathbf{2,700\text{ reads/day}}$ out of 50,000.
- **Safety Margin**: **94.6% unused read buffer remaining**.

#### B. Daily Write Consumption
- **Delivery Orders Placement**:
  - Each order executes 3 writes in a transaction: Order Doc + Baki Ledger Doc + Customer Checkpoint Update.
  - Average deliveries: 35 orders / distributor / day.
  - $12 \text{ distributors} \times 35 \text{ orders} \times 3 \text{ writes} = \mathbf{1,260\text{ writes/day}}$.
- **Payment Collections**:
  - Each payment executes 3 writes: Payment Doc + Jama Ledger Doc + Customer Checkpoint Update.
  - Estimated collections: 10 collections / distributor / day.
  - $12 \text{ distributors} \times 10 \times 3 = \mathbf{360\text{ writes/day}}$.
- **Zero-Write Shift Rollover**:
  - Exactly 1 write per distributor updating `distributor_shifts/{distId}`:
  - $12 \text{ distributors} \times 1 = \mathbf{12\text{ writes/day}}$.
- **Audit Logs & Customer Edits**: ~100 writes/day total.
- **Total Estimated Daily Writes**: $\mathbf{1,732\text{ writes/day}}$ out of 20,000.
- **Safety Margin**: **91.34% unused write buffer remaining**.

---

## 3. Categorized Spark Enforceability Classification

### 3.1 Fully Enforceable on Firebase Spark ($0/month)
1. **12-Distributor Tenant Isolation**: Enforced via `resource.data.distributor_id == getUserDistributorId()`.
2. **Complete Admin Financial Lockout**: Complete removal of `isAdmin()` from financial rules.
3. **Single-Use Ledger Protection**: Dual-snapshot `!exists()` and `existsAfter()` prevents ledger entry reuse.
4. **Zero-Orphan Transaction Coupling**: Mandatory deterministic ID coupling across orders, payments, and ledgers.
5. **Historical Record Immutability**: `allow update, delete: if false;` on orders, payments, ledgers, and invoices.
6. **Date-Based Zero-Write Shift Rollover**: Zero historical order updates; consumes only 12 writes/day.
7. **Offline Draft Recovery & Transparency**: Local IndexedDB draft store preventing deceptive success toasts.
8. **Audit Log Payload Sanitization**: Rule-level rejection of financial keys.

### 3.2 Partially Enforceable on Firebase Spark
1. **Self-Account Arithmetic Modification**:
   - *Limitation*: Because there is no trusted server, a distributor who modifies their own APK bytecode can enter fictitious orders or cash payments for their *own* customers.
   - *Mitigation*: Monotonic rules prevent arbitrary balance overwrites, ledgers are append-only, and any falsification is isolated strictly to that distributor's own agency.

### 3.3 Not Enforceable Without Trusted Server Execution
1. **Zero-Trust Physical Audit**: Rules cannot verify whether physical milk was delivered or physical cash handed over.
2. **Dynamic Ledger Sum Derivation on Screen Load**: Computing live balances by scanning thousands of ledger documents exceeds Spark's 50,000 read quota within hours. Solved via Hybrid Checkpoint Architecture.

