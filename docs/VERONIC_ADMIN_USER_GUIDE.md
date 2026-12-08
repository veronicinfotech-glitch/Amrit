# AMRIT MILK — VERONIC ADMIN USER GUIDE
**Target Audience:** Veronic Enterprise Management & Platform Administrators  
**Platform Owner:** Veronic Enterprise  
**Application:** Amrit Milk Report  
**Version:** 2.4.4 (Android VersionCode: 20)  
**Date:** 2026-11-16

---

## 1. Introduction

The **Veronic Master Admin Portal** is the central management interface for the Amrit Milk multi-distributor distribution platform. Accessible exclusively to authenticated Veronic Administrators, this portal provides full control over distributor account provisioning, route assignments, operational status, customer seeding, and security audits.

---

## 2. Administrator Access & Authentication

### 2.1 Authorized Administrator Credentials
* **Primary Admin Email:** `amrit.veronic@gmail.com`
* **Assigned Role in Firestore:** `role: "veronic_admin"` or `role: "admin"`

### 2.2 Accessing the Admin Portal
1. Open the application.
2. Enter your administrator email and password on the login screen.
3. Upon authentication, the system detects your administrative role and navigates directly to the **Admin Portal** (`admin-portal`).

---

## 3. The 7 Admin Portal Tabs

### Tab 1: 📊 Overview
* Displays real-time aggregate platform metrics:
  - Total Registered Distributors
  - Active vs. Suspended Accounts
  - Total Active Delivery Routes
  - System Health & Security Rule Verification Status
* Quick action shortcuts for onboarding new distributors.

### Tab 2: 🏢 Distributors Directory
* Displays a comprehensive directory of canonical distributors (`DIST-01` through `DIST-12`).
* Details displayed per distributor:
  - Distributor ID & Name
  - Mobile Number & Email
  - Assigned Delivery Route
  - Current Account Status (Active / Suspended)
* One-click navigation to edit details or trigger customer seeding.

### Tab 3: ➕ Create / Register Account
* Used to register new distributors and bind their Firebase Auth identity to Firestore.
* **Key Fields:**
  - `Firebase Auth UID`: Optional. Paste UID if created via Firebase Console/CLI.
  - `Assigned Distributor ID`: Select canonical ID (`DIST-01` to `DIST-12`).
  - `Distributor Name`: Registered enterprise or trade name.
  - `Mobile Number`: 10-digit primary mobile contact.
  - `Login Email`: Primary authentication email address.
  - `Temporary Password`: Required only if creating via in-panel worker.
  - `Delivery Route`: Assigned morning/evening delivery route.
* Automatically triggers provisioning of the 29 verified default retail customers upon submission.

### Tab 4: ⚙️ Account Management
* Manage individual distributor settings:
  - **Status Toggle:** Instantly toggle account between `active` and `suspended`. A suspended distributor is immediately blocked from reading or writing data.
  - **Route Updates:** Update assigned geographic territory or delivery route.
  - **Password Reset:** Trigger an official Firebase password reset email to the distributor's registered address.

### Tab 5: 👥 Customer Provisioning
* Diagnostic and repair hub for customer rosters:
  - Select any distributor (`DIST-01` to `DIST-12`).
  - **Dry Run Audit:** Scans the distributor's customer roster and reports existing, missing, and tombstoned customers without writing to the database.
  - **Execute Provisioning:** Atomically creates missing default customers with opening balance ₹0 while strictly preserving existing balances and respecting soft-deleted tombstones.

### Tab 6: 📜 Activity Logs
* Append-only audit trail recording privileged administrator operations:
  - Account creations (`CREATE_ACCOUNT`)
  - Status suspensions / activations (`UPDATE_STATUS`)
  - Route reassignments (`UPDATE_ROUTE`)
  - Manual customer provisioning runs (`PROVISION_CUSTOMERS`)
* Records the operating admin UID, target distributor ID, and exact timestamp.

### Tab 7: 🛡️ Security Settings
* System verification pane:
  - Confirms active Firestore security rule hash.
  - Verifies that legacy licensing collections (`/activation_codes`, `/validation_codes`, `/subscriptions`) are sealed.
  - Verifies that Admin Financial Lockdown is operational (Admins cannot read customer financial ledgers).

---

## 4. Operational Best Practices

1. **Before Distributing Devices:** Ensure the distributor's account has been created and verified in the Admin Portal, and that the 29 default customers have been provisioned.
2. **Handling Lost or Stolen Devices:** Immediately navigate to **Tab 4 (Account Management)** and set the distributor's status to **Suspended**. This immediately revokes all Firestore read and write capabilities.
3. **Never Share Admin Credentials:** Administrative accounts possess write authority over distributor user records. Keep credentials secure.
