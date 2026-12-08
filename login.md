# 🔐 Amrit / SWAT Milk Report - All Login IDs & Passwords

> **Quick Reference Guide**: All system accounts, credentials, roles, and activation codes for the Amrit / SWAT Milk Report Application (Web, Mobile APK, and Backend REST API).

---

## 📋 Quick Credentials Table

| Role / Account Type | Username / Login ID | Password | Full Name / Description | Mobile Number | Access Level |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 👑 **Super Admin** | `VeronicByAmrit` | `VeronicByAmrit_8080` | Veronic Admin | `+91 63527 90142` | **Full Master Access**: Admin Portal, Code Generator, Lifetime VIP |
| 🛡️ **Administrator** | `admin` | `Admin@123` | Swat Milk Admin | `9876543210` | **System Admin**: Reports, Settings, Users, Master DB |
| 👤 **Operator** | `operator` | `Operator@123` | Ramesh Kumar | `9876543211` | **Daily Operator**: Milk collection, shifts, receipts, printing |
| 🌾 **Member / Farmer** | `farmer` | `Farmer@123` | Rajeshbhai Patel | `9825101001` | **Farmer Member**: Member passbook, deliveries, history |

---

## 1. 👑 Super Admin (Veronic Master Admin Portal)

Used to access the dedicated Veronic Master Admin Portal for private distributor onboarding and account management.

- **Username / ID**: `amrit.veronic` or `amrit.veronic@gmail.com`
- **Email**: `amrit.veronic@gmail.com`
- **UID**: `oyXekYilVBeLS9dsLmNrXzqTIC12`
- **Phone**: `+91 63527 90142`
- **Architecture**: **Private Veronic Multi-Tenant (Firebase Spark Free Tier)**
- **Features**:
  - Direct access to **Veronic Master Admin Portal (એડમિન પોર્ટલ)**
  - Distributor profile binding via Firebase Console Auth UID
  - Automated transactional 29 default customer provisioning
  - Distributor account suspension & reactivation toggle
  - Complete data isolation: zero access to distributor financial records

---

## 2. 🛡️ System Administrator

Main administrative user stored in the local SQLite database and backend server.

- **Username / ID**: `admin`
- **Password**: `Admin@123`
- **Email**: `admin@swatmilk.com`
- **Mobile**: `9876543210`
- **Role**: `admin`
- **Center**: `SWAT-HQ` (Swat Dairy & Milk Collection Center)
- **Features**:
  - Access to full milk collections database
  - View rate charts (Cow & Buffalo slab matrices)
  - User and operator management
  - Audit logs and backups

---

## 3. 👤 Dairy Operator

Used for day-to-day dairy operations at the collection desk.

- **Username / ID**: `operator`
- **Password**: `Operator@123`
- **Email**: `operator@swatmilk.com`
- **Mobile**: `9876543211`
- **Role**: `operator`
- **Center**: `SWAT-HQ`
- **Features**:
  - Morning (સવાર) & Evening (સાંજ) milk entry
  - Automatic Fat / SNF / CLR rate calculation
  - Thermal receipt printing (58mm / 80mm)
  - Daily order dispatch and PDF summary downloads

---

## 4. 🌾 Farmer / Supplier Member

Customer account linked to registered dairy farmer (Member Code: `SWAT-0001`).

- **Username / ID**: `farmer`
- **Password**: `Farmer@123`
- **Email**: `farmer@swatmilk.com`
- **Mobile**: `9825101001`
- **Member Code**: `SWAT-0001`
- **Role**: `member`
- **Features**:
  - Personal milk pouring history and passbook
  - Payment settlement tracking

---

## 5. 🆕 Instant Self-Registration / Any Login

The application allows on-the-fly login:
- Entering any phone number (e.g. `9800000000`) or username with any password on the login screen automatically creates a local **Operator** account with a **2-Day Free Trial**.

---

## 🔑 Available Subscription Activation Codes

If the app asks for an activation code or subscription renewal, enter any of the following valid codes:

| Activation Code | Plan Type | Validity | Status |
| :--- | :--- | :--- | :--- |
| `AMRIT-2026-VIP` | **Lifetime VIP** | 3650 Days (10 Years) | Reusable Master Code |
| `VERONIC-8080-GO` | **1 Year Pack** | 365 Days | Unused |
| `AMRIT-1Y-7788` | **1 Year Pack** | 365 Days | Unused |
| `AMRIT-6M-5522` | **6 Months Pack** | 180 Days | Unused |
| `AMRIT-3M-3311` | **3 Months Pack** | 90 Days | Unused |
| `AMRIT-1M-1100` | **1 Month Pack** | 30 Days | Unused |
| `AMRIT-VIJAY-1M-8076` | **1 Month Pack** | 30 Days | Unused |
| `AMRIT-VIJAY-15D-8347` | **15 Days Pack** | 15 Days | Unused |

> 💡 **Algorithmic Code Rule**: Any code typed in the format `AMRIT-<NAME>-1Y-1234` or containing `VIP` will be accepted automatically by the backend system.

---

## 🚀 How to Run and Log In

### Start the Server:
```bash
cd backend
npm.cmd start
```
*Server runs on:* `http://localhost:3000` (and `http://localhost:5000`)

### Open in Browser:
- Web Application: **[http://localhost:3000](http://localhost:3000)**
- Health Check: **[http://localhost:3000/health](http://localhost:3000/health)**

### REST API Login Call:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "Admin@123"}'
```
