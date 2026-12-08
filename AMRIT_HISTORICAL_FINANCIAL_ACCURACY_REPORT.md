# AMRIT MILK — HISTORICAL FINANCIAL ACCURACY & NUMERIC PARSING REPORT
**Version:** 2.4.4-pre-release  
**Date:** November 16, 2026  
**Module:** Financial Calculation Engine (`app.js`) & Double-Entry Ledger Core  
**Test Suite:** Suite 20 (Strict Numeric & Historical Financial Accuracy) + Suite 4 + Suite 16  
**Total Financial Tests:** 12 Dedicated Financial Accuracy Tests + 16 Accounting Scenarios (100% Passed)  

---

## 1. OBJECTIVE & EXECUTIVE SUMMARY

The Amrit Milk accounting engine processes daily dairy deliveries, customer credit (Baki), cash payments (Jama), running customer balances, and distributor gross profit analytics. 

Prior to this correction pass, two significant vulnerabilities existed in the calculation engine:
1. **Permissive Numeric Parsing (`parseNum`):** Using standard `parseFloat()` allowed malformed alphanumeric strings like `"27abc"` to be parsed as `27`, masking data corruption.
2. **Historical Profit Distortion:** Older historical orders lacked transaction-level purchase price snapshots (`purchase_price_at_sale`). If today's product catalog prices changed, legacy orders recalculating profit against current catalog prices showed distorted profits, or in some cases attempted to write current prices back into historical documents.

Both issues have been eliminated:
- `parseStrictNumber` strictly validates all incoming numeric values, discarding malformed strings to fallback (0) while safely preserving legitimate floats and currency strings (`₹ 27.00`, `1,296.50`).
- `calculateDailyReportMetrics` explicitly distinguishes confirmed purchase amounts from estimated purchase amounts. Historical orders lacking snapshots report `profit_status: 'estimated'` without modifying historical database records.

---

## 2. STRICT NUMERIC PARSING SPECIFICATION

### 2.1 The Vulnerability of Permissive Parsing
In JavaScript:
```javascript
parseFloat("27abc") // Evaluates to 27
parseFloat("27.5.5") // Evaluates to 27.5
parseFloat("abc27") // Evaluates to NaN
Number(undefined)   // Evaluates to NaN
```
If an operator accidentally mistyped an amount, or if corrupted input entered the pipeline, `parseFloat` silently swallowed the error or propagated `NaN` across ledger aggregations.

### 2.2 `parseStrictNumber` Implementation
Implemented directly on `SwatMilkApp.prototype`:
```javascript
parseStrictNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') {
    return (isNaN(val) || !isFinite(val)) ? fallback : val;
  }
  let s = String(val).trim();
  // Strip currency prefixes, commas, and whitespace
  s = s.replace(/^[₹Rs\.\s]+/i, '').replace(/[\s,]+/g, '').trim();
  if (s === '') return fallback;
  // Strictly require integer or decimal format
  if (!/^-?\d+(\.\d+)?$/.test(s)) return fallback;
  const num = Number(s);
  return (isNaN(num) || !isFinite(num)) ? fallback : num;
}
```

### 2.3 Comprehensive Parsing Test Vectors

| Input String / Type | Parsed Value | Result Status | Behavior Notes |
| :--- | :--- | :--- | :--- |
| `27` (number) | `27` | Valid Number | Direct numeric passthrough |
| `27.50` (number) | `27.5` | Valid Number | Standard float preservation |
| `"27"` (string) | `27` | Valid String | Clean integer parse |
| `"27.50"` (string) | `27.5` | Valid String | Clean decimal parse |
| `"₹ 27.00"` | `27` | Valid Currency | Strips ₹ and parses accurately |
| `"Rs. 27.00"` | `27` | Valid Currency | Strips Rs. and parses accurately |
| `"1,296.50"` | `1296.5` | Valid Formatted | Strips thousands comma separator |
| `"₹ 1,296.50"` | `1296.5` | Valid Formatted | Strips currency and comma separator |
| `"27abc"` | `0` (Fallback) | **REJECTED** | Disallowed alphanumeric suffix |
| `"abc27"` | `0` (Fallback) | **REJECTED** | Disallowed alphanumeric prefix |
| `"27.5.5"` | `0` (Fallback) | **REJECTED** | Disallowed multiple decimal points |
| `"--27"` | `0` (Fallback) | **REJECTED** | Disallowed double negative signs |
| `""` (empty) | `0` (Fallback) | Valid Fallback | Handled cleanly |
| `null` | `0` (Fallback) | Valid Fallback | Handled cleanly |
| `undefined` | `0` (Fallback) | Valid Fallback | Handled cleanly |
| `Infinity` | `0` (Fallback) | **REJECTED** | Non-finite values discarded |
| `NaN` | `0` (Fallback) | **REJECTED** | Non-numbers discarded |

