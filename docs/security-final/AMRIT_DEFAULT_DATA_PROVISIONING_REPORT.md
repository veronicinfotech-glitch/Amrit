# AMRIT MILK — DEFAULT DATA PROVISIONING SPECIFICATION & REPORT

**Project:** Amrit Milk App (`com.swatmilk.report`)  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android / Web / Firebase Spark ($0/month)  
**Date:** 2026-11-16  

---

## 1. DEFAULT CUSTOMER FIXTURE SPECIFICATION (29 CUSTOMERS)

Every newly registered distributor receives a default roster of 29 Gujarati customers via `getDefault29Customers()`. 

### Key Characteristics:
- **Zero Starting Balances:** Every customer is seeded with `balance: 0`, `outstanding_balance: 0`, and `total_orders: 0`.
- **Permanent Shifts:** Assigned realistic default shifts (`morning`, `evening`, or `both`) representing real-world milk delivery routes.
- **Gujarati Names:** Grounded in local regional conventions for Gujarat dairy operations.

### Roster Overview:
| # | Customer Name | Default Shift | Route / Location | Initial Balance |
|---|---|---|---|---|
| 1 | Patel Ramesh | Both | Station Road | ₹0.00 |
| 2 | Shah Suresh | Morning | Market Area | ₹0.00 |
| 3 | Desai Mahesh | Evening | College Circle | ₹0.00 |
| 4 | Mehta Dinesh | Morning | Temple Street | ₹0.00 |
| 5 | Joshi Naresh | Both | Bus Stand | ₹0.00 |
| 6 | Dave Rajesh | Morning | Court Road | ₹0.00 |
| 7 | Pandya Hitesh | Evening | Hospital Chowk | ₹0.00 |
| 8 | Trivedi Kamlesh | Morning | Tower Road | ₹0.00 |
| 9 | Shukla Paresh | Both | Main Bazaar | ₹0.00 |
| 10 | Bhatt Yogesh | Morning | Green Park | ₹0.00 |
| 11 | Vyas Mukesh | Evening | Shanti Nagar | ₹0.00 |
| 12 | Jani Bharat | Morning | Patel Colony | ₹0.00 |
| 13 | Thakar Sanjay | Both | Shivam Society | ₹0.00 |
| 14 | Upadhyay Vijay | Morning | Gayatri Nagar | ₹0.00 |
| 15 | Raval Ajay | Evening | Radhe Nagar | ₹0.00 |
| 16 | Oza Manoj | Morning | Sardar Society | ₹0.00 |
| 17 | Parekh Ashok | Both | Krupa Complex | ₹0.00 |
| 18 | Gandhi Kishor | Morning | Anand Flat | ₹0.00 |
| 19 | Vora Pravin | Evening | Gokul Nagar | ₹0.00 |
| 20 | Parikh Jayesh | Morning | Krishna Park | ₹0.00 |
| 21 | Modi Bhavesh | Both | Maruti Nagar | ₹0.00 |
| 22 | Kothari Manish | Morning | Ambika Society | ₹0.00 |
| 23 | Zaveri Girish | Evening | Laxmi Nagar | ₹0.00 |
| 24 | Choksi Ashwin | Morning | Surya Complex | ₹0.00 |
| 25 | Soni Dilip | Both | Pragati Society | ₹0.00 |
| 26 | Doshi Chetan | Morning | Mahavir Society | ₹0.00 |
| 27 | Sheth Ketan | Evening | Vardhman Nagar | ₹0.00 |
| 28 | Shah Nitin | Morning | Navjivan Flat | ₹0.00 |
| 29 | Patel Vipul | Both | Sahjanand Park | ₹0.00 |

---

## 2. DEFAULT PRODUCT CATALOGUE SPECIFICATION (30 CANONICAL PRODUCTS)

The default product catalogue provides instant operational capability across pasteurized milk variants, curd, buttermilk, sweets, and ghee:

