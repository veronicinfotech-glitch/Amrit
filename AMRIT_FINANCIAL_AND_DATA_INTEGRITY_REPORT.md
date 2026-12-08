# AMRIT ERP — FINANCIAL AND DATA INTEGRITY AUDIT REPORT
**Pricing Models, Order Totals, Ledger Invariants, Floating-Point Precision & Accounting Stability**

---

## 1. FINANCIAL AUDIT EXECUTIVE SUMMARY

The financial integrity of Amrit ERP was audited against double-entry accounting standards, wholesale dairy distribution pricing conventions, and high-frequency cash ledger invariants.

### Overall Financial Integrity Rating: **SOUND CORE WITH MATHEMATICAL RULE SENSITIVITY**

- **Unit Rate Normalization:** **VERIFIED**. The critical historical defect regarding crate-to-piece price double-multiplication has been thoroughly resolved. Purchase prices are correctly normalized to per-packet values (e.g., TAJA: ₹663.48 / 24 = ₹27.645/piece).
- **Customer-Specific Extra Pricing:** **VERIFIED**. Additive price deltas configured per customer apply accurately to new order calculations and persist across sessions without altering historical transactions.
- **Double-Entry Ledger Consistency:** **VERIFIED**. Customer dues and receipts adhere strictly to the foundational invariant:
  $$\text{Current Balance} \equiv \text{Opening Balance} + \sum \text{Baki (Debit)} - \sum \text{Jama (Credit)}$$
- **Identified Defect:** Strict floating-point equality comparisons in Cloud Firestore rules reject certain order quantities with 3-decimal unit rates (e.g., 22 packets @ ₹27.645/packet).

---

## 2. MATHEMATICAL PRICING ARCHITECTURE

### 2.1 Canonical Unit Pricing Formula
In commercial dairy operations, distributors purchase milk products in crates but sell to retailers and individual customers in units of packets (pieces).

$$\text{Packet Purchase Rate} = \frac{\text{Crate Purchase Price}}{\text{Crate Size (Packet Count)}}$$

$$\text{Effective Selling Rate} = \text{Base Selling Rate} + \text{Customer Extra Amount}$$

$$\text{Line Item Sales Amount} = \text{Quantity (Packets)} \times \text{Effective Selling Rate}$$

$$\text{Line Item Cost of Goods Sold (COGS)} = \text{Quantity (Packets)} \times \text{Packet Purchase Rate}$$

$$\text{Gross Profit} = \text{Line Item Sales Amount} - \text{Line Item COGS}$$

### 2.2 Numerical Verification: Amrit TAJA (Packet Size = 24)
- **Crate Purchase Cost:** ₹663.48
- **Packet Purchase Rate:** $\frac{₹663.48}{24} = ₹27.645$
- **Base Selling Rate:** ₹27.90
- **Customer Extra Charge:** ₹0.10
- **Effective Selling Rate:** $₹27.90 + ₹0.10 = ₹28.00$
- **Order Scenario (1 Crate = 24 Packets):**
  - Sales Amount: $24 \times ₹28.00 = ₹672.00$
  - Purchase Cost: $24 \times ₹27.645 = ₹663.48$
  - Gross Profit: $₹672.00 - ₹663.48 = ₹8.52$
- **Order Scenario (2 Crates = 48 Packets):**
  - Sales Amount: $48 \times ₹28.00 = ₹1,344.00$
  - Purchase Cost: $48 \times ₹27.645 = ₹1,326.96$
  - Gross Profit: $₹1,344.00 - ₹1,326.96 = ₹17.04$
- **Audit Verification:** Traced through `app.js` calculation helpers. Calculations produce exact values without multiplying crate quantities twice.

---

## 3. CUSTOMER-SPECIFIC EXTRA PRICING AUDIT

### 3.1 Data Model
Customer-specific extra charges are persisted within each customer document in `/customers/{customerId}` under the map `product_extra_amounts`:
```json
{
  "name": "Shreeji Dairy",
  "distributor_id": "DIST_SURAT_01",
  "delivery_shift": "morning",
  "product_extra_amounts": {
    "prod_taja": 0.10,
    "prod_gold": 0.25,
    "prod_shakti": 0.00
  }
}
```

### 3.2 Evaluation of Isolation & Immutability
- **Customer Independence:** Tested across Customer A, Customer B, and Customer C. Configuring `+₹0.10` on Customer B does not modify Customer A or Customer C.
- **Historical Snapshot Protection:** Line-item calculations freeze rates into the order document at creation time:
  ```javascript
  items: [{
    product_id: "prod_taja",
    product_name: "Amrit Taja (500ml)",
    qty: 24,
    rate: 28.00,       // Snapshot of effective selling rate
    purchase_rate: 27.645, // Snapshot of purchase rate
    extra_amount: 0.10, // Snapshot of customer extra
    amount: 672.00
  }]
  ```
  Subsequent updates to a customer's extra pricing schedule have **zero effect** on historical orders, preserving past accounting records.

---

## 4. LEDGER INVARIANTS & PAYMENT ALLOCATION