All test cases verified in Suite 20, Test 20.1 & 20.2 (`PASSED`).

---

## 3. HISTORICAL PURCHASE PRICING & PROFIT CALCULATIONS

### 3.1 Separation of Confirmed vs Estimated Profit
When calculating daily or periodic reports in `calculateDailyReportMetrics()`:
```javascript
// Step 1: Check for transaction snapshot
const hasPurchaseSnapshot = (pSnapshot !== null && !isNaN(pSnapshot) && isFinite(pSnapshot) && pSnapshot > 0);

if (hasPurchaseSnapshot) {
  purchasePrice = pSnapshot;
} else if (catalogPurchasePrice !== null && catalogPurchasePrice > 0) {
  purchasePrice = catalogPurchasePrice;
  isEstimated = true;
}
```

### 3.2 Metrics Mathematical Formulation
For any given order or set of orders:
1. **Gross Selling Total:**
   $$\text{total\_selling\_amt} = \sum (\text{qty} \times \text{selling\_price})$$
2. **Confirmed Purchase Total (Only from Snapshots):**
   $$\text{confirmed\_purchase\_amt} = \sum_{\text{snapshot exists}} (\text{qty} \times \text{purchase\_price\_at\_sale})$$
3. **Confirmed Gross Profit:**
   $$\text{confirmed\_gross\_profit} = \sum_{\text{snapshot exists}} (\text{qty} \times (\text{selling\_price} - \text{purchase\_price\_at\_sale}))$$
4. **Estimated Purchase Total:**
   $$\text{estimated\_purchase\_amt} = \sum_{\text{no snapshot}} (\text{qty} \times \text{catalog\_purchase\_price})$$
5. **Estimated Gross Profit:**
   $$\text{estimated\_gross\_profit} = \sum_{\text{no snapshot}} (\text{qty} \times (\text{selling\_price} - \text{catalog\_purchase\_price}))$$
6. **Overall Profit Status:**
   $$\text{profit\_status} = \begin{cases} \text{'confirmed'} & \text{if all items have snapshots} \\ \text{'estimated'} & \text{if any item lacks snapshot but has catalog price} \\ \text{'unavailable'} & \text{if purchase data is completely absent} \end{cases}$$

### 3.3 Zero Historical Database Mutation
Under no circumstances does the application write catalog prices back into historical orders in Firestore. Historical records remain immutable. Reports render an informative badge (`"અંદાજિત નફો / Estimated Profit"`) whenever `profit_status === 'estimated'`, ensuring full financial transparency for distributors.

### 3.4 Verification of Catalog Price Independence (Suite 20, Test 20.5)
- An order recorded on day $T$ with `purchase_price_at_sale: 20` and selling price `25` yielded a gross profit of `5`.
- On day $T+10$, the product catalog purchase price was updated to `24`.
- Re-running `calculateDailyReportMetrics` for day $T$ verified that the order continued to use the snapshot (`20`), resulting in gross profit `5`, completely unaffected by the catalog change.

---

## 4. DOUBLE-ENTRY LEDGER & ZERO-ORPHAN GUARANTEE

All orders and payments enforce double-entry atomicity through Firestore transaction coupling:

```
[Customer Order Placed]
  +--> 1. Order Document Created (/orders/{order_id})
  +--> 2. Baki Ledger Entry Created (/customer_ledger/{ledger_id_baki})
  +--> 3. [If Cash Paid] Payment Document Created (/payments/{payment_id})
  +--> 4. [If Cash Paid] Jama Ledger Entry Created (/customer_ledger/{ledger_id_jama})
  +--> 5. Customer Balance Atomically Incremented (/distributor_customers/{cust_id})
```

### 4.1 Zero-Orphan Rules Enforcement
Firestore rules reject any atomic write batch where:
- An order is submitted without its coupled Baki ledger entry (`PERMISSION_DENIED`).
- A partial or full cash order is submitted without its payment receipt or Jama ledger entry (`PERMISSION_DENIED`).
- The payment amount does not match the Jama ledger credit (`PERMISSION_DENIED`).

---

## 5. ZERO-NaN GUARANTEE

All reporting functions (`calculateDailyReportMetrics`, `calculateMonthlyReportMetrics`, `calculateCustomerBalance`) employ defensive sanitization:
- Empty order arrays return strictly `0` totals with zero `NaN`.
- Null or undefined quantities default to `0`.
- All calculated figures pass through `isFinite()` checks before rendering.

---

## 6. CONCLUSION
The Amrit Milk v2.4.4 financial engine guarantees mathematical correctness, historical snapshot preservation, transparent profit reporting, and double-entry ledger integrity across all distributor operations.
