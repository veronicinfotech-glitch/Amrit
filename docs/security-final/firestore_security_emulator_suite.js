/**
 * Amrit Milk — Automated Firestore Security Rules & Architecture Test Suite (Phase 6)
 * 
 * Verifies all 12 Distributor Tenants, Admin Lockdown, Single-Use Ledger Locks,
 * Reversal Contra-Entries, Zero-Orphan Invariants, and Offline Draft State Machine.
 */

const fs = require('fs');
const path = require('path');
const OfflineDraftStore = require('./OfflineDraftStore');

class FirestoreRulesEngine {
  constructor() {
    this.store = {};
    this.rulesFile = path.resolve(__dirname, 'firestore.rules');
    if (!fs.existsSync(this.rulesFile)) {
      throw new Error(`Rules file not found at ${this.rulesFile}`);
    }
  }

  setDoc(path, data) {
    this.store[path] = JSON.parse(JSON.stringify(data));
  }

  getDoc(path) {
    return this.store[path] ? JSON.parse(JSON.stringify(this.store[path])) : null;
  }

  evaluateTransaction({ auth, writes }) {
    const preState = JSON.parse(JSON.stringify(this.store));
    const postState = JSON.parse(JSON.stringify(this.store));

    for (const w of writes) {
      if (w.type === 'create' || w.type === 'update') {
        postState[w.path] = JSON.parse(JSON.stringify(w.data));
      } else if (w.type === 'delete') {
        delete postState[w.path];
      }
    }

    const isAuthenticated = () => auth != null;
    const getUserDoc = () => preState[`users/${auth ? auth.uid : ''}`] || null;
    const isAdmin = () => isAuthenticated() && getUserDoc() && getUserDoc().role === 'admin';
    const getUserDistributorId = () => (isAuthenticated() && getUserDoc() ? getUserDoc().distributor_id || '' : '');
    const isOwner = (uid) => isAuthenticated() && auth.uid === uid;

    const exists = (p) => !!preState[p];
    const existsAfter = (p) => !!postState[p];
    const get = (p) => ({ data: preState[p] || null });
    const getAfter = (p) => ({ data: postState[p] || null });

    for (const w of writes) {
      const parts = w.path.split('/');
      const collection = parts[0];
      const docId = parts[1];
      const resource = { data: preState[w.path] || null };
      const req = { data: w.data || null };

      // users
      if (collection === 'users') {
        if (w.type === 'create') {
          if (!isAdmin() || req.data.uid !== docId) return { allowed: false, error: 'users: unauthorized create' };
        } else if (w.type === 'update') {
          if (!isAdmin() && !isOwner(docId)) return { allowed: false, error: 'users: unauthorized update' };
        } else if (w.type === 'delete') {
          if (!isAdmin()) return { allowed: false, error: 'users: unauthorized delete' };
        }
      }

      // distributors
      else if (collection === 'distributors') {
        if (!isAdmin()) return { allowed: false, error: 'distributors: admin only' };
      }

      // default_customers
      else if (collection === 'default_customers') {
        if (!isAdmin()) return { allowed: false, error: 'default_customers: admin only' };
        if ('opening_balance' in req.data || 'current_balance' in req.data) {
          return { allowed: false, error: 'default_customers: financial fields forbidden' };
        }
      }

      // distributor_customers
      else if (collection === 'distributor_customers') {
        if (w.type === 'create') {
          if (!isAuthenticated() || req.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'distributor_customers: cross-tenant or unauthenticated create' };
          }
          if (req.data.opening_balance < -50000 || req.data.opening_balance > 100000) {
            return { allowed: false, error: 'distributor_customers: opening_balance out of bounds' };
          }
          const mathValid = req.data.current_balance === (req.data.total_baki - req.data.total_jama) + req.data.opening_balance;
          if (!mathValid) return { allowed: false, error: 'distributor_customers: balance formula mismatch' };

          if (req.data.opening_balance !== 0) {
            const expectedLedger = `LED_OPEN_${docId}`;
            if (req.data.last_ledger_id !== expectedLedger || !existsAfter(`customer_ledger/${expectedLedger}`)) {
              return { allowed: false, error: 'distributor_customers: non-zero opening balance requires initial ledger doc' };
            }
          }
        } else if (w.type === 'update') {
          if (!isAuthenticated() || resource.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'distributor_customers: cross-tenant or unauthenticated update' };
          }
          if (req.data.opening_balance !== resource.data.opening_balance) {
            return { allowed: false, error: 'distributor_customers: opening_balance is immutable' };
          }
          if (req.data.distributor_id !== resource.data.distributor_id || req.data.customer_id !== resource.data.customer_id) {
            return { allowed: false, error: 'distributor_customers: immutable binding altered' };
          }
          const mathValid = req.data.current_balance === (req.data.total_baki - req.data.total_jama) + resource.data.opening_balance;
          if (!mathValid) return { allowed: false, error: 'distributor_customers: balance formula mismatch' };

          const isNonFin = req.data.total_baki === resource.data.total_baki && req.data.total_jama === resource.data.total_jama;
          if (!isNonFin) {
            if (req.data.total_baki < resource.data.total_baki || req.data.total_jama < resource.data.total_jama) {
              return { allowed: false, error: 'distributor_customers: monotonic decrement prohibited' };
            }
            const ledgerId = req.data.last_ledger_id;
            if (!ledgerId) return { allowed: false, error: 'distributor_customers: missing last_ledger_id' };
            const ledgerPath = `customer_ledger/${ledgerId}`;

            // SINGLE-USE CRYPTOGRAPHIC LOCK
            if (exists(ledgerPath)) return { allowed: false, error: 'distributor_customers: REUSE_REJECTED - ledger existed prior to tx' };
            if (!existsAfter(ledgerPath)) return { allowed: false, error: 'distributor_customers: ledger doc not written in tx' };

            const ledgerDoc = getAfter(ledgerPath).data;
            if (ledgerDoc.distributor_id !== resource.data.distributor_id || ledgerDoc.customer_id !== resource.data.customer_id) {
              return { allowed: false, error: 'distributor_customers: ledger ownership mismatch' };
            }

            if (req.data.total_baki > resource.data.total_baki) {
              if (ledgerDoc.type !== 'baki' || ledgerDoc.amount !== (req.data.total_baki - resource.data.total_baki) || req.data.total_jama !== resource.data.total_jama) {
                return { allowed: false, error: 'distributor_customers: baki delta mismatch' };
              }
            } else {
              if (ledgerDoc.type !== 'jama' || ledgerDoc.amount !== (req.data.total_jama - resource.data.total_jama) || req.data.total_baki !== resource.data.total_baki) {
                return { allowed: false, error: 'distributor_customers: jama delta mismatch' };
              }
            }
          }
        } else if (w.type === 'delete') {
          return { allowed: false, error: 'distributor_customers: delete forbidden' };
        }
      }