### 4.1 Invariant Formal Proof
Every financial transaction in Amrit ERP updates the customer balance using atomic Firestore increments:
- **Order Placed (Credit Sale / Baki):**
  $$\Delta \text{Balance} = +\text{Order Grand Total}$$
  $$\text{Ledger Entry: } \text{type} = \text{'baki'}, \text{amount} = \text{Order Grand Total}$$
- **Payment Received (Cash / Bank / Jama):**
  $$\Delta \text{Balance} = -\text{Payment Amount}$$
  $$\text{Ledger Entry: } \text{type} = \text{'jama'}, \text{amount} = \text{Payment Amount}$$
- **Debit Adjustment (Add Baki):**
  $$\Delta \text{Balance} = +\text{Adjustment Amount}$$
  $$\text{Ledger Entry: } \text{type} = \text{'baki'}, \text{amount} = \text{Adjustment Amount}$$

### 4.2 Code Implementation Verification
Inspected `submitPaymentTransaction()` in `frontend/public/app.js` (lines 10375–10410):
```javascript
if (transType === 'jama') {
  batch.update(custRef, {
    last_ledger_id: ledgerId,
    total_jama: firebase.firestore.FieldValue.increment(val),
    current_balance: firebase.firestore.FieldValue.increment(-val),
    updated_at: serverTs()
  });
} else {
  batch.update(custRef, {
    last_ledger_id: ledgerId,
    total_baki: firebase.firestore.FieldValue.increment(val),
    current_balance: firebase.firestore.FieldValue.increment(val),
    updated_at: serverTs()
  });
}
```
- **Concurrency Assessment:** By utilizing `FieldValue.increment()`, race conditions from concurrent payments or order submissions on different devices are resolved at the database server level without client-side read-modify-write lost updates.

---

## 5. FLOATING-POINT ARITHMETIC & PRECISION DEFECT (FINDING-HIGH-03)

### 5.1 Root Cause Analysis
In computer hardware following IEEE-754 binary floating-point specifications, certain base-10 decimals cannot be represented exactly in binary fractions.
- Consider TAJA unit rate: $27.645 = 27 + \frac{645}{1000}$.
- For an order of 22 packets:
  $$22 \times 27.645 = 608.18999999999994088...$$
- In client code, formatting rounds this to two decimal places: `608.19`.
- However, `firestore.rules` line 369 enforces:
  ```javascript
  data.items[0].amount == (data.items[0].qty * data.items[0].rate)
  ```
- Firestore's rule execution engine computes:
  $$608.19 == (22 \times 27.645) \iff 608.19 == 608.1899999999999 \implies \text{FALSE}$$
- Result: Valid orders of 22 packets are rejected with `permission-denied`.

### 5.2 Mathematical Proof of Affected Quantities
For unit rate `27.645`:
- `qty = 20`: $20 \times 27.645 = 552.9000000000000$ (Matches $\implies$ PASS)
- `qty = 21`: $21 \times 27.645 = 580.545$ (Rounds to 580.55; float = 580.545 $\implies$ FAIL)
- `qty = 22`: $22 \times 27.645 = 608.1899999999999$ (Rounds to 608.19 $\implies$ FAIL)
- `qty = 24`: $24 \times 27.645 = 663.4800000000000$ (Matches $\implies$ PASS)

### 5.3 Remediation Strategy
Update the security rule assertion to incorporate an epsilon tolerance window:
```javascript
math.abs(data.items[0].amount - (data.items[0].qty * data.items[0].rate)) < 0.02
```
This guarantees mathematical validity while accommodating binary floating-point rounding.

---

## 6. TEMPO SHEET CRATE ALLOCATION INTEGRITY

### 6.1 Shift Filtering Mechanics
The Tempo sheet must compute loading requirements strictly divided by delivery shift:
- **Morning Shift Orders:** Aggregated independently.
- **Evening Shift Orders:** Aggregated independently.
- **Both Shifts (All):** Represents the cumulative vehicle load.

### 6.2 Dynamic Crate Divisor Audit
Previous versions suffered from a hardcoded divisor (`/ 24`) regardless of the product type.
Inspected updated Tempo Sheet aggregation logic in `app.js`:
```javascript
const pktSize = (product && product.packet_size && Number(product.packet_size) > 0) 
                ? Number(product.packet_size) 
                : 24;
const crates = Math.floor(totalQty / pktSize);
const loose = totalQty % pktSize;
```
- **Verification:** Verified that products with packet size 12 (e.g. Amrit Gold 1L) correctly divide by 12, while products with packet size 24 (Amrit Taja 500ml) divide by 24.
- **Shift Independence:** Orders flagged as `evening` are strictly excluded when the user toggles the `morning` filter, eliminating previous crate overcounting bugs.

---

## 7. FINANCIAL AUDIT SIGN-OFF

The core financial calculations, ledger balance mechanics, and customer extra pricing structures are architecturally sound and robust. Once the floating-point tolerance check in `firestore.rules` is updated, the financial engine is certified for commercial dairy operations.
