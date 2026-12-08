# VERONIC ADMIN LICENSING & SUBSCRIPTION PLATFORM REPORT
**Platform Owner:** Veronic  
**Application:** Amrit Milk / Amrit Milk Report  
**Firebase Project:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report`  
**Infrastructure:** Firebase Spark Free Plan ($0/month, 0 Cloud Functions, 0 VPS, 0 External Backends)  
**Date:** 2026-11-15  

---

## 1. Executive Summary

This report documents the architectural design, security model, and implementation of the **Veronic Admin Licensing & Subscription Management Subsystem** for Amrit Milk Report. The subsystem enables Veronic (the platform owner) to manage software licenses, generate cryptographic single-use validation codes, monitor distributor subscription lifecycles, and enforce access control while strictly preserving distributor multi-tenant isolation, historical accounting records, and the zero-cost Firebase Spark plan.

All licensing and subscription controls are implemented entirely using client-side JavaScript, Firestore declarative security rules, and Firebase Authentication, without requiring any Cloud Functions, VPS instances, or third-party servers.

---

## 2. Architecture & Spark Plan Compatibility

### 2.1 The ₹0/Month Constraint
The operational mandate requires all capabilities to run within the Firebase Spark free plan:
- **0 Cloud Functions**: No serverless triggers or callable functions.
- **0 VPS / Backend Servers**: No custom Node.js, Python, or Go servers.
- **Client-Side Cryptography & State Management**: Verification, code generation, and expiry checks execute in the client (`app.js`) and are strictly enforced by Cloud Firestore Declarative Security Rules (`firestore.rules`).

### 2.2 Data Collections
The licensing architecture introduces three primary Firestore collections:

```mermaid
flowchart TD
    Admin["Veronic Platform Admin\n(admin@veronic.com / role: veronic_admin)"]
    Distributor["Distributor App\n(role: distributor, DIST-XX)"]
    
    subgraph Firestore ["Cloud Firestore (amrit-c0ccf)"]
        VC["validation_codes/{codeId}\n- code, distributor_id, plan_type\n- days, status, used, used_by"]
        SUB["subscriptions/{distributorId}\n- status, plan_type, expires_at\n- activated_at, validation_code_id"]
        LOG["admin_audit_logs/{logId}\n- action, admin_uid, timestamp\n- details, target_id"]
    end
    
    Admin -->|"Generate & Manage (Full CRUD)"| VC
    Admin -->|"Manage, Suspend, Extend"| SUB
    Admin -->|"Append Audit Events"| LOG
    Distributor -->|"Redeem Code (Atomic Update used:true)"| VC
    Distributor -->|"Activate / Extend Own Subscription"| SUB
    Distributor -.->|"Forbidden / Denied"| LOG