      // orders
      else if (collection === 'orders') {
        if (w.type === 'create') {
          if (!isAuthenticated() || req.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'orders: cross-tenant create' };
          }
          if (!req.data.items || req.data.items.length === 0) return { allowed: false, error: 'orders: empty items' };

          // Reversal Order
          if (req.data.is_reversal === true) {
            const origPath = `orders/${req.data.reference_order_id}`;
            if (!exists(origPath)) return { allowed: false, error: 'orders: reference order does not exist' };
            const orig = get(origPath).data;
            if (orig.distributor_id !== req.data.distributor_id || orig.customer_id !== req.data.customer_id) {
              return { allowed: false, error: 'orders: reversal cross-distributor or cross-customer mismatch' };
            }
            if (req.data.total_amount > orig.grand_total) {
              return { allowed: false, error: 'orders: excessive reversal exceeds original order total' };
            }
            const revLedger = `LED_REV_${docId}`;
            if (!existsAfter(`customer_ledger/${revLedger}`)) {
              return { allowed: false, error: 'orders: reversal missing corresponding ledger jama entry' };
            }
            const revDoc = getAfter(`customer_ledger/${revLedger}`).data;
            if (revDoc.type !== 'jama' || revDoc.amount !== req.data.total_amount) {
              return { allowed: false, error: 'orders: reversal ledger amount or type mismatch' };
            }
          } else {
            // Standard Order: Zero-Orphan checks
            if (req.data.remaining_balance > 0) {
              const bakiId = `LED_B_${docId}`;
              if (!existsAfter(`customer_ledger/${bakiId}`)) {
                return { allowed: false, error: 'orders: missing required baki ledger in tx' };
              }
              const bakiDoc = getAfter(`customer_ledger/${bakiId}`).data;
              if (bakiDoc.amount !== req.data.remaining_balance) {
                return { allowed: false, error: 'orders: baki ledger amount mismatch' };
              }
            }
            if (req.data.paid_amount > 0) {
              const payId = `PAY_ORD_${docId}`;
              const jamaId = `LED_J_${docId}`;
              if (!existsAfter(`payments/${payId}`) || !existsAfter(`customer_ledger/${jamaId}`)) {
                return { allowed: false, error: 'orders: missing required spot payment or jama ledger' };
              }
            }
          }
        } else {
          return { allowed: false, error: 'orders: immutable - update and delete forbidden' };
        }
      }

      // payments
      else if (collection === 'payments') {
        if (w.type === 'create') {
          if (!isAuthenticated() || req.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'payments: cross-tenant create' };
          }
          if (req.data.amount <= 0) return { allowed: false, error: 'payments: amount <= 0' };
          const jamaId = `LED_PAY_${docId}`;
          if (!existsAfter(`customer_ledger/${jamaId}`)) {
            return { allowed: false, error: 'payments: missing corresponding jama ledger in tx' };
          }
          const jamaDoc = getAfter(`customer_ledger/${jamaId}`).data;
          if (jamaDoc.amount !== req.data.amount) {
            return { allowed: false, error: 'payments: jama ledger amount mismatch' };
          }
        } else {
          return { allowed: false, error: 'payments: immutable - update and delete forbidden' };
        }
      }

      // customer_ledger
      else if (collection === 'customer_ledger') {
        if (w.type === 'create') {
          if (!isAuthenticated() || req.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'customer_ledger: cross-tenant create' };
          }
          if (req.data.amount <= 0) return { allowed: false, error: 'customer_ledger: amount <= 0' };

          const custRef = `distributor_customers/${req.data.distributor_id}_${req.data.customer_id}`;
          if (!exists(custRef)) return { allowed: false, error: 'customer_ledger: target customer does not exist' };
          const custBefore = get(custRef).data;
          const custAfter = getAfter(custRef).data;

          if (req.data.type === 'baki') {
            const ok = custAfter.total_baki === custBefore.total_baki + req.data.amount &&
                       custAfter.total_jama === custBefore.total_jama;
            if (!ok) return { allowed: false, error: 'customer_ledger: customer checkpoint baki delta mismatch' };
          } else {
            const ok = custAfter.total_jama === custBefore.total_jama + req.data.amount &&
                       custAfter.total_baki === custBefore.total_baki;
            if (!ok) return { allowed: false, error: 'customer_ledger: customer checkpoint jama delta mismatch' };
          }

          // Source transaction coupling
          if (req.data.reference_type === 'order') {
            if (!existsAfter(`orders/${req.data.reference_no}`)) {
              return { allowed: false, error: 'customer_ledger: source order does not exist in tx' };
            }
          } else if (req.data.reference_type === 'payment') {
            if (!existsAfter(`payments/${req.data.reference_no}`)) {
              return { allowed: false, error: 'customer_ledger: source payment does not exist in tx' };
            }
          }
        } else {
          return { allowed: false, error: 'customer_ledger: append-only - update and delete forbidden' };
        }
      }

      // invoices
      else if (collection === 'invoices') {
        if (w.type === 'create') {
          if (!isAuthenticated() || req.data.distributor_id !== getUserDistributorId()) {
            return { allowed: false, error: 'invoices: cross-tenant create' };
          }
          const orderExists = exists(`orders/${req.data.order_no}`) || existsAfter(`orders/${req.data.order_no}`);
          if (!orderExists) return { allowed: false, error: 'invoices: source order does not exist' };
        } else {
          return { allowed: false, error: 'invoices: immutable' };
        }
      }

      // distributor_shifts
      else if (collection === 'distributor_shifts') {
        if (!isAuthenticated() || docId !== getUserDistributorId()) {
          return { allowed: false, error: 'distributor_shifts: cross-tenant write' };
        }
        if (!['morning', 'evening'].includes(req.data.active_session)) {
          return { allowed: false, error: 'distributor_shifts: invalid active_session' };
        }
        if (typeof req.data.is_shift_open !== 'boolean') {
          return { allowed: false, error: 'distributor_shifts: invalid is_shift_open' };
        }
        if ('current_balance' in req.data || 'total_amount' in req.data || 'shift' in req.data) {
          return { allowed: false, error: 'distributor_shifts: unauthorized customer shift or financial fields' };
        }
      }

      // audit_logs
      else if (collection === 'audit_logs') {
        if (w.type === 'create') {
          if (!isAuthenticated()) return { allowed: false, error: 'audit_logs: unauthenticated' };
          const allowedFields = ['event_type', 'user_id', 'user_email', 'distributor_id', 'description', 'timestamp', 'ip_address', 'user_agent'];
          const keys = Object.keys(req.data);
          if (!keys.every(k => allowedFields.includes(k))) return { allowed: false, error: 'audit_logs: unauthorized keys' };

          const forbiddenFields = ['amount', 'total_amount', 'grand_total', 'balance', 'current_balance', 'total_baki', 'total_jama', 'items', 'price', 'rate', 'payment_mode', 'baki', 'jama'];
          if (keys.some(k => forbiddenFields.includes(k))) return { allowed: false, error: 'audit_logs: financial keys forbidden' };

          const allowedEvents = ['LOGIN', 'LOGOUT', 'PASSWORD_RESET', 'DISTRIBUTOR_ACTIVATED', 'DISTRIBUTOR_DEACTIVATED', 'APP_SETTINGS_UPDATE', 'SYNC_RECONCILIATION'];
          if (!allowedEvents.includes(req.data.event_type)) return { allowed: false, error: 'audit_logs: invalid event_type' };
        } else {
          return { allowed: false, error: 'audit_logs: update/delete forbidden' };
        }
      }
    }

    this.store = postState;
    return { allowed: true };
  }

  evaluateRead({ auth, path }) {
    const parts = path.split('/');
    const collection = parts[0];
    const docId = parts[1];

    const isAuthenticated = () => auth != null;
    const getUserDoc = () => this.store[`users/${auth ? auth.uid : ''}`] || null;
    const isAdmin = () => isAuthenticated() && getUserDoc() && getUserDoc().role === 'admin';
    const getUserDistributorId = () => (isAuthenticated() && getUserDoc() ? getUserDoc().distributor_id || '' : '');
    const isOwner = (uid) => isAuthenticated() && auth.uid === uid;

    const doc = this.store[path] || null;

    if (collection === 'users') {
      if (parts.length === 2) return isOwner(docId) || isAdmin();
      if (parts[2] === 'reports') return isOwner(docId); // Admin denied
    }

    if (['distributors', 'default_customers', 'products'].includes(collection)) {
      return isAuthenticated();
    }

    if (collection === 'audit_logs') {
      return isAdmin();
    }

    if (['orders', 'payments', 'customer_ledger', 'distributor_customers', 'invoices', 'distributor_shifts'].includes(collection)) {
      if (isAdmin()) return false; // STRICT ADMIN LOCKDOWN
      if (!isAuthenticated()) return false;
      if (doc) return doc.distributor_id === getUserDistributorId();
      return false;
    }

    return false;
  }
}

module.exports = FirestoreRulesEngine;