| # | Product Code / SKU | Product Name | Packet Size | Default Rate (₹) | Category |
|---|---|---|---|---|---|
| 1 | `COW-500` | Amrit Cow Milk 500ml | 500 ml | ₹30.00 | Milk |
| 2 | `COW-1000` | Amrit Cow Milk 1L | 1000 ml | ₹58.00 | Milk |
| 3 | `BUF-500` | Amrit Buffalo Milk 500ml | 500 ml | ₹35.00 | Milk |
| 4 | `BUF-1000` | Amrit Buffalo Milk 1L | 1000 ml | ₹68.00 | Milk |
| 5 | `GOLD-500` | Amrit Gold (Full Cream) 500ml | 500 ml | ₹33.00 | Milk |
| 6 | `GOLD-1000` | Amrit Gold (Full Cream) 1L | 1000 ml | ₹64.00 | Milk |
| 7 | `TAAZA-500` | Amrit Taaza (Toned) 500ml | 500 ml | ₹27.00 | Milk |
| 8 | `TAAZA-1000` | Amrit Taaza (Toned) 1L | 1000 ml | ₹52.00 | Milk |
| 9 | `SHAKTI-500` | Amrit Standard (Shakti) 500ml | 500 ml | ₹30.00 | Milk |
| 10 | `SLIM-500` | Amrit Slim (Double Toned) 500ml | 500 ml | ₹24.00 | Milk |
| 11 | `CHHAS-500` | Amrit Buttermilk (Masala) 500ml | 500 ml | ₹15.00 | Curd & Beverages |
| 12 | `CHHAS-PLAIN` | Amrit Plain Chhas 500ml | 500 ml | ₹12.00 | Curd & Beverages |
| 13 | `DAHI-200` | Amrit Fresh Dahi 200g | 200 g | ₹20.00 | Curd & Beverages |
| 14 | `DAHI-400` | Amrit Fresh Dahi 400g | 400 g | ₹38.00 | Curd & Beverages |
| 15 | `DAHI-1000` | Amrit Dahi Bucket 1kg | 1000 g | ₹85.00 | Curd & Beverages |
| 16 | `PAN-200` | Amrit Fresh Paneer 200g | 200 g | ₹90.00 | Cheese & Paneer |
| 17 | `PAN-500` | Amrit Fresh Paneer 500g | 500 g | ₹215.00 | Cheese & Paneer |
| 18 | `PAN-1000` | Amrit Fresh Paneer 1kg | 1000 g | ₹420.00 | Cheese & Paneer |
| 19 | `GHEE-500` | Amrit Cow Ghee 500ml | 500 ml | ₹340.00 | Ghee |
| 20 | `GHEE-1000` | Amrit Cow Ghee 1L | 1000 ml | ₹660.00 | Ghee |
| 21 | `GHEE-BUFF-500`| Amrit Buffalo Ghee 500ml | 500 ml | ₹360.00 | Ghee |
| 22 | `GHEE-BUFF-1000`| Amrit Buffalo Ghee 1L | 1000 ml | ₹700.00 | Ghee |
| 23 | `SHRIK-250` | Amrit Kesar Shrikhand 250g | 250 g | ₹75.00 | Sweets |
| 24 | `SHRIK-500` | Amrit Kesar Shrikhand 500g | 500 g | ₹145.00 | Sweets |
| 25 | `MATHA-250` | Amrit Rajbhog Matho 250g | 250 g | ₹80.00 | Sweets |
| 26 | `PEDHA-250` | Amrit Kesar Peda 250g | 250 g | ₹110.00 | Sweets |
| 27 | `PEDHA-500` | Amrit Kesar Peda 500g | 500 g | ₹210.00 | Sweets |
| 28 | `FLAV-MILK-200`| Amrit Elaichi Milk 200ml | 200 ml | ₹30.00 | Beverages |
| 29 | `SWEET-LASSI` | Amrit Sweet Lassi 200ml | 200 ml | ₹25.00 | Beverages |
| 30 | `MANGO-LASSI` | Amrit Mango Lassi 200ml | 200 ml | ₹30.00 | Beverages |

---

## 3. IDEMPOTENT SEEDING ALGORITHM

To prevent duplicate records or overwritten customized rates if network failure triggers a retry:

1. **Customers:**
   ```javascript
   async ensureDefaultCustomersForDistributor(distId) {
     const snap = await this.db.collection('distributor_customers')
       .where('distributor_id', '==', distId)
       .limit(1)
       .get();
     if (!snap.empty) {
       console.log(`[Provisioning] Customers already exist for ${distId}; skipping.`);
       return;
     }
     // Write 29 customers in atomic batches
   }
   ```
2. **Products:**
   ```javascript
   async ensureDefaultProductsForDistributor(distId) {
     const snap = await this.db.collection('distributor_products')
       .where('distributor_id', '==', distId)
       .get();
     const existingSkus = new Set(snap.docs.map(d => d.data().sku || d.data().product_id));
     // Only insert products whose SKU is not already present
   }
   ```

---

## 4. VERIFICATION EVIDENCE

- `[STAGE_C_FIXTURE | Canonical 29 Customer Fixture]` — **PASSED** (29 valid customers verified).
- `[STAGE_C_FIXTURE | Canonical Product Catalogue Integrity]` — **PASSED** (30 products verified with positive rates).
- `[STAGE_C_FIXTURE | Product Provisioning Idempotency]` — **PASSED** (Repeated seeding executes cleanly with zero duplicate records).

---
*Certified by Principal Database Architect.*