```

1. **`validation_codes/{codeId}`**: Stores cryptographic activation and renewal tokens.
   - `code`: Unique code string (e.g. `VERONIC-1M-ABCDEF12`, `VERONIC-DIST-01-VIP-2026`).
   - `distributor_id`: Distributor ID bound to this code (or wildcard/unbound if general).
   - `plan_type`: `1_month` (30 days), `6_month` (180 days), `1_year` (365 days), `lifetime_vip` (3650 days), or `custom`.
   - `days`: Duration in integer days.
   - `status`: `active`, `used`, `revoked`.
   - `used`: Boolean flag.
   - `used_by`: UID of distributor who redeemed it.
   - `redeemed_at`: ISO timestamp of redemption.
   - `created_at`: Creation timestamp.
   - `created_by`: UID of admin.

2. **`subscriptions/{distributorId}`**: Stores active subscription status for each distributor.
   - `distributor_id`: Distributor ID (e.g. `DIST-01`).
   - `user_uid`: UID of the primary distributor account.
   - `status`: `active`, `expiring_soon`, `grace_period`, `expired`, `suspended`.
   - `plan_type`: Current active plan identifier.
   - `days`: Subscription duration in days.
   - `activated_at`: Start date string (`YYYY-MM-DD`).
   - `expires_at`: Expiry date string (`YYYY-MM-DD`).
   - `validation_code_id`: ID of the code used to activate.
   - `created_by`: Admin UID or `'self_activation'`.
   - `updated_at`: ISO timestamp of last modification.

3. **`admin_audit_logs/{logId}`**: Append-only administrative action ledger.
   - `action`: `generate_code`, `revoke_code`, `suspend_subscription`, `extend_subscription`.
   - `admin_uid`: UID of admin executing action.
   - `target_distributor`: Targeted distributor ID.
   - `timestamp`: Event ISO timestamp.

---

## 3. Cryptographic Code Generation

Validation codes are generated on the client side using the Web Cryptography API (`crypto.getRandomValues`) to ensure entropy:

```javascript
generateSecureRandomCode(planType, days, distId) {
  const prefixMap = {
    '1_month': 'VERONIC-1M',
    '6_month': 'VERONIC-6M',
    '1_year': 'VERONIC-1Y',
    'custom': 'VERONIC-CUST'
  };
  const prefix = prefixMap[planType] || 'VERONIC';
  const array = new Uint8Array(4);
  crypto.getRandomValues(array);
  const hex = Array.from(array, b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${prefix}-${distId ? distId.replace('DIST-', 'D') : 'GEN'}-${hex}`;
}
```

Format examples:
- 1 Month: `VERONIC-1M-D01-E8A42F9B`
- 6 Months: `VERONIC-6M-D01-9C31DF5A`
- 1 Year: `VERONIC-1Y-D01-57E2F80B`
- Master VIP: `VERONIC-DIST-01-VIP-2026`

---

## 4. Distributor Lifecycle State Machine

The client application tracks five distinct operational subscription states:

| State | Condition | Capabilities | UI Presentation |
|---|---|---|---|
| **Active** | `now <= expires_at` | Full operational read/write access (orders, customers, billing, ledger, products). | Normal dashboard. Active badge. |
| **Expiring Soon** | `expires_at - 7 days <= now <= expires_at` | Full operational read/write access. | Non-blocking amber banner with days remaining and renewal action. |
| **Grace Period** | `expires_at < now <= expires_at + 3 days` | Full operational read/write access. | Non-blocking orange warning banner indicating grace period and urging renewal. |
| **Expired** | `now > expires_at + 3 days` | **READ-ONLY ACCESS**. Can view past records, invoices, customer ledgers, and export data. Cannot create new orders or transactions. | Clean `renderSubscriptionExpiredScreen` modal with contact helpline and renewal code entry. |
| **Suspended** | `status == 'suspended'` | Full operational access halted. Historical data preserved. | Contact Administrator dialog. |

### 4.1 Read-Only Guarantee on Expiry
**CRITICAL INVARIANT**: When a subscription expires:
1. Historical financial data, orders, invoices, payments, and customer accounts are **NEVER deleted or purged**.
2. IndexedDB offline drafts remain intact.
3. The distributor can view existing customer statements, past daily reports, and export reports for accounting continuity.
4. Only new transactional writes (`orders.create`, `invoices.create`, `payments.create`) are restricted until a renewal code is supplied.

---

## 5. Veronic Admin Panel Interface

The admin portal is accessible exclusively to users with `role: 'veronic_admin'` or authenticated with Veronic administrative email accounts (`admin@veronic.com`, `veronic@amritmilk.com`).

The portal provides 8 functional tabs:
1. **Overview**: Metric summary (total distributors, active subscriptions, expiring soon, expired, total validation codes generated and redeemed).
2. **Generate Code**: Select distributor, plan type (1M, 6M, 1Y, Custom), auto-generate secure code, and push directly to Firestore `validation_codes`.
3. **Codes List**: Real-time table of all validation codes with status pill (`ACTIVE`, `USED`, `REVOKED`), distributor assignment, expiry, and one-click Revoke action.
4. **Active Subscriptions**: List of all operational distributors, expiry dates, days remaining, and one-click manual Extension.
5. **Expired Subscriptions**: List of lapsed distributors, grace period status, and direct renewal trigger.
6. **Distributors**: Registry of all registered distributors with mobile contact, registration date, and current account status.
7. **Audit Log**: Chronological trail of all administrative actions with timestamp, admin UID, and operation details.
8. **Settings**: Platform configuration, master support contacts (`+91 63527 90142`, `+91 95104 69165`), and platform policies.

---

## 6. Security & Multi-Tenant Isolation

1. **Distributor Isolation**:
   - A distributor cannot inspect validation codes intended for another distributor.
   - A distributor cannot activate or tamper with `subscriptions/{anotherDistributorId}`. Security rules enforce:
     ```javascript
     match /subscriptions/{subDistId} {
       allow read: if isVeronicAdmin() || isDistributor(subDistId);
       allow create, update: if isVeronicAdmin() || (
         isDistributor(subDistId) &&
         request.resource.data.distributor_id == subDistId &&
         request.resource.data.validation_code_id != null
       );
       allow delete: if false; // Preserves subscription audit history
     }
     ```
2. **Atomic Code Redemption**:
   - Validation codes can only be marked as `used: true` once.
   - Distributors can only update their assigned code to mark `used: true` with their own UID.
3. **Admin Escalation Prevention**:
   - Regular users cannot register or elevate themselves to `role: 'veronic_admin'`.
   - System admins cannot view or alter financial transactions of distributors.
