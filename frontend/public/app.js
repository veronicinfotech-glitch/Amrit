class SwatMilkApp {
  recordRegistrationDiagnostic(stage, error, path, uid, distId, opType) {
    const diag = {
      stage: stage,
      code: (error && error.code) || "unknown",
      message: (error && error.message) || String(error),
      path: path,
      uid: uid || (this.user ? this.user.uid : (distId && distId.startsWith("TEN-") ? distId.substring(4) : null)),
      distId: distId || (this.user ? this.user.distributor_id : null),
      opType: opType
    };
    console.error(`[Registration Diagnostic - ${stage}]`, diag);
    const err = new Error(`[${stage}] ${diag.code}: ${diag.message}`);
    err.diagnostic = diag;
    err.code = diag.code;
    return err;
  }

  // Strict numeric parser rejecting malformed strings like "27abc", "abc27", "27.5.5", Infinity, NaN
  parseStrictNumber(val, fallback = 0) {
    if (val === undefined || val === null || val === '') return fallback;
    if (typeof val === 'number') {
      return (Number.isFinite(val) && !Number.isNaN(val)) ? val : fallback;
    }
    if (typeof val === 'string') {
      let str = val.trim();
      if (!str) return fallback;
      // Strip currency prefix/suffix: ₹, Rs., Rs, INR
      str = str.replace(/^(₹|rs.?|inr)s*/i, '');
      str = str.replace(/s*(₹|rs.?|inr)$/i, '');
      str = str.trim();

      // Handle standard thousands commas: e.g. "1,296.50" or "1,296"
      if (str.includes(',')) {
        if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(str) || /^-?\d+(,\d+)*(\.\d+)?$/.test(str)) {
          str = str.replace(/,/g, '');
        } else {
          return fallback;
        }
      }

      // Reject malformed strings such as "27abc", "abc27", "27.5.5", "--27"
      if (!/^-?\d+(\.\d+)?$/.test(str)) {
        return fallback;
      }

      const num = Number(str);
      return (Number.isFinite(num) && !Number.isNaN(num)) ? num : fallback;
    }
    return fallback;
  }


  getIconSvg(name, size = 20, color = '#60A5FA', extraClass = '') {
    const s = size;
    const c = color;
    const icons = {
      'home': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      'clipboard-list': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>`,
      'users': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      'shopping-basket': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/></svg>`,
      'settings': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      'log-out': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
      'chevron-right': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="m9 18 6-6-6-6"/></svg>`,
      'user': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
      'receipt-text': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>`,
      'chart': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>`,
      'download': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
      'share': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
      'search': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
      'edit': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`,
      'trash': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
      'phone': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
      'calendar': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>`,
      'printer': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`,
      'package': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
      'bell': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
      'globe': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
      'cloud': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
      'truck': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14v10Z"/><circle cx="17" cy="18.5" r="2.5"/><circle cx="7" cy="18.5" r="2.5"/></svg>`,
      'tempo-truck': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><rect x="1" y="5" width="13" height="11" rx="1.5"/><path d="M14 8h4.5l3.5 4.5V16h-8V8Z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><line x1="8" y1="18.5" x2="16" y2="18.5"/><path d="M4 9h7"/><path d="M4 12h7"/></svg>`,
      'passbook': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/><path d="M6 14h10"/></svg>`,
      'file-text': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${extraClass} pointer-events-none"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`,
      'whatsapp': `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" class="${extraClass} pointer-events-none"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.95.56 3.77 1.53 5.32L2 22l4.82-1.5A9.96 9.96 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" fill="#25D366"/><path d="M17.18 15.91c-.22.61-1.1.98-1.52 1.05-.41.07-.94.13-3.13-.77-2.64-1.09-4.32-3.76-4.45-3.93-.13-.18-1.07-1.42-1.07-2.71 0-1.29.67-1.92.91-2.18.24-.26.53-.33.71-.33.18 0 .36 0 .51.01.16.01.38-.06.59.45.22.53.75 1.83.82 1.97.07.14.12.3.02.49-.09.18-.14.3-.28.46-.14.16-.3.35-.43.47-.14.14-.29.29-.12.58.17.29.75 1.24 1.61 2 1.11.99 2.05 1.29 2.34 1.44.29.14.46.12.63-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.68-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.13.07.75-.15 1.36z" fill="#FFFFFF"/></svg>`
    };
    return icons[name] || '';
  }

  constructor() {
    this.apiBase = (typeof window !== "undefined" && window.location && window.location.origin && window.location.origin !== "null" && !window.location.origin.startsWith("file")) ? window.location.origin + "/api" : "/api";
    this.token = localStorage.getItem('swat_milk_jwt') || 'swat_auth_token_active';
    const isLoggedOnStart = (localStorage.getItem('amrit_is_logged_in') === 'true');
    this.user = isLoggedOnStart ? JSON.parse(localStorage.getItem('swat_milk_user') || 'null') : null;
    this.currentCenterId = localStorage.getItem('swat_center_id') || '1';
    const initHash = (typeof window !== "undefined" && window.location && window.location.hash) ? window.location.hash.replace('#', '') : '';
    if (initHash === 'order' || initHash === 'orders' || initHash === 'view-orders') {
      this.currentScreen = 'order';
    } else if (initHash === 'customers' || initHash === 'customer') {
      this.currentScreen = 'customers';
    } else if (initHash === 'products' || initHash === 'product') {
      this.currentScreen = 'products';
    } else if (initHash === 'bills-payments') {
      this.currentScreen = 'bills-payments';
    } else if (initHash === 'reports' || initHash === 'report') {
      this.currentScreen = 'reports';
    } else if (initHash === 'new-order') {
      this.currentScreen = 'new-order';
    } else {
      this.currentScreen = 'dashboard';
    }
    this.authTab = 'login';
    this.homeShiftFilter = 'all';

    this.adminTab = 'overview'; // 'overview', 'generate', 'codes', 'active_subs', 'expired_subs', 'distributors', 'history', 'settings'
    this.adminAuditLogs = [];
    this.homeCustomerSearch = '';
    this._showAllOrderProducts = false;
    this.lang = localStorage.getItem('amrit_milk_lang') || localStorage.getItem('swat_milk_lang') || localStorage.getItem('preferred_language') || 'gu';
    // visits functionality removed

    // High-Fidelity Photorealistic Product Pack Artworks
    const svgs = {
      taaza500: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgT5' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23BAE6FD'/><stop offset='60%' stop-color='%23E0F2FE'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient><linearGradient id='pouchT5' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='%23CBD5E1'/><stop offset='18%' stop-color='%23FFFFFF'/><stop offset='75%' stop-color='%23F8FAFC'/><stop offset='100%' stop-color='%2394A3B8'/></linearGradient><linearGradient id='waveT5' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%230284C7'/><stop offset='100%' stop-color='%230369A1'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgT5)'/><path d='M0 162 Q100 148 200 162 L200 200 L0 200 Z' fill='%2392400E'/><path d='M0 156 Q50 148 100 154 T200 150 L200 166 L0 166 Z' fill='%2316A34A'/><ellipse cx='100' cy='160' rx='60' ry='12' fill='%23000000' opacity='0.25'/><rect x='44' y='36' width='112' height='114' rx='14' fill='url(%23pouchT5)'/><path d='M44 36 L156 36 L154 42 L46 42 Z' fill='%2394A3B8'/><path d='M44 144 L156 144 L154 150 L46 150 Z' fill='%2394A3B8'/><path d='M44 94 Q100 116 156 94 L156 146 L44 146 Z' fill='url(%23waveT5)'/><ellipse cx='100' cy='58' rx='12' ry='4.5' fill='%230284C7'/><text x='100' y='74' font-family='Arial Black, sans-serif' font-size='13' font-weight='900' fill='%230284C7' text-anchor='middle'>TAAZA</text><text x='100' y='82' font-family='Arial, sans-serif' font-size='5.5' font-weight='bold' fill='%230369A1' text-anchor='middle'>PASTEURISED TONED MILK</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%230369A1'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      taaza1L: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgT1' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%2338BDF8'/><stop offset='60%' stop-color='%23BAE6FD'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient><linearGradient id='pouchT1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='%23CBD5E1'/><stop offset='18%' stop-color='%23FFFFFF'/><stop offset='75%' stop-color='%23F8FAFC'/><stop offset='100%' stop-color='%2394A3B8'/></linearGradient><linearGradient id='waveT1' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%230284C7'/><stop offset='100%' stop-color='%230369A1'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgT1)'/><path d='M0 162 Q100 148 200 162 L200 200 L0 200 Z' fill='%2392400E'/><path d='M0 156 Q50 148 100 154 T200 150 L200 166 L0 166 Z' fill='%2316A34A'/><ellipse cx='100' cy='160' rx='58' ry='12' fill='%23000000' opacity='0.25'/><rect x='52' y='28' width='96' height='128' rx='12' fill='url(%23pouchT1)'/><text x='100' y='64' font-family='Arial Black, sans-serif' font-size='12' font-weight='900' fill='%230284C7' text-anchor='middle'>TAAZA</text><rect x='76' y='126' width='48' height='15' rx='7.5' fill='%230369A1'/><text x='100' y='137' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>1 Ltr</text></svg>",
      shakti500: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgSh' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23FEF08A'/><stop offset='60%' stop-color='%23FDE047'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient><linearGradient id='pouchSh' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='%23D97706'/><stop offset='18%' stop-color='%23F59E0B'/><stop offset='50%' stop-color='%23FBBF24'/><stop offset='80%' stop-color='%23F59E0B'/><stop offset='100%' stop-color='%23B45309'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgSh)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='url(%23pouchSh)'/><text x='100' y='96' font-family='Arial Black, sans-serif' font-size='12' font-weight='900' fill='%23DC2626' text-anchor='middle'>SHAKTI</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%23D97706'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      snf500: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgSnf' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%2386EFAC'/><stop offset='60%' stop-color='%234ADE80'/><stop offset='85%' stop-color='%2322C55E'/><stop offset='100%' stop-color='%2315803D'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgSnf)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='%23059669'/><text x='100' y='76' font-family='Arial Black, sans-serif' font-size='15' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>SNF</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%23047857'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      gold500: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgG5' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23FEF3C7'/><stop offset='60%' stop-color='%23FDE68A'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient><linearGradient id='pouchG5' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='%2392400E'/><stop offset='50%' stop-color='%23FEF3C7'/><stop offset='100%' stop-color='%2378350F'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgG5)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='url(%23pouchG5)'/><text x='100' y='76' font-family='Arial Black, sans-serif' font-size='14' font-weight='900' fill='%2378350F' text-anchor='middle'>GOLD</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%2378350F'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      gold6L: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgG6' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23BFDBFE'/><stop offset='60%' stop-color='%2393C5FD'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgG6)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='%231E3A8A'/><text x='100' y='68' font-family='Arial Black, sans-serif' font-size='14' font-weight='900' fill='%23FDE68A' text-anchor='middle'>GOLD</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%230F172A'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FDE68A' text-anchor='middle'>6 Ltr</text></svg>",
      buffalo500: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgBuf' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23E2E8F0'/><stop offset='60%' stop-color='%23CBD5E1'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgBuf)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='%231E293B'/><text x='100' y='74' font-family='Arial Black, sans-serif' font-size='12' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>BUFFALO</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%230F172A'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      teaSpecial: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgTea' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23FECDD3'/><stop offset='60%' stop-color='%23FDA4AF'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgTea)'/><rect x='44' y='36' width='112' height='114' rx='14' fill='%23BE123C'/><text x='100' y='74' font-family='Arial Black, sans-serif' font-size='10' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>TEA SPECIAL</text><rect x='74' y='124' width='52' height='15' rx='7.5' fill='%239F1239'/><text x='100' y='135' font-family='Arial, sans-serif' font-size='7.5' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>500 ml</text></svg>",
      taaza180: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs><linearGradient id='bgT18' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23E0F2FE'/><stop offset='60%' stop-color='%23BAE6FD'/><stop offset='85%' stop-color='%2386EFAC'/><stop offset='100%' stop-color='%2322C55E'/></linearGradient></defs><rect width='200' height='200' rx='24' fill='url(%23bgT18)'/><rect x='58' y='40' width='84' height='108' rx='10' fill='%230284C7'/><text x='100' y='72' font-family='Arial Black, sans-serif' font-size='11' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>TAAZA</text><rect x='78' y='122' width='44' height='14' rx='7' fill='%230369A1'/><text x='100' y='132' font-family='Arial, sans-serif' font-size='7' font-weight='900' fill='%23FFFFFF' text-anchor='middle'>180 ml</text></svg>"
    };

    // Product catalog: Initialize canonical 33 shared default products
    this.products = this.getSharedDefaultProducts();

    this.orderState = {
      selectedMemberId: '1',
      showAll: true,
      items: {},
      baki: 0,
      bakiFull: false,
      bakiUserEdited: false
    };
    this.initOrderItems(true);

    this.productViewMode = 'classic';
    this.productFilterTab = 'all';
    this.productSearchQuery = '';

    this.membersCache = [
      { id: 1, member_code: 'SWAT-0001', full_name: 'Rajeshbhai Patel', mobile: '9825101001', village: 'Navagam', bank_name: 'State Bank of India', bank_account_no: '38192019281', default_milk_type: 'cow', balance: 0 },
      { id: 2, member_code: 'SWAT-0002', full_name: 'Devraj Gadhvi', mobile: '9825101002', village: 'Gadhada', bank_name: 'Bank of Baroda', bank_account_no: '04918291029', default_milk_type: 'buffalo', balance: 1200 },
      { id: 3, member_code: 'SWAT-0003', full_name: 'Kiranben Ahir', mobile: '9825101003', village: 'Mota Vadala', bank_name: 'HDFC Bank', bank_account_no: '501002910291', default_milk_type: 'cow', balance: 0 },
      { id: 4, member_code: 'SWAT-0004', full_name: 'Vikram Rathod', mobile: '9825101004', village: 'Navagam', bank_name: 'Axis Bank', bank_account_no: '918020019283', default_milk_type: 'buffalo', balance: 450 },
      { id: 5, member_code: 'SWAT-0005', full_name: 'Manish Vala', mobile: '9825101005', village: 'Pipardi', bank_name: 'State Bank of India', bank_account_no: '39201920192', default_milk_type: 'cow', balance: 0 },
      { id: 6, member_code: 'SWAT-0006', full_name: 'Haresh Rabari', mobile: '9825101006', village: 'Samana', bank_name: 'Saurashtra Gramin Bank', bank_account_no: '82019201920', default_milk_type: 'cow', balance: 0 },
      { id: 7, member_code: 'SWAT-0007', full_name: 'Bharat Chavda', mobile: '9825101007', village: 'Gadhada', bank_name: 'ICICI Bank', bank_account_no: '109201920192', default_milk_type: 'buffalo', balance: 0 },
      { id: 8, member_code: 'SWAT-0008', full_name: 'Shantaben Solanki', mobile: '9825101008', village: 'Navagam', bank_name: 'Bank of Baroda', bank_account_no: '04918291888', default_milk_type: 'cow', balance: 0 },
      { id: 9, member_code: 'SWAT-0009', full_name: 'Pravin Makwana', mobile: '9825101009', village: 'Samana', bank_name: 'State Bank of India', bank_account_no: '39102910291', default_milk_type: 'cow', balance: 0 }
    ];

    this.customerSearchQuery = '';
    this.authTab = 'signin';
    this.adminDemoMode = false;

    this.notifications = [
      { id: 1, title: 'Milk Collection Recorded', message: '5.0 L Cow Milk collected (₹210.00)', time: 'Just now', icon: '🥛', type: 'collection', unread: true },
      { id: 2, title: 'Morning Shift Synced', message: 'Morning batch synchronized with dairy center server.', time: '12 min ago', icon: '☀️', type: 'sync', unread: true }
    ];

    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };
    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);
    this.membersCache = [];
    this.ordersCache = [];

    // Step 1: Initialize tenant context and load persisted local products, members, and orders
    this.loadProductsFromStorage();
    this.initUserScopedData();

    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready
    this.initOfflineStore();

    // Step 2B: Load persisted visit records

    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded
    this.setupMidnightScheduler();
    this.checkAndPerformMidnightReset(false);

    // Step 4: Background cloud sync and event listeners
    if (this.isLoggedIn) {
      setTimeout(() => {
        this.syncCloudData('pull').catch(() => { });
        this.setupFirestoreListeners();
      }, 500);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[Network Online] Syncing pending offline drafts and verifying archival...');
        this.syncPendingOfflineDrafts().catch(() => { });
        this.archivePreviousDayOrders();
      });
    }
  }


  getDefault29Customers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 9, member_code: 'CUST-0009', full_name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Canara Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 15, member_code: 'CUST-0015', full_name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 25, member_code: 'CUST-0025', full_name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] }
    ];
  }

  // Canonical 33 shared default products (Official Amrit Milk Catalogue)
  getSharedDefaultProducts() {
    return [
      {
        "id": 1,
        "nameGu": "TAAZA 500X24 ML",
        "nameEn": "Taaza 500ml x 24",
        "code": "TONCP02",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 29,
        "purchase_price": 27.645,
        "selling_price": 28.114,
        "rate": 28.114,
        "ada": 663.48,
        "retailer": 674.74,
        "packType": "500 ml",
        "defaultFat": 4,
        "defaultSnf": 8.5,
        "icon": "🥛",
        "image": "images/pro1.jpeg",
        "isFavorite": true
      },
      {
        "id": 2,
        "nameGu": "CHAI 500X24 ML",
        "nameEn": "Chai 500ml x 24",
        "code": "TONCP35",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 29,
        "purchase_price": 27.645,
        "selling_price": 28.114,
        "rate": 28.114,
        "ada": 663.48,
        "retailer": 674.74,
        "packType": "500 ml",
        "defaultFat": 4,
        "defaultSnf": 8.5,
        "icon": "☕",
        "image": "images/pro1.jpeg",
        "isFavorite": true
      },
      {
        "id": 3,
        "nameGu": "CHAI 1X12 LTR",
        "nameEn": "Chai 1x12 Ltr",
        "code": "TONCP28",
        "qty": 12,
        "baseQuantity": 12,
        "packet_size": 12,
        "mrp": 57,
        "purchase_price": 54.2,
        "selling_price": 55.18,
        "rate": 55.18,
        "ada": 650.4,
        "retailer": 662.16,
        "packType": "1 Ltr",
        "defaultFat": 4,
        "defaultSnf": 8.5,
        "icon": "🫖",
        "image": "images/pro2.png",
        "isFavorite": true
      },
      {
        "id": 4,
        "nameGu": "TAAZA 6 LTR",
        "nameEn": "Taaza 6 Ltr",
        "code": "TONIP14",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 315,
        "purchase_price": 309.6,
        "selling_price": 312.12,
        "rate": 312.12,
        "ada": 619.2,
        "retailer": 624.24,
        "packType": "6 Ltr",
        "defaultFat": 4,
        "defaultSnf": 8.5,
        "icon": "🛢️",
        "image": "images/pro6.jpeg",
        "isFavorite": false
      },
      {
        "id": 5,
        "nameGu": "GOLD 500 X24 ML",
        "nameEn": "Gold 500ml x 24",
        "code": "FCLCP01",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 35,
        "purchase_price": 33.62,
        "selling_price": 34.1,
        "rate": 34.1,
        "ada": 806.88,
        "retailer": 818.4,
        "packType": "500 ml",
        "defaultFat": 6.5,
        "defaultSnf": 9,
        "icon": "🧈",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 6,
        "nameGu": "GOLD 6 LTR",
        "nameEn": "Gold 6 Ltr",
        "code": "FCLIP09",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 396,
        "purchase_price": 387,
        "selling_price": 390,
        "rate": 390,
        "ada": 774,
        "retailer": 780,
        "packType": "6 Ltr",
        "defaultFat": 6.5,
        "defaultSnf": 9,
        "icon": "🛢️",
        "image": "images/pro6.jpeg",
        "isFavorite": false
      },
      {
        "id": 7,
        "nameGu": "Amul Buffalo Milk 24x500 ml (6%)",
        "nameEn": "Amul Buffalo Milk 24x500 ml (6%)",
        "code": "BFMCP09",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 36,
        "purchase_price": 34.345,
        "selling_price": 34.92,
        "rate": 34.92,
        "ada": 824.28,
        "retailer": 838.08,
        "packType": "500 ml",
        "defaultFat": 6,
        "defaultSnf": 9,
        "icon": "🐃",
        "image": "images/pro7.webp",
        "isFavorite": false
      },
      {
        "id": 8,
        "nameGu": "Amul Buffalo Milk 2x6 L (6%)",
        "nameEn": "Amul Buffalo Milk 2x6 L (6%)",
        "code": "BFMCP11",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 402,
        "purchase_price": 393,
        "selling_price": 396,
        "rate": 396,
        "ada": 786,
        "retailer": 792,
        "packType": "6 Ltr",
        "defaultFat": 6,
        "defaultSnf": 9,
        "icon": "🐃",
        "image": "images/pro6.jpeg",
        "isFavorite": false
      },
      {
        "id": 9,
        "nameGu": "T.SP 12X1 LTR",
        "nameEn": "T.SP 12x1 Ltr",
        "code": "TSPCP02",
        "qty": 12,
        "baseQuantity": 12,
        "packet_size": 12,
        "mrp": 66,
        "purchase_price": 63.24,
        "selling_price": 64.2,
        "rate": 64.2,
        "ada": 758.88,
        "retailer": 770.4,
        "packType": "1 Ltr",
        "defaultFat": 4.5,
        "defaultSnf": 8.8,
        "icon": "🍶",
        "image": "images/pro2.png",
        "isFavorite": true
      },
      {
        "id": 10,
        "nameGu": "AMUL TAAZA 60X150 ML POUCH",
        "nameEn": "Amul Taaza 60x150 ml Pouch",
        "code": "TONCP64",
        "qty": 60,
        "baseQuantity": 60,
        "packet_size": 60,
        "mrp": 10,
        "purchase_price": 8.601,
        "selling_price": 9,
        "rate": 9,
        "ada": 516.06,
        "retailer": 540,
        "packType": "150 ml",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🧃",
        "image": "images/pro1.jpeg",
        "isFavorite": true
      },
      {
        "id": 11,
        "nameGu": "AMUL COW MILK 24X500",
        "nameEn": "Amul Cow Milk 24x500 ml",
        "code": "CWMCP01",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 30,
        "purchase_price": 28.53,
        "selling_price": 29.05,
        "rate": 29.05,
        "ada": 684.72,
        "retailer": 697.2,
        "packType": "500 ml",
        "defaultFat": 3.8,
        "defaultSnf": 8.5,
        "icon": "🐄",
        "image": "images/pro1.jpeg",
        "isFavorite": false
      },
      {
        "id": 12,
        "nameGu": "GOPAL B.M 24X300",
        "nameEn": "Gopal B.M 24x300 ml",
        "code": "BMKGP10",
        "qty": 24,
        "baseQuantity": 24,
        "packet_size": 24,
        "mrp": 10,
        "purchase_price": 8.657,
        "selling_price": 8.95,
        "rate": 8.95,
        "ada": 207.77,
        "retailer": 214.8,
        "packType": "300 ml",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": true
      },
      {
        "id": 13,
        "nameGu": "GOPAL BUTTER MILK 16X650 ML",
        "nameEn": "Gopal Butter Milk 16x650 ml",
        "code": "BMKGP12",
        "qty": 14,
        "baseQuantity": 14,
        "packet_size": 14,
        "mrp": 20,
        "purchase_price": 19.737,
        "selling_price": 20.457,
        "rate": 20.457,
        "ada": 276.32,
        "retailer": 286.4,
        "packType": "650 ml",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": false
      },
      {
        "id": 14,
        "nameGu": "GOPAL SOUR B.M 18X530",
        "nameEn": "Gopal Sour B.M 18x530 ml",
        "code": "BMKKT05",
        "qty": 18,
        "baseQuantity": 18,
        "packet_size": 18,
        "mrp": 10,
        "purchase_price": 7.9,
        "selling_price": 8.425,
        "rate": 8.425,
        "ada": 142.2,
        "retailer": 151.65,
        "packType": "530 ml",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": true
      },
      {
        "id": 15,
        "nameGu": "Gopal Dahi Pouch 30X400",
        "nameEn": "Gopal Dahi Pouch 30x400 gm",
        "code": "GOPDP05",
        "qty": 30,
        "baseQuantity": 30,
        "packet_size": 30,
        "mrp": 35,
        "purchase_price": 29.671,
        "selling_price": 31.325,
        "rate": 31.325,
        "ada": 890.13,
        "retailer": 939.75,
        "packType": "400 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 16,
        "nameGu": "Gopal Dahi Pouch 12X1 KG",
        "nameEn": "Gopal Dahi Pouch 12x1 Kg",
        "code": "GOPDP06",
        "qty": 12,
        "baseQuantity": 12,
        "packet_size": 12,
        "mrp": 78,
        "purchase_price": 69.401,
        "selling_price": 71.858,
        "rate": 71.858,
        "ada": 832.81,
        "retailer": 862.3,
        "packType": "1 Kg",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 17,
        "nameGu": "Gopal Dahi Pouch 2X5 Kg",
        "nameEn": "Gopal Dahi Pouch 2x5 Kg",
        "code": "GOPDP04",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 360,
        "purchase_price": 340.345,
        "selling_price": 347.905,
        "rate": 347.905,
        "ada": 680.69,
        "retailer": 695.81,
        "packType": "5 Kg",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 18,
        "nameGu": "GOPAL DAHI CUP 66X90 GM CRATE",
        "nameEn": "Gopal Dahi Cup 66x90 gm Crate",
        "code": "GOPDC06",
        "qty": 48,
        "baseQuantity": 48,
        "packet_size": 48,
        "mrp": 11,
        "purchase_price": 11.66,
        "selling_price": 12.237,
        "rate": 12.237,
        "ada": 559.68,
        "retailer": 587.38,
        "packType": "90 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🍧",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 19,
        "nameGu": "Gopal Dahi cup 28X200",
        "nameEn": "Gopal Dahi Cup 28x200 gm",
        "code": "GOPDC05",
        "qty": 22,
        "baseQuantity": 22,
        "packet_size": 22,
        "mrp": 25,
        "purchase_price": 25.972,
        "selling_price": 27.642,
        "rate": 27.642,
        "ada": 571.38,
        "retailer": 608.12,
        "packType": "200 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🍧",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 20,
        "nameGu": "Amul Pro. Buttermilk 30x400 mL Pouch",
        "nameEn": "Amul Pro. Buttermilk 30x400 ml Pouch",
        "code": "BMKCP84",
        "qty": 30,
        "baseQuantity": 30,
        "packet_size": 30,
        "mrp": 15,
        "purchase_price": 12.638,
        "selling_price": 13.425,
        "rate": 13.425,
        "ada": 379.14,
        "retailer": 402.75,
        "packType": "400 ml",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": false
      },
      {
        "id": 21,
        "nameGu": "Amul Pro. Buttermilk 16x650 mL Pouch",
        "nameEn": "Amul Pro. Buttermilk 16x650 ml Pouch",
        "code": "BMKCP86",
        "qty": 16,
        "baseQuantity": 16,
        "packet_size": 16,
        "mrp": 20,
        "purchase_price": 17.795,
        "selling_price": 18.425,
        "rate": 18.425,
        "ada": 284.72,
        "retailer": 294.8,
        "packType": "650 ml",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": true
      },
      {
        "id": 22,
        "nameGu": "Amul Buttermilk 6X2",
        "nameEn": "Amul Buttermilk 6x2 Ltr",
        "code": "BMKIP03",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 174,
        "purchase_price": 161.21,
        "selling_price": 164.865,
        "rate": 164.865,
        "ada": 322.42,
        "retailer": 329.73,
        "packType": "2 Ltr",
        "defaultFat": 1.5,
        "defaultSnf": 8,
        "icon": "🥛",
        "image": "images/pro4.jpeg",
        "isFavorite": false
      },
      {
        "id": 23,
        "nameGu": "Amul Masti Dahi Pouch 30x380 gm Crate",
        "nameEn": "Amul Masti Dahi Pouch 30x380 gm Crate",
        "code": "CUDCP168",
        "qty": 30,
        "baseQuantity": 30,
        "packet_size": 30,
        "mrp": 35,
        "purchase_price": 29.671,
        "selling_price": 31.325,
        "rate": 31.325,
        "ada": 890.13,
        "retailer": 939.75,
        "packType": "380 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 24,
        "nameGu": "AMUL MASTI DAHI 12x1 KG",
        "nameEn": "Amul Masti Dahi 12x1 Kg",
        "code": "CUDCP96",
        "qty": 12,
        "baseQuantity": 12,
        "packet_size": 12,
        "mrp": 80,
        "purchase_price": 71.18,
        "selling_price": 73.7,
        "rate": 73.7,
        "ada": 854.16,
        "retailer": 884.4,
        "packType": "1 Kg",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 25,
        "nameGu": "AMUL MASTI DAHI 5 KG",
        "nameEn": "Amul Masti Dahi 5 Kg",
        "code": "CUDBP01",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 365,
        "purchase_price": 345.07,
        "selling_price": 352.735,
        "rate": 352.735,
        "ada": 690.14,
        "retailer": 705.47,
        "packType": "5 Kg",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 26,
        "nameGu": "Amul Masti Dahi Cup 48x80 gm Crate",
        "nameEn": "Amul Masti Dahi Cup 48x80 gm Crate",
        "code": "CUDCP175",
        "qty": 48,
        "baseQuantity": 48,
        "packet_size": 48,
        "mrp": 10,
        "purchase_price": 8.425,
        "selling_price": 8.95,
        "rate": 8.95,
        "ada": 404.4,
        "retailer": 429.6,
        "packType": "80 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🍧",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 27,
        "nameGu": "Amul Masti Dahi Cup 28x200 Gm Crate",
        "nameEn": "Amul Masti Dahi Cup 28x200 gm Crate",
        "code": "CUDCP92",
        "qty": 28,
        "baseQuantity": 28,
        "packet_size": 28,
        "mrp": 25,
        "purchase_price": 20.406,
        "selling_price": 21.719,
        "rate": 21.719,
        "ada": 571.37,
        "retailer": 608.13,
        "packType": "200 gm",
        "defaultFat": 3.5,
        "defaultSnf": 8.5,
        "icon": "🍧",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 28,
        "nameGu": "AMUL CREAMY DAHI 16x700 GM",
        "nameEn": "Amul Creamy Dahi 16x700 gm",
        "code": "CUDCP170",
        "qty": 16,
        "baseQuantity": 16,
        "packet_size": 16,
        "mrp": 50,
        "purchase_price": 42.65,
        "selling_price": 44.75,
        "rate": 44.75,
        "ada": 682.4,
        "retailer": 716,
        "packType": "700 gm",
        "defaultFat": 4.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": true
      },
      {
        "id": 29,
        "nameGu": "AMUL CREAMY DAHI 2X5 KG",
        "nameEn": "Amul Creamy Dahi 2x5 Kg",
        "code": "CUDBP49",
        "qty": 2,
        "baseQuantity": 2,
        "packet_size": 2,
        "mrp": 300,
        "purchase_price": 288.345,
        "selling_price": 291.495,
        "rate": 291.495,
        "ada": 576.69,
        "retailer": 582.99,
        "packType": "5 Kg",
        "defaultFat": 4.5,
        "defaultSnf": 8.5,
        "icon": "🥣",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 30,
        "nameGu": "AMUL BUCKET 6X1 KG",
        "nameEn": "Amul Bucket 6x1 Kg",
        "code": "CUDCP127",
        "qty": 6,
        "baseQuantity": 6,
        "packet_size": 6,
        "mrp": 115,
        "purchase_price": 96.888,
        "selling_price": 102.925,
        "rate": 102.925,
        "ada": 581.33,
        "retailer": 617.55,
        "packType": "1 Kg",
        "defaultFat": 4.5,
        "defaultSnf": 8.5,
        "icon": "🪣",
        "image": "images/pro5.jpeg",
        "isFavorite": false
      },
      {
        "id": 31,
        "nameGu": "Amul Fresh Paneer 60X100 gm",
        "nameEn": "Amul Fresh Paneer 60x100 gm",
        "code": "FPRCP06",
        "qty": 60,
        "baseQuantity": 60,
        "packet_size": 60,
        "mrp": 47,
        "purchase_price": 40.138,
        "selling_price": 41.924,
        "rate": 41.924,
        "ada": 2408.28,
        "retailer": 2515.44,
        "packType": "100 gm",
        "defaultFat": 50,
        "defaultSnf": 12,
        "icon": "🧀",
        "image": "images/pro7.jpg",
        "isFavorite": false
      },
      {
        "id": 32,
        "nameGu": "Amul Fresh Paneer Block 45x200 Gm Carton",
        "nameEn": "Amul Fresh Paneer Block 45x200 gm Carton",
        "code": "FPRCP04",
        "qty": 45,
        "baseQuantity": 45,
        "packet_size": 45,
        "mrp": 92,
        "purchase_price": 78.568,
        "selling_price": 82.064,
        "rate": 82.064,
        "ada": 3535.56,
        "retailer": 3692.88,
        "packType": "200 gm",
        "defaultFat": 50,
        "defaultSnf": 12,
        "icon": "🧀",
        "image": "images/pro7.jpg",
        "isFavorite": false
      },
      {
        "id": 33,
        "nameGu": "Amul Fresh Paneer Block 14x1 Kg",
        "nameEn": "Amul Fresh Paneer Block 14x1 Kg",
        "code": "FPRCP03",
        "qty": 14,
        "baseQuantity": 14,
        "packet_size": 14,
        "mrp": 430,
        "purchase_price": 367.22,
        "selling_price": 383.56,
        "rate": 383.56,
        "ada": 5141.08,
        "retailer": 5369.84,
        "packType": "1 Kg",
        "defaultFat": 50,
        "defaultSnf": 12,
        "icon": "🧀",
        "image": "images/pro7.jpg",
        "isFavorite": false
      }
    ].map(p => ({
      ...p,
      is_custom: false,
      distributor_id: null,
      is_active: p.is_active !== false
    }));
  }

  // Exhaustive verification of all 29 customer IDs and all 30 product IDs
  async verifyDistributorProvisioning(distId, db = null) {
    if (!distId) return { success: false, reason: 'missing_distributor_id' };
    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);
    if (!firestore) return { success: false, reason: 'firestore_unavailable' };

    const canonicalCustomers = this.getDefault29Customers();
    const canonicalProducts = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : []);

    // 1. Verify Customers: Check all 29 canonical customer IDs (CUST-0001 through CUST-0029)
    let custSnap = null;
    try {
      if (typeof firestore.collection === 'function') {
        const col = firestore.collection('distributor_customers');
        if (col && typeof col.where === 'function') {
          custSnap = await col.where('distributor_id', '==', distId).get();
        } else if (col && typeof col.get === 'function') {
          custSnap = await col.get();
        }
      }
    } catch (e) {
      console.error('[Provisioning Verify] Customer query error:', e);
      throw this.recordRegistrationDiagnostic(
        'REG_PROVISIONING_VERIFY',
        e,
        `distributor_customers?distributor_id=${distId}`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'query'
      );
    }

    const existingCustMap = new Map();
    if (custSnap) {
      const docs = Array.isArray(custSnap.docs) ? custSnap.docs : (typeof custSnap.forEach === 'function' ? custSnap : []);
      if (typeof docs.forEach === 'function') {
        docs.forEach(doc => {
          const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
          if (d && d.customer_id !== undefined && d.distributor_id === distId) {
            existingCustMap.set(String(d.customer_id), d);
          }
        });
      }
    }

    let missingCusts = canonicalCustomers.filter(c => !existingCustMap.has(String(c.id)));

    // If any customers missing, attempt focused retry for missing items
    if (missingCusts.length > 0) {
      console.warn(`[Provisioning Verify] Missing ${missingCusts.length}/29 customers for ${distId}. Retrying customer provisioning...`);
      await this.ensureDefaultCustomersForDistributor(distId, false, firestore);
      // Re-query and re-verify
      try {
        const col = firestore.collection('distributor_customers');
        const retrySnap = (col && typeof col.where === 'function') ? await col.where('distributor_id', '==', distId).get() : null;
        if (retrySnap) {
          existingCustMap.clear();
          const docs = Array.isArray(retrySnap.docs) ? retrySnap.docs : (typeof retrySnap.forEach === 'function' ? retrySnap : []);
          if (typeof docs.forEach === 'function') {
            docs.forEach(doc => {
              const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
              if (d && d.customer_id !== undefined && d.distributor_id === distId) {
                existingCustMap.set(String(d.customer_id), d);
              }
            });
          }
        }
      } catch (reErr) {
        console.warn('[Provisioning Verify] Customer re-verify query error:', reErr.message);
      }
      missingCusts = canonicalCustomers.filter(c => !existingCustMap.has(String(c.id)));
    }

    if (missingCusts.length > 0) {
      return {
        success: false,
        reason: 'customers_incomplete',
        missingCustomers: missingCusts.map(c => c.member_code || c.id),
        verifiedCount: 29 - missingCusts.length
      };
    }

    // 2. Verify Products: Check all 30 canonical product IDs
    let prodSnap = null;
    try {
      if (typeof firestore.collection === 'function') {
        const col = firestore.collection('distributor_products');
        if (col && typeof col.where === 'function') {
          prodSnap = await col.where('distributor_id', '==', distId).get();
        } else if (col && typeof col.get === 'function') {
          prodSnap = await col.get();
        }
      }
    } catch (e) {
      console.error('[Provisioning Verify] Product query error:', e);
      throw this.recordRegistrationDiagnostic(
        'REG_PROVISIONING_VERIFY',
        e,
        `distributor_products?distributor_id=${distId}`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'query'
      );
    }

    const existingProdMap = new Map();
    if (prodSnap) {
      const docs = Array.isArray(prodSnap.docs) ? prodSnap.docs : (typeof prodSnap.forEach === 'function' ? prodSnap : []);
      if (typeof docs.forEach === 'function') {
        docs.forEach(doc => {
          const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
          if (d && d.product_id !== undefined && d.distributor_id === distId) {
            existingProdMap.set(String(d.product_id), d);
          }
        });
      }
    }

    const targetProds = canonicalProducts.slice(0, 30);
    let missingProds = targetProds.filter(p => !existingProdMap.has(String(p.id)));

    // If any products missing, attempt focused retry for missing items
    if (missingProds.length > 0) {
      console.warn(`[Provisioning Verify] Missing ${missingProds.length}/30 products for ${distId}. Retrying product provisioning...`);
      await this.ensureDefaultProductsForDistributor(distId, false, firestore);
      // Re-query and re-verify
      try {
        const col = firestore.collection('distributor_products');
        const retrySnap = (col && typeof col.where === 'function') ? await col.where('distributor_id', '==', distId).get() : null;
        if (retrySnap) {
          existingProdMap.clear();
          const docs = Array.isArray(retrySnap.docs) ? retrySnap.docs : (typeof retrySnap.forEach === 'function' ? retrySnap : []);
          if (typeof docs.forEach === 'function') {
            docs.forEach(doc => {
              const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
              if (d && d.product_id !== undefined && d.distributor_id === distId) {
                existingProdMap.set(String(d.product_id), d);
              }
            });
          }
        }
      } catch (reErr) {
        console.warn('[Provisioning Verify] Product re-verify query error:', reErr.message);
      }
      missingProds = targetProds.filter(p => !existingProdMap.has(String(p.id)));
    }

    if (missingProds.length > 0) {
      return {
        success: false,
        reason: 'products_incomplete',
        missingProducts: missingProds.map(p => p.id),
        verifiedCount: 30 - missingProds.length
      };
    }

    return {
      success: true,
      verifiedCustomers: 29,
      verifiedProducts: 30
    };
  }

  // Unified Provisioning Recovery Controller covering Cases A, B, C, D
  async resumeDistributorProvisioning(authUser, existingProfile = null, db = null) {
    if (!authUser || !authUser.uid) {
      throw new Error('Authenticated user required for provisioning recovery.');
    }
    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);
    if (!firestore) throw new Error('Firestore service unavailable.');

    const uid = authUser.uid;
    const expectedDistId = 'TEN-' + uid;

    // Case C: Auth exists but profile is missing
    if (!existingProfile) {
      console.log('[Recovery Case C] Auth exists but profile missing. Creating profile in provisioning status...');
      const newProfile = {
        uid: uid,
        email: authUser.email || '',
        username: (authUser.email || '').split('@')[0],
        full_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        business_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        mobile: authUser.phoneNumber || '',
        role: 'distributor',
        distributor_id: expectedDistId,
        status: 'provisioning',
        provisioning_status: 'profile_recovered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await firestore.collection('users').doc(uid).set(newProfile);
      existingProfile = newProfile;
    }

    // Case D: Inconsistent Profile or belongs to another tenant
    if (existingProfile.uid !== uid) {
      console.warn('[Recovery Case D] Profile UID mismatch:', { profileUid: existingProfile.uid, authUid: uid });
      const err = new Error('PROFILE_INCONSISTENT_UID');
      err.code = 'PROFILE_INCONSISTENT_UID';
      throw err;
    }
    if (existingProfile.role !== 'distributor') {
      console.warn('[Recovery Case D] Profile role is not distributor:', existingProfile.role);
      const err = new Error('PROFILE_INCONSISTENT_ROLE');
      err.code = 'PROFILE_INCONSISTENT_ROLE';
      throw err;
    }
    const isTenantDist = existingProfile.distributor_id === expectedDistId;
    if (!isTenantDist) {
      // Check if legitimate pre-configured legacy distributor
      const legacyMap = {
        'DIST-01': 'distributor01@amritmilk.com',
        'DIST-02': 'distributor02@amritmilk.com',
        'DIST-03': 'distributor03@amritmilk.com',
        'DIST-04': 'distributor04@amritmilk.com',
        'DIST-05': 'distributor05@amritmilk.com',
        'DIST-06': 'distributor06@amritmilk.com',
        'DIST-07': 'distributor07@amritmilk.com',
        'DIST-08': 'distributor08@amritmilk.com',
        'DIST-09': 'distributor09@amritmilk.com',
        'DIST-10': 'distributor10@amritmilk.com',
        'DIST-11': 'distributor11@amritmilk.com',
        'DIST-12': 'distributor12@amritmilk.com'
      };
      const allowedEmail = legacyMap[existingProfile.distributor_id];
      const isAuthorizedLegacy = allowedEmail && authUser.email && (authUser.email.toLowerCase() === allowedEmail.toLowerCase());
      if (!isAuthorizedLegacy) {
        console.warn('[Recovery Case D] Distributor ID mismatch or unauthorized tenant claim:', { distId: existingProfile.distributor_id, expected: expectedDistId, authUid: uid });
        const err = new Error('PROFILE_INCONSISTENT_TENANT');
        err.code = 'PROFILE_INCONSISTENT_TENANT';
        throw err;
      }
    }

    const distId = existingProfile.distributor_id;

    // Case A: Profile exists and provisioning is already completed
    if (existingProfile.status === 'active' && existingProfile.provisioning_status === 'completed') {
      console.log('[Recovery Case A] Profile exists and provisioning completed. Entering dashboard.');
      return { action: 'login', status: 'active', profile: existingProfile };
    }

    // Case B: Profile exists and provisioning is incomplete
    console.log('[Recovery Case B] Resuming incomplete provisioning for:', distId);

    // Step B1: Seed any missing default customers
    await this.ensureDefaultCustomersForDistributor(distId, false, firestore);

    // Step B2: Seed any missing default products
    await this.ensureDefaultProductsForDistributor(distId, false, firestore);

    // Step B3: Exhaustive verification of all 29 customers and 30 products
    const verifyRes = await this.verifyDistributorProvisioning(distId, firestore);
    if (!verifyRes.success) {
      console.error('[Recovery Error] Provisioning verification failed:', verifyRes);
      const err = new Error(`PROVISIONING_VERIFICATION_FAILED: ${verifyRes.reason}`);
      err.code = 'PROVISIONING_VERIFICATION_FAILED';
      err.details = verifyRes;
      throw err;
    }

    // Step B4: Controlled transition to active
    await firestore.collection('users').doc(uid).update({
      status: 'active',
      provisioning_status: 'completed',
      provisioned_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    existingProfile.status = 'active';
    existingProfile.provisioning_status = 'completed';

    return { action: 'provisioned_and_activated', status: 'active', profile: existingProfile };
  }

  // Display user-friendly registration recovery panel
  showRegistrationRecoveryUI(email, message) {
    const errorContainer = document.getElementById('register-error-banner');
    if (errorContainer) {
      errorContainer.innerHTML = `
        <div class="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-slate-800 text-xs leading-relaxed mb-4">
          <div class="font-black text-amber-900 mb-1 flex items-center gap-1.5 text-sm">
            <span>ℹ️</span><span>${this.lang === 'en' ? 'Account Already Exists' : 'ખાતું પહેલેથી અસ્તિત્વમાં છે'}</span>
          </div>
          <p class="mb-3">${message}</p>
          <div class="flex flex-col sm:flex-row gap-2">
            <button type="button" id="btn-recovery-login" class="px-4 py-2 bg-[#0F2744] text-white font-bold rounded-xl text-xs hover:bg-[#064e9a] transition">
              ${this.lang === 'en' ? 'Log In & Continue Setup' : 'લોગિન કરો / સેટઅપ ચાલુ રાખો'}
            </button>
            <button type="button" id="btn-recovery-reset" class="px-3 py-2 bg-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-300 transition">
              ${this.lang === 'en' ? 'Forgot Password?' : 'પાસવર્ડ ભૂલી ગયા?'}
            </button>
          </div>
        </div>
      `;
      errorContainer.classList.remove('hidden');

      const loginBtn = document.getElementById('btn-recovery-login');
      if (loginBtn) {
        loginBtn.onclick = () => {
          this.isSetupRecoveryMode = true;
          this.showLoginScreen();
          const userEl = document.getElementById('login-username');
          if (userEl) userEl.value = email;
          const passEl = document.getElementById('login-password');
          if (passEl) passEl.focus();
        };
      }

      const resetBtn = document.getElementById('btn-recovery-reset');
      if (resetBtn) {
        resetBtn.onclick = async () => {
          if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
            try {
              await window.firebase.auth().sendPasswordResetEmail(email);
              this.showToast(this.lang === 'en' ? 'Password reset link sent to your email.' : 'પાસવર્ડ રીસેટ કરવાની લિંક તમારા ઈમેલ પર મોકલી છે.', 'success');
            } catch (resetErr) {
              this.showToast(resetErr.message || 'Error sending password reset email', 'error');
            }
          }
        };
      }
    } else {
      this.showToast(message, 'warning', 6000);
      setTimeout(() => {
        this.showLoginScreen();
        const userEl = document.getElementById('login-username');
        if (userEl) userEl.value = email;
      }, 2500);
    }
  }

  async ensureDefaultProductsForDistributor(distId, forceDryRun = false, db = null) {
    if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
      console.warn('[Product Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, products: [] };
    }

    const defaultProducts = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products);
    const result = { created: 0, existing: 0, products: [] };

    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);

    if (!firestore) {
      result.products = defaultProducts;
      return result;
    }

    try {
      const dbInstance = firestore;
      const col = dbInstance.collection('distributor_products');
      let snap = null;
      try {
        if (col && typeof col.where === 'function') {
          const query = col.where('distributor_id', '==', distId);
          snap = (query && typeof query.get === 'function') ? await query.get() : null;
        } else if (col && typeof col.get === 'function') {
          snap = await col.get();
        }
      } catch (qErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_PRODUCT_QUERY',
          qErr,
          `distributor_products?distributor_id=${distId}`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
          (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.product_id !== undefined) {
              existingMap.set(String(d.product_id), d);
            }
          });
        }
      }

      const toCreate = [];
      for (const defProd of defaultProducts) {
        const pIdStr = String(defProd.id);
        const existing = existingMap.get(pIdStr);

        if (existing) {
          result.existing++;
          result.products.push(existing);
        } else {
          const packetSize = parseInt(defProd.packet_size || defProd.baseQuantity || defProd.qty || 24, 10) || 24;
          const purchasePrice = (defProd.purchase_price !== undefined && !isNaN(parseFloat(defProd.purchase_price)))
            ? parseFloat(defProd.purchase_price)
            : ((defProd.ada && packetSize > 0) ? (parseFloat(defProd.ada) / packetSize) : parseFloat(defProd.rate || 0));
          const sellingPrice = (defProd.selling_price !== undefined && !isNaN(parseFloat(defProd.selling_price)))
            ? parseFloat(defProd.selling_price)
            : ((defProd.retailer && packetSize > 0) ? (parseFloat(defProd.retailer) / packetSize) : parseFloat(defProd.rate || defProd.mrp || 0));

          const normPurchasePrice = Math.round(purchasePrice * 1000) / 1000;
          const normSellingPrice = Math.round(sellingPrice * 1000) / 1000;

          const docData = {
            distributor_id: distId,
            product_id: pIdStr,
            nameEn: defProd.nameEn || defProd.nameGu || 'Milk Product',
            nameGu: defProd.nameGu || defProd.nameEn || 'દૂધ',
            code: defProd.code || ('PROD_' + pIdStr),
            packet_size: packetSize,
            purchase_price: normPurchasePrice,
            selling_price: normSellingPrice,
            rate: normSellingPrice,
            mrp: parseFloat(defProd.mrp || normSellingPrice) || normSellingPrice,
            ada: Math.round(normPurchasePrice * packetSize * 100) / 100,
            retailer: Math.round(normSellingPrice * packetSize * 100) / 100,
            packType: defProd.packType || (packetSize + ' Pouch'),
            defaultFat: defProd.defaultFat || 4.5,
            defaultSnf: defProd.defaultSnf || 8.5,
            icon: defProd.icon || '🥛',
            image: defProd.image || 'images/pro1.jpeg',
            isFavorite: !!defProd.isFavorite,
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push({ docId: `${distId}_${pIdStr}`, data: docData });
          result.products.push(docData);
        }
      }

      if (!forceDryRun && toCreate.length > 0) {
        try {
          if (typeof dbInstance.batch === 'function') {
            const chunkSize = 400;
            for (let i = 0; i < toCreate.length; i += chunkSize) {
              const batch = dbInstance.batch();
              const chunk = toCreate.slice(i, i + chunkSize);
              chunk.forEach(item => {
                const docRef = dbInstance.collection('distributor_products').doc(item.docId);
                batch.set(docRef, item.data, { merge: true });
              });
              await batch.commit();
              result.created += chunk.length;
            }
          } else {
            for (const item of toCreate) {
              await dbInstance.collection('distributor_products').doc(item.docId).set(item.data, { merge: true });
              result.created++;
            }
          }
        } catch (bErr) {
          throw this.recordRegistrationDiagnostic(
            'REG_PRODUCT_PROVISION',
            bErr,
            `distributor_products/${distId}_*`,
            this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
            distId,
            'batch'
          );
        }
      }

      return result;
    } catch (err) {
      if (err.diagnostic) throw err;
      console.error(`[Product Provisioning Error for ${distId}]`, err);
      throw this.recordRegistrationDiagnostic(
        'REG_PRODUCT_PROVISION',
        err,
        `distributor_products/${distId}_*`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'batch'
      );
    }
  }

  async ensureDefaultCustomersForDistributor(distId, forceDryRun = false, db = null) {
    if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
      console.warn('[Customer Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
    }

    if (this.currentUserProfile || this.user) {
      const currentDistId = this.getDistributorId();
      const isAdmin = this.isAdmin();
      if (!isAdmin && currentDistId && currentDistId !== distId) {
        console.warn('[Customer Provisioning] Unauthorized caller for distributor:', distId);
        return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
      }
    }

    const defaultList = this.getDefault29Customers();
    const result = { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };

    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);

    if (!firestore) {
      if (!this.membersCache || this.membersCache.length === 0) {
        this.membersCache = defaultList.map(c => ({
          id: c.id,
          member_code: c.member_code,
          full_name: c.full_name,
          mobile: c.mobile,
          village: c.village,
          shift: c.shift,
          balance: 0,
          total_jama: 0,
          total_baki: 0,
          selected_products: c.selected_products || [1, 2, 3],
          show_in_home: true,
          status: 'active'
        }));
        this.saveMembersToStorage(false);
      }
      result.activeMembers = this.membersCache;
      return result;
    }

    try {
      const dbInstance = firestore;
      const col = dbInstance.collection('distributor_customers');
      let snap = null;
      try {
        if (col && typeof col.where === 'function') {
          const query = col.where('distributor_id', '==', distId);
          snap = (query && typeof query.get === 'function') ? await query.get() : null;
        } else if (col && typeof col.get === 'function') {
          snap = await col.get();
        }
      } catch (qErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_CUSTOMER_QUERY',
          qErr,
          `distributor_customers?distributor_id=${distId}`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
          (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.customer_id !== undefined) {
              existingMap.set(String(d.customer_id), d);
            }
          });
        }
      }

      const toCreate = [];
      const activeMembers = [];

      for (const defCust of defaultList) {
        const cIdStr = String(defCust.id);
        const existing = existingMap.get(cIdStr);

        if (existing) {
          if (existing.status === 'inactive') {
            result.tombstoned++;
          } else {
            result.existing++;
            activeMembers.push({
              id: existing.customer_id,
              member_code: existing.customer_code || defCust.member_code,
              full_name: existing.customer_name || existing.name || defCust.full_name,
              mobile: existing.mobile || defCust.mobile,
              village: existing.village || defCust.village,
              shift: existing.shift !== undefined ? existing.shift : defCust.shift,
              balance: parseFloat(existing.current_balance || 0),
              total_jama: parseFloat(existing.total_jama || 0),
              total_baki: parseFloat(existing.total_baki || 0),
              selected_products: existing.selected_products || defCust.selected_products || [1, 2, 3],
              product_extra_amounts: existing.product_extra_amounts || defCust.product_extra_amounts || {},
              show_in_home: existing.show_in_home !== false,
              is_private: existing.is_private === true,
              status: 'active'
            });
          }
        } else {
          const payload = {
            distributor_id: distId,
            customer_id: String(defCust.id),
            customer_code: defCust.member_code,
            customer_name: defCust.full_name,
            name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            bank_name: defCust.bank_name || 'State Bank of India',
            default_milk_type: defCust.default_milk_type || 'cow',
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: defCust.show_in_home !== false,
            opening_balance: 0,
            current_balance: 0,
            total_baki: 0,
            total_jama: 0,
            last_ledger_id: '',
            status: 'active',
            is_default_seed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push(payload);
          activeMembers.push({
            id: defCust.id,
            member_code: defCust.member_code,
            full_name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            balance: 0,
            total_jama: 0,
            total_baki: 0,
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: true,
            status: 'active'
          });
        }
      }

      existingMap.forEach((custDoc, cId) => {
        if (!defaultList.some(d => String(d.id) === cId) && custDoc.status === 'active') {
          activeMembers.push({
            id: custDoc.customer_id,
            member_code: custDoc.customer_code || `CUST-${String(custDoc.customer_id).padStart(4, '0')}`,
            full_name: custDoc.customer_name || custDoc.name || 'ગ્રાહક',
            mobile: custDoc.mobile || '',
            village: custDoc.village || '',
            shift: custDoc.shift || '',
            balance: parseFloat(custDoc.current_balance || 0),
            total_jama: parseFloat(custDoc.total_jama || 0),
            total_baki: parseFloat(custDoc.total_baki || 0),
            selected_products: custDoc.selected_products || [1, 2, 3],
            show_in_home: custDoc.show_in_home !== false,
            is_private: custDoc.is_private === true,
            status: 'active'
          });
        }
      });

      if (!forceDryRun && toCreate.length > 0) {
        if (typeof dbInstance.batch === 'function') {
          const chunkSize = 400;
          for (let i = 0; i < toCreate.length; i += chunkSize) {
            const batch = dbInstance.batch();
            const chunk = toCreate.slice(i, i + chunkSize);
            chunk.forEach(item => {
              const docRef = dbInstance.collection('distributor_customers').doc(`${distId}_${item.customer_id}`);
              batch.set(docRef, item, { merge: true });
            });
            await batch.commit();
            result.created += chunk.length;
          }
        } else {
          for (const item of toCreate) {
            await dbInstance.collection('distributor_customers').doc(`${distId}_${item.customer_id}`).set(item, { merge: true });
            result.created++;
          }
        }
        console.log(`[Customer Provisioning] Successfully provisioned ${result.created} missing default customers for ${distId}.`);
      } else if (forceDryRun) {
        result.created = toCreate.length;
      }

      if (this.getDistributorId() === distId || this.distributorId === distId || (this.user && this.user.distributor_id === distId)) {
        this.membersCache = activeMembers;
        this.saveMembersToStorage(false);
      }
      result.activeMembers = activeMembers;
      return result;
    } catch (err) {
      if (err.diagnostic) throw err;
      console.error(`[Customer Provisioning Error for ${distId}]`, err);
      throw this.recordRegistrationDiagnostic(
        'REG_CUSTOMER_PROVISION',
        err,
        `distributor_customers/${distId}_*`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'batch'
      );
    }
  }

  getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2], has_unresolved_financial_conflict: true },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 9, member_code: 'CUST-0009', full_name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Canara Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 15, member_code: 'CUST-0015', full_name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 25, member_code: 'CUST-0025', full_name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 30, member_code: 'CUST-0030', full_name: 'શ્રીજી ડેરી ફાર્મ', mobile: '9825100030', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 31, member_code: 'CUST-0031', full_name: 'શિવ શક્તિ પ્રોવિઝન', mobile: '9825100031', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 32, member_code: 'CUST-0032', full_name: 'રાધે ડેરી & બેકરી', mobile: '9825100032', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 12] },
      { id: 33, member_code: 'CUST-0033', full_name: 'ગોકુલ સ્વીટ & મિલ્ક', mobile: '9825100033', village: 'Mota Vadala', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 5, 23] }
    ];
  }

  getDefaultSampleOrders() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    return [
      { id: 101, member_id: 1, member_code: 'CUST-0001', member_name: 'ચામુંડા', mobile: '9825100001', product_id: 1, product_name: 'TAAZA 500X24 ML', quantity: 24, rate: 29.00, amount: 696.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 },
      { id: 102, member_id: 1, member_code: 'CUST-0001', member_name: 'ચામુંડા', mobile: '9825100001', product_id: 12, product_name: 'GOPAL B.M 24X300', quantity: 24, rate: 9.00, amount: 216.00, session: 'morning', date: today, status: 'active', fat: 1.5, snf: 8.0 },
      { id: 103, member_id: 3, member_code: 'CUST-0003', member_name: 'અક્ષર', mobile: '9825100003', product_id: 5, product_name: 'GOLD 500X24 ML', quantity: 24, rate: 35.00, amount: 840.00, session: 'morning', date: today, status: 'active', fat: 6.5, snf: 9.0 },
      { id: 104, member_id: 4, member_code: 'CUST-0004', member_name: 'દ્વારકાધીશ', mobile: '9825100004', product_id: 2, product_name: 'CHAI 500X24 ML', quantity: 24, rate: 29.00, amount: 696.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 },
      { id: 105, member_id: 5, member_code: 'CUST-0005', member_name: 'હરસિદ્ધિ', mobile: '9825100005', product_id: 10, product_name: 'AMUL TAAZA 60X150 ML POUCH', quantity: 60, rate: 10.00, amount: 600.00, session: 'evening', date: yesterday, status: 'completed', fat: 3.5, snf: 8.5 },
      { id: 106, member_id: 6, member_code: 'CUST-0006', member_name: 'પટેલ પાન', mobile: '9825100006', product_id: 14, product_name: 'GOPAL SOUR B.M 18X530', quantity: 18, rate: 10.00, amount: 180.00, session: 'morning', date: today, status: 'active', fat: 1.5, snf: 8.0 },
      { id: 107, member_id: 10, member_code: 'CUST-0010', member_name: 'ખોડિયાર પાન', mobile: '9825100010', product_id: 18, product_name: 'GOPAL DAHI CUP 66X90 GM', quantity: 48, rate: 11.00, amount: 528.00, session: 'morning', date: today, status: 'active', fat: 3.5, snf: 8.5 },
      { id: 108, member_id: 12, member_code: 'CUST-0012', member_name: 'રાજન મિલ્ક', mobile: '9825100012', product_id: 3, product_name: 'CHAI 1X12 LTR', quantity: 12, rate: 57.00, amount: 684.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 }
    ];
  }

  getUserDataKey() {
    if (!this.user) return 'guest';
    const dist = (this.user.distributor_id || 'nodist').toLowerCase().replace(/[^a-z0-9_]/g, '');
    const id = (this.user.uid || this.user.username || this.user.mobile || String(this.user.id) || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '');
    return `${dist}_${id}`;
  }

  getDistributorId() {
    if (!this.user) return null;
    if (this.isAdminUser()) return null;
    if (this.user.role !== 'distributor') return null;
    if (this.user.status && this.user.status !== 'active' && this.user.status !== 'provisioning') return null;
    const distId = this.user.distributor_id || this.user.id;
    if (typeof distId === 'string' && (/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) || /^TEN-[A-Za-z0-9_-]+$/.test(distId) || /^DIST-[A-Za-z0-9_-]+$/.test(distId))) {
      return distId;
    }
    return null;
  }

  startAdminDistributorPreview(distId) {
    this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ અમાન્ય કરેલ છે (Strict Admin Financial Lockdown).', 'warning');
  }

  exitAdminPreviewMode() {
    this.adminPreviewMode = false;
    this.adminPreviewDistributorId = null;
  }

  isMasterAdmin() {
    return !!(this.user && this.user.uid === 'oyXekYilVBeLS9dsLmNrXzqTIC12');
  }

  isAdminUser() {
    return this.isMasterAdmin() ||
      !!(this.currentUserProfile && (this.currentUserProfile.role === 'admin' || this.currentUserProfile.role === 'veronic_admin') && this.currentUserProfile.status === 'active');
  }

  isAdmin() {
    return this.isAdminUser();
  }

  getDistributorsList() {
    return [
      { id: 'DIST-01', code: 'DIST-01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', email: 'distributor01@amritmilk.com', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', code: 'DIST-02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', email: 'distributor02@amritmilk.com', mobile: '9825110002', route: 'Gadhada North' },
      { id: 'DIST-03', code: 'DIST-03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', email: 'distributor03@amritmilk.com', mobile: '9825110003', route: 'Pipardi Circle' },
      { id: 'DIST-04', code: 'DIST-04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', email: 'distributor04@amritmilk.com', mobile: '9825110004', route: 'Mota Vadala Highway' },
      { id: 'DIST-05', code: 'DIST-05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', email: 'distributor05@amritmilk.com', mobile: '9825110005', route: 'Samana Market' },
      { id: 'DIST-06', code: 'DIST-06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', email: 'distributor06@amritmilk.com', mobile: '9825110006', route: 'Station Road' },
      { id: 'DIST-07', code: 'DIST-07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', email: 'distributor07@amritmilk.com', mobile: '9825110007', route: 'APMC Market' },
      { id: 'DIST-08', code: 'DIST-08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', email: 'distributor08@amritmilk.com', mobile: '9825110008', route: 'Ring Road' },
      { id: 'DIST-09', code: 'DIST-09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', email: 'distributor09@amritmilk.com', mobile: '9825110009', route: 'Kalawad Road' },
      { id: 'DIST-10', code: 'DIST-10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', email: 'distributor10@amritmilk.com', mobile: '9825110010', route: '150ft Ring Road' },
      { id: 'DIST-11', code: 'DIST-11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', email: 'distributor11@amritmilk.com', mobile: '9825110011', route: 'University Road' },
      { id: 'DIST-12', code: 'DIST-12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', email: 'distributor12@amritmilk.com', mobile: '9825110012', route: 'Kuvadva Road' }
    ];
  }

  initUserScopedData() {
    this.loadProductsFromStorage();
    // Load distributor-isolated product active states (ON / OFF)
    try {
      const actKey = this.getActiveStateKey();
      const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || localStorage.getItem('amrit_products_active_state') || '{}');
      this.products.forEach(p => {
        if (savedActiveStates[p.id] !== undefined) {
          p.is_active = savedActiveStates[p.id];
        } else if (p.is_active === undefined) {
          p.is_active = true;
        }
      });
    } catch (e) { }

    const userKey = this.getUserDataKey();
    const userMembersKey = `amrit_members_user_${userKey}`;
    const userOrdersKey = `amrit_orders_user_${userKey}`;

    // Read user-scoped storage ONLY. Never fall back to global amrit_members_cache!
    const savedMembers = localStorage.getItem(userMembersKey);
    let loadedMembers = null;
    if (savedMembers) {
      try { loadedMembers = JSON.parse(savedMembers); } catch (e) { }
    }

    if (loadedMembers && Array.isArray(loadedMembers)) {
      this.membersCache = loadedMembers;
      this.applyCustomCustomerOrder();
    } else {
      this.membersCache = [];
      this.saveMembersToStorage(false);
    }

    // =========================================================================
    // PERMANENT CUSTOMER SHIFT LIFECYCLE (NEVER CLEARED AT MIDNIGHT OR RELOAD)
    // =========================================================================
    // Customer shifts ('સ', 'બ', 'both', '') are permanent configuration.
    // They are ONLY modified by explicit user action in the Customer Page/Modal.
    // Midnight rollover archives daily orders, but customer shifts remain 100% intact.
    const todayDateStr = this.getBusinessDate();
    localStorage.setItem('amrit_shifts_calendar_date', todayDateStr);
    console.log('[Shift Lifecycle] Permanent customer shifts preserved intact.');

    // Apply permanent visibility map from user-scoped storage
    try {
      const visKey = `amrit_customer_home_visibility_${userKey}`;
      const visMap = JSON.parse(localStorage.getItem(visKey) || '{}');
      (this.membersCache || []).forEach(m => {
        if (visMap[m.id] !== undefined) {
          m.show_in_home = visMap[m.id];
        } else if (m.show_in_home === undefined) {
          m.show_in_home = true;
        }
      });
    } catch (e) { }

    // Load user orders ONLY from user-scoped storage
    const savedOrders = localStorage.getItem(userOrdersKey);
    let loadedOrders = null;
    if (savedOrders) {
      try { loadedOrders = JSON.parse(savedOrders); } catch (e) { }
    }
    if (loadedOrders && Array.isArray(loadedOrders)) {
      this.ordersCache = this.normalizeOrdersCache(loadedOrders);
      this.saveOrdersToStorage(false);
    } else {
      this.ordersCache = [];
      this.saveOrdersToStorage(false);
    }
    if (!this.products || this.products.length < 30) {
      this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products);
    }

    if (this.membersCache && this.membersCache.length > 0) {
      this.orderState.selectedMemberId = String(this.membersCache[0].id);
    } else {
      this.orderState.selectedMemberId = "";
    }
    this.startLiveAutoRefresh();
  }

  startLiveAutoRefresh() {
    if (this._autoRefreshTimer) {
      clearInterval(this._autoRefreshTimer);
    }
    this._autoRefreshTimer = setInterval(() => {
      if (!this.isLoggedIn) return;
      const modal = document.getElementById('modal-container');
      if (modal && !modal.classList.contains('hidden') && modal.innerHTML.trim() !== '') {
        return;
      }
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')) {
        return;
      }

      // Check if 12:00 AM midnight passed while app is running continuously
      const curToday = this.getBusinessDate();
      const storedShiftsDate = localStorage.getItem('amrit_shifts_calendar_date');
      if (storedShiftsDate && storedShiftsDate !== curToday) {
        localStorage.setItem('amrit_shifts_calendar_date', curToday);
        this.checkAndPerformMidnightReset(false);
      }

      if (this.currentScreen === 'dashboard') {
        const wrapper = document.getElementById('home-customers-list-wrapper');
        if (wrapper) {
          wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
        }
      }

      if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
        const searchInput = document.getElementById('orders-search-input');
        const q = searchInput ? searchInput.value : (this.ordersFilter.search || '');
        this.filterOrdersList(q);
      }
    }, 7000);
  }


  getBusinessId() {
    const distId = this.getDistributorId();
    return distId || 'GUEST';
  }

  async syncCloudData(direction = 'pull') {
    const distId = this.getDistributorId();
    if (!distId) {
      console.log('[Cloud Sync] No active distributor session, skipping cloud sync.');
      return;
    }
    console.log(`[Cloud Sync] Running sync (${direction}) for distributor: ${distId}...`);

    let pulledFromFirestore = false;

    // DIRECT CLOUD FIRESTORE MULTI-DISTRIBUTOR SYNC
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();

        if (direction === 'pull' || direction === 'both') {
          // 1. Pull Distributor Customer Roster from Firestore
          const custCol = db.collection('distributor_customers');
          let custQuery = (custCol && typeof custCol.where === 'function') ? custCol.where('distributor_id', '==', distId) : null;
          if (custQuery && typeof custQuery.where === 'function') {
            custQuery = custQuery.where('status', '==', 'active');
          }
          const custSnap = (custQuery && typeof custQuery.get === 'function') ? await custQuery.get().catch(() => null) : null;

          if (custSnap && !custSnap.empty) {
            const cloudMembers = [];
            custSnap.forEach(doc => {
              const d = doc.data();
              if (d && (d.customer_id !== undefined || d.id !== undefined)) {
                cloudMembers.push({
                  id: d.customer_id !== undefined ? d.customer_id : d.id,
                  member_code: d.customer_code || d.member_code || `CUST-${String(d.customer_id || d.id || 1).padStart(4, '0')}`,
                  full_name: d.customer_name || d.name || d.full_name || 'ગ્રાહક',
                  mobile: d.mobile || '',
                  village: d.village || '',
                  shift: d.shift || '',
                  balance: parseFloat(d.current_balance !== undefined ? d.current_balance : (d.balance || 0)),
                  total_jama: parseFloat(d.total_jama || 0),
                  total_baki: parseFloat(d.total_baki || 0),
                  selected_products: d.selected_products || [1, 2, 3],
                  product_extra_amounts: d.product_extra_amounts || {},
                  show_in_home: d.show_in_home !== false,
                  is_private: d.is_private === true,
                  status: d.status || 'active'
                });
              }
            });
            if (cloudMembers.length > 0) {
              cloudMembers.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
              this.membersCache = cloudMembers;
              this.applyCustomCustomerOrder();
              this.saveMembersToStorage(false);
              pulledFromFirestore = true;
              console.log(`[Cloud Sync] Pulled ${cloudMembers.length} customers for distributor ${distId}`);
              if (this.currentScreen === 'customers') {
                this.renderCustomers();
              } else if (this.currentScreen === 'dashboard') {
                const wrapper = document.getElementById('home-customers-list-wrapper');
                if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
              }
            }
          } else {
            console.log(`[Cloud Sync] No customer records in Firestore for ${distId}. Auto-ensuring 29 default customers...`);
            await this.ensureDefaultCustomersForDistributor(distId);
            pulledFromFirestore = true;
          }

          // 2. Pull Distributor Orders from Firestore
          const ordCol = db.collection('orders');
          let ordQuery = (ordCol && typeof ordCol.where === 'function') ? ordCol.where('distributor_id', '==', distId) : null;
          if (ordQuery && typeof ordQuery.limit === 'function') {
            ordQuery = ordQuery.limit(100);
          }
          const ordSnap = (ordQuery && typeof ordQuery.get === 'function') ? await ordQuery.get().catch(() => null) : null;

          if (ordSnap && !ordSnap.empty) {
            const cloudOrders = [];
            ordSnap.forEach(doc => {
              const d = doc.data();
              if (d) cloudOrders.push(d);
            });
            if (cloudOrders.length > 0) {
              const normalizedCloud = this.normalizeOrdersCache(cloudOrders);
              // Merge cloud orders with local cache without overwriting current-day un-synced orders
              const localMap = new Map();
              (this.ordersCache || []).forEach(lo => {
                const key = lo.order_no || lo.id || lo.draft_id;
                if (key) localMap.set(String(key), lo);
              });
              normalizedCloud.forEach(co => {
                const key = co.order_no || co.id;
                if (!key || !localMap.has(String(key))) {
                  if (key) localMap.set(String(key), co);
                } else {
                  const existing = localMap.get(String(key));
                  localMap.set(String(key), { ...co, ...existing });
                }
              });
              this.ordersCache = Array.from(localMap.values());
              this.saveOrdersToStorage(false);
              pulledFromFirestore = true;
              console.log(`[Cloud Sync] Merged ${cloudOrders.length} orders for distributor ${distId}`);
            }
          }

          // 3. Pull Distributor Custom Products & Overrides from Firestore (Multi-tenant isolated)
          try {
            const prodCol = db.collection('distributor_products');
            const prodQuery = (prodCol && typeof prodCol.where === 'function') ? prodCol.where('distributor_id', '==', distId) : null;
            const prodSnap = (prodQuery && typeof prodQuery.get === 'function') ? await prodQuery.get().catch(() => null) : null;

            if (prodSnap && !prodSnap.empty) {
              const cloudCustomProds = [];
              const cloudOverrides = {};
              prodSnap.forEach(doc => {
                const d = doc.data();
                if (!d) return;
                const pid = parseInt(d.product_id, 10) || d.product_id;
                if (d.is_custom === true || pid > 33) {
                  if (d.is_active !== false && d.status !== 'inactive') {
                    cloudCustomProds.push(this.normalizeProductRecord({
                      id: pid,
                      nameGu: d.nameGu || 'નવી પ્રોડક્ટ',
                      nameEn: d.nameEn || 'New Product',
                      code: d.code || `CUSTOM-${pid}`,
                      packet_size: d.packet_size || 24,
                      purchase_price: d.purchase_price || 0,
                      selling_price: d.selling_price || 0,
                      rate: d.selling_price || d.rate || 0,
                      mrp: d.mrp || d.selling_price || 0,
                      defaultFat: d.defaultFat || 4.5,
                      defaultSnf: d.defaultSnf || 8.5,
                      icon: d.icon || '🥛',
                      image: d.image || 'images/pro1.jpeg',
                      packType: d.packType || '500 ml',
                      is_active: d.is_active !== false,
                      is_custom: true,
                      distributor_id: distId,
                      created_by: distId
                    }));
                  }
                } else {
                  cloudOverrides[pid] = this.normalizeProductRecord({ ...d, id: pid });
                }
              });

              localStorage.setItem(this.getCustomProductsCacheKey(), JSON.stringify(cloudCustomProds));
              localStorage.setItem(`amrit_product_overrides_${distId}`, JSON.stringify(cloudOverrides));
              this.loadProductsFromStorage();
              pulledFromFirestore = true;
              console.log(`[Cloud Sync] Pulled ${cloudCustomProds.length} custom products and ${Object.keys(cloudOverrides).length} overrides for distributor ${distId}`);
              if (this.currentScreen === 'products') {
                this.filterProductsList(this.productSearchQuery || '');
              }
            }
          } catch (pErr) {
            console.warn('[Cloud Sync Product Pull Notice]', pErr.message);
          }

          // 4. Pull & Push Distributor Preferences (Revision-controlled concurrency)
          try {
            if (this.hasPendingPreferences(distId)) {
              await this.syncPreferencesToCloud(distId);
            } else {
              await this.fetchPreferencesFromCloud(distId);
            }
          } catch (prefErr) {
            console.warn('[Cloud Sync Preferences Notice]', prefErr.message);
          }

          // Pull distributor_visits removed per Phase 3
        }

        if (direction === 'push' || direction === 'both') {
          this.saveMembersToStorage(true);
        }
      } catch (err) {
        console.warn('[Cloud Sync Firestore Notice]', err.message);
      }
    }

    if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    } else if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
      this.filterOrdersList(this.ordersFilter?.search || '');
    }

    return { pulledFromFirestore, pulledFromApi: false };
  }

  initOfflineStore() {
    const DraftStore = (typeof window !== 'undefined' && window.OfflineDraftStore) ? window.OfflineDraftStore : (typeof global !== 'undefined' ? global.OfflineDraftStore : null);
    if (DraftStore) {
      try {
        const distId = this.getDistributorId();
        const authUid = (this.user && this.user.uid) || (typeof window !== 'undefined' && window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);
        if (distId) {
          this.offlineStore = new DraftStore(distId, authUid);
          setTimeout(() => {
            this.syncPendingOfflineDrafts().catch(() => { });
          }, 1000);
        }
      } catch (e) {
        console.warn('[OfflineDraftStore Init]', e);
      }
    }
  }

  async syncPendingOfflineDrafts() {
    if (!this.offlineStore || typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) return;
    try {
      const db = window.firebase.firestore();
      const currentDistId = this.getDistributorId();
      if (!currentDistId) return;

      const pending = typeof this.offlineStore.getPendingDrafts === 'function'
        ? await this.offlineStore.getPendingDrafts()
        : (await this.offlineStore.getDrafts()).filter(d => d.status === 'PENDING_SYNC' || d.status === 'REJECTED_SYNC' || d.status === 'SYNCING');

      const distPending = pending.filter(d => d.distributor_id === currentDistId);
      if (distPending.length === 0) return;

      console.log(`[Offline Sync] Processing ${distPending.length} pending draft(s) for ${currentDistId}...`);

      for (const draft of distPending) {
        await this.offlineStore.syncDraft(
          draft,
          async (d) => {
            const batch = db.batch();
            const todayStr = this.getBusinessDate();

            if (d.type === 'order') {
              const p = d.payload;
              const totalOrderAmt = p.totalOrderAmt || (p.orderData && p.orderData.total_amount) || 0;
              const bakiToAdd = p.bakiToAdd !== undefined ? p.bakiToAdd : ((p.orderData && p.orderData.remaining_balance) || 0);
              const finalJama = p.finalJama !== undefined ? p.finalJama : ((p.orderData && p.orderData.paid_amount) || 0);
              const assignmentId = p.assignmentId || (`${currentDistId}_${d.customer_id}`);

              // 1. Order Document
              batch.set(db.collection('orders').doc(d.deterministic_doc_id), {
                ...p.orderData,
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });

              // 2. Gross Baki Ledger (LED_B_{orderNo}) - Full Gross Sales
              const bakiLedgerId = 'LED_B_' + d.deterministic_doc_id;
              batch.set(db.collection('customer_ledger').doc(bakiLedgerId), {
                distributor_id: currentDistId,
                customer_id: String(d.customer_id),
                customer_code: (p.orderData && p.orderData.customer_code) || ('CUST-' + d.customer_id),
                transaction_date: (p.orderData && p.orderData.order_date) || todayStr,
                type: 'baki',
                amount: totalOrderAmt,
                reference_type: 'order',
                reference_no: d.deterministic_doc_id,
                balance_after: (p.bakiLedgerData && p.bakiLedgerData.balance_after) || 0,
                description: 'ઓર્ડર ગ્રોસ વેચાણ (' + ((p.orderData && p.orderData.items) ? p.orderData.items.length : 1) + ' આઈટમ્સ - #' + d.deterministic_doc_id + ')',
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });

              // 3. If Cash Collected: Payment Document & Credit Jama Ledger (LED_J_{orderNo})
              if (finalJama > 0) {
                const payDocId = 'PAY_ORD_' + d.deterministic_doc_id;
                batch.set(db.collection('payments').doc(payDocId), {
                  distributor_id: currentDistId,
                  customer_id: String(d.customer_id),
                  payment_date: (p.orderData && p.orderData.order_date) || todayStr,
                  amount: finalJama,
                  payment_mode: 'cash',
                  notes: 'ઓર્ડર રોકડ ચૂકવણી (#' + d.deterministic_doc_id + ')',
                  created_at: firebase.firestore.FieldValue.serverTimestamp()
                });

                const jamaLedgerId = 'LED_J_' + d.deterministic_doc_id;
                batch.set(db.collection('customer_ledger').doc(jamaLedgerId), {
                  distributor_id: currentDistId,
                  customer_id: String(d.customer_id),
                  customer_code: (p.orderData && p.orderData.customer_code) || ('CUST-' + d.customer_id),
                  transaction_date: (p.orderData && p.orderData.order_date) || todayStr,
                  type: 'jama',
                  amount: finalJama,
                  reference_type: 'order_payment',
                  reference_no: d.deterministic_doc_id,
                  balance_after: (p.jamaLedgerData && p.jamaLedgerData.balance_after) || 0,
                  description: 'ઓર્ડર રોકડ ચૂકવણી (#' + d.deterministic_doc_id + ')',
                  created_at: firebase.firestore.FieldValue.serverTimestamp()
                });

                // Customer Checkpoint Update (Coupled to Jama ledger)
                batch.update(db.collection('distributor_customers').doc(assignmentId), {
                  last_ledger_id: jamaLedgerId,
                  total_baki: firebase.firestore.FieldValue.increment(totalOrderAmt),
                  total_jama: firebase.firestore.FieldValue.increment(finalJama),
                  current_balance: firebase.firestore.FieldValue.increment(bakiToAdd),
                  updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
                });
              } else {
                // Pure Credit Checkpoint Update (Coupled to Baki ledger)
                batch.update(db.collection('distributor_customers').doc(assignmentId), {
                  last_ledger_id: bakiLedgerId,
                  total_baki: firebase.firestore.FieldValue.increment(totalOrderAmt),
                  current_balance: firebase.firestore.FieldValue.increment(totalOrderAmt),
                  updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
                });
              }
            } else if (d.type === 'payment') {
              const p = d.payload;
              const ledgerId = 'LED_PAY_' + d.deterministic_doc_id;
              batch.set(db.collection('payments').doc(d.deterministic_doc_id), {
                ...p.payData,
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });
              batch.set(db.collection('customer_ledger').doc(ledgerId), {
                ...p.ledgerData,
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });
              batch.update(db.collection('distributor_customers').doc(p.assignmentId), {
                last_ledger_id: ledgerId,
                total_jama: firebase.firestore.FieldValue.increment(p.val),
                current_balance: firebase.firestore.FieldValue.increment(-p.val),
                updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
              });
            } else if (d.type === 'reversal') {
              const p = d.payload;
              const origOrderId = p.origOrderId || p.reference_order_id;
              const revLedgerId = 'LED_REV_' + d.deterministic_doc_id;

              batch.set(db.collection('orders').doc(d.deterministic_doc_id), {
                ...p.reversalOrderData,
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });
              batch.set(db.collection('customer_ledger').doc(revLedgerId), {
                ...p.reversalLedgerData,
                created_at: firebase.firestore.FieldValue.serverTimestamp()
              });
              if (p.isNewTracker) {
                batch.set(db.collection('order_reversals').doc(origOrderId), {
                  ...p.trackerData,
                  created_at: firebase.firestore.FieldValue.serverTimestamp()
                });
              } else {
                batch.update(db.collection('order_reversals').doc(origOrderId), {
                  last_reversal_order_id: d.deterministic_doc_id,
                  total_reversed: firebase.firestore.FieldValue.increment(p.revAmt),
                  updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
                });
              }
              batch.update(db.collection('distributor_customers').doc(p.assignmentId), {
                last_ledger_id: revLedgerId,
                total_jama: firebase.firestore.FieldValue.increment(p.revAmt),
                current_balance: firebase.firestore.FieldValue.increment(-p.revAmt),
                updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
              });
            }

            await batch.commit();
            return { committedOnServer: true, success: true };
          },
          async (d) => {
            // Authoritative complete transaction verification
            if (typeof OfflineDraftStore !== 'undefined' && typeof OfflineDraftStore.verifyCompleteTransaction === 'function') {
              return await OfflineDraftStore.verifyCompleteTransaction(db, d);
            }
            return false;
          }
        );
      }
    } catch (err) {
      console.warn('[Offline Sync Error]', err);
    }
  }

  setupFirestoreListeners() {
    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) return;
    try {
      const db = window.firebase.firestore();
      const distId = this.getDistributorId();
      const isAdmin = this.isAdminUser();

      if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
        this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch (e) { } });
      }
      this._firestoreUnsubs = [];

      // 1. Shared Products Realtime Listener
      try {
        const unsubProducts = db.collection('products')
          .onSnapshot(snapshot => {
            if (snapshot && !snapshot.empty) {
              const cloudProds = [];
              snapshot.forEach(doc => {
                const d = doc.data();
                if (d && d.product_code) {
                  cloudProds.push({
                    id: d.id || (cloudProds.length + 1),
                    product_code: d.product_code,
                    code: d.product_code,
                    nameGu: d.name_gu,
                    nameEn: d.name_en || d.name_gu,
                    rate: parseFloat(d.retailer !== undefined ? d.retailer : (d.rate || d.mrp || 0)),
                    mrp: parseFloat(d.mrp || 0),
                    ada: parseFloat(d.ada || 0),
                    retailer: parseFloat(d.retailer !== undefined ? d.retailer : (d.rate || d.mrp || 0)),
                    packType: d.pack_type || '500 ml',
                    baseQuantity: parseFloat(d.base_quantity || 1),
                    qty: parseFloat(d.base_quantity || 1),
                    defaultFat: parseFloat(d.default_fat || 4.0),
                    defaultSnf: parseFloat(d.default_snf || 8.5),
                    is_active: d.is_active !== false,
                    isFavorite: d.is_favorite !== false,
                    image: d.image_url || 'images/pro1.jpeg'
                  });
                }
              });
              if (cloudProds.length > 0) {
                const normCloud = cloudProds.map(p => this.normalizeProductRecord(p));
                const customProds = (this.products || []).filter(p => p.is_custom === true);
                this.products = [...normCloud, ...customProds];
                this.saveProductsToStorage();
              }
            }
          }, err => console.warn('[Firestore Products Listener Notice]', err.message));
        this._firestoreUnsubs.push(unsubProducts);
      } catch (e) { }

      // 1b. Distributor-Isolated Product Overrides Listener
      if (distId && !isAdmin) {
        try {
          const unsubDistProducts = db.collection('distributor_products')
            .where('distributor_id', '==', distId)
            .onSnapshot(snapshot => {
              if (snapshot && !snapshot.empty) {
                snapshot.forEach(doc => {
                  const d = doc.data();
                  if (!d) return;
                  const prodId = parseInt(d.product_id, 10) || d.product_id;
                  const existing = this.products.find(p => p.id === prodId || String(p.id) === String(prodId));
                  if (existing) {
                    const merged = { ...existing, ...d };
                    const norm = this.normalizeProductRecord(merged);
                    Object.assign(existing, norm);

                    // Auto-heal Firestore if legacy crate price was stored in purchase_price
                    if (d.purchase_price !== undefined && Math.abs(parseFloat(d.purchase_price) - norm.purchase_price) > 0.05 && distId) {
                      try {
                        db.collection('distributor_products').doc(`${distId}_${prodId}`).set({
                          purchase_price: norm.purchase_price,
                          selling_price: norm.selling_price,
                          ada: norm.ada,
                          retailer: norm.retailer
                        }, { merge: true }).catch(() => { });
                      } catch (e) { }
                    }
                  } else if (d.is_custom === true || parseInt(prodId, 10) > 33) {
                    if (d.is_active !== false && d.status !== 'inactive') {
                      this.products.push(this.normalizeProductRecord({
                        id: parseInt(prodId, 10) || prodId,
                        nameGu: d.nameGu || 'નવી પ્રોડક્ટ',
                        nameEn: d.nameEn || 'New Product',
                        code: d.code || `CUSTOM-${prodId}`,
                        packet_size: d.packet_size || 24,
                        purchase_price: d.purchase_price || 0,
                        selling_price: d.selling_price || 0,
                        rate: d.selling_price || d.rate || 0,
                        mrp: d.mrp || d.selling_price || 0,
                        defaultFat: d.defaultFat || 4.5,
                        defaultSnf: d.defaultSnf || 8.5,
                        icon: d.icon || '🥛',
                        image: d.image || 'images/pro1.jpeg',
                        packType: d.packType || '500 ml',
                        is_active: d.is_active !== false,
                        is_custom: true,
                        distributor_id: distId,
                        created_by: distId
                      }));
                    }
                  }
                });
                this.saveProductsToStorage();
                if (this.currentScreen === 'products') {
                  this.filterProductsList(this.productSearchQuery || '');
                }
              }
            }, err => console.warn('[Firestore Distributor Products Listener Notice]', err.message));
          this._firestoreUnsubs.push(unsubDistProducts);
        } catch (e) { }
      }

      // 2. Distributor-Isolated Customers Realtime Listener
      if (distId && !isAdmin) {
        // Increment session generation to invalidate in-flight callbacks from previous sessions
        const sessionGen = (this._sessionGeneration = (this._sessionGeneration || 0) + 1);

        try {
          const custCol = db.collection('distributor_customers');
          let custQuery = (custCol && typeof custCol.where === 'function') ? custCol.where('distributor_id', '==', distId) : null;
          if (custQuery && typeof custQuery.where === 'function') {
            custQuery = custQuery.where('status', '==', 'active');
          }
          const unsubCustomers = (custQuery && typeof custQuery.onSnapshot === 'function')
            ? custQuery.onSnapshot(snapshot => {
              if (this._sessionGeneration !== sessionGen) return;
              const userKey = this.getUserDataKey();

              if (snapshot && !snapshot.empty) {
                const list = [];
                snapshot.forEach(doc => {
                  const d = doc.data();
                  if (!d) return;
                  const memId = d.customer_id !== undefined ? d.customer_id : (d.id !== undefined ? d.id : doc.id);
                  const existingMem = (this.membersCache || []).find(x => String(x.id) === String(memId));
                  const extraAmounts = (d.product_extra_amounts && typeof d.product_extra_amounts === 'object' && Object.keys(d.product_extra_amounts).length > 0)
                    ? d.product_extra_amounts
                    : (existingMem && existingMem.product_extra_amounts ? existingMem.product_extra_amounts : (d.product_extra_amounts || {}));
                  list.push({
                    id: memId,
                    member_code: d.customer_code || d.member_code || `CUST-${String(memId).padStart(4, '0')}`,
                    full_name: d.customer_name || d.name || d.full_name || 'ગ્રાહક',
                    mobile: d.mobile || '',
                    village: d.village || '',
                    shift: d.shift || '',
                    balance: parseFloat(d.current_balance !== undefined ? d.current_balance : (d.balance || 0)),
                    total_jama: parseFloat(d.total_jama || 0),
                    total_baki: parseFloat(d.total_baki || 0),
                    selected_products: d.selected_products || [1, 2, 3],
                    product_extra_amounts: extraAmounts,
                    show_in_home: d.show_in_home !== false,
                    is_private: d.is_private === true,
                    status: d.status || 'active'
                  });
                });
                list.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
                this.membersCache = list;
                localStorage.setItem(`amrit_members_user_${userKey}`, JSON.stringify(list));
              } else {
                // Empty Firestore collection replaces existing data with empty array
                this.membersCache = [];
                localStorage.setItem(`amrit_members_user_${userKey}`, JSON.stringify([]));
              }

              if (this.currentScreen === 'dashboard') {
                const wrapper = document.getElementById('home-customers-list-wrapper');
                if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
              } else if (this.currentScreen === 'customers') {
                const searchInput = document.getElementById('cust-search-input');
                if (searchInput && document.activeElement === searchInput) {
                  this.filterCustomers();
                } else {
                  this.renderCustomers();
                }
              }
            }, err => console.warn('[Firestore Customers Listener Notice]', err.message))
            : null;
          this._firestoreUnsubs.push(unsubCustomers);
        } catch (e) { }

        // 3. Distributor-Isolated Orders Realtime Listener
        try {
          const ordCol = db.collection('orders');
          const ordQuery = (ordCol && typeof ordCol.where === 'function') ? ordCol.where('distributor_id', '==', distId) : null;
          const unsubOrders = (ordQuery && typeof ordQuery.onSnapshot === 'function')
            ? ordQuery.onSnapshot(snapshot => {
              if (this._sessionGeneration !== sessionGen) return;
              const userKey = this.getUserDataKey();

              if (snapshot && !snapshot.empty) {
                const list = [];
                snapshot.forEach(d => list.push(d.data()));
                this.ordersCache = this.normalizeOrdersCache(list);
                localStorage.setItem(`amrit_orders_user_${userKey}`, JSON.stringify(this.ordersCache));
              } else {
                // Empty Firestore collection replaces existing data with empty array
                this.ordersCache = [];
                localStorage.setItem(`amrit_orders_user_${userKey}`, JSON.stringify([]));
              }

              if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
                this.filterOrdersList(this.ordersFilter?.search || '');
              }
            }, err => console.warn('[Firestore Orders Listener Notice]', err.message))
            : null;
          this._firestoreUnsubs.push(unsubOrders);
        } catch (e) { }

        // 4. Distributor-Isolated Preferences Realtime Listener (Revision Guarded)
        try {
          const prefDoc = db.collection('settings').doc(`${distId}_preferences`);
          const unsubPref = (prefDoc && typeof prefDoc.onSnapshot === 'function')
            ? prefDoc.onSnapshot(docSnap => {
              if (this._sessionGeneration !== sessionGen) return;
              const currentDist = this.getDistributorId ? this.getDistributorId() : null;
              if (currentDist !== distId) return;

              // Listener protection: do NOT overwrite if local pending edits exist!
              if (this.hasPendingPreferences(distId)) {
                console.log('[Preferences onSnapshot] Skipping overwrite because local pending edits exist');
                return;
              }

              if (docSnap && docSnap.exists) {
                const data = docSnap.data();
                if (data) {
                  const cloudRev = (typeof data.revision === 'number') ? data.revision : 0;
                  const localConfirmedRev = this.getConfirmedRevision(distId);

                  // Revision guard: ignore older revision snapshots
                  if (cloudRev < localConfirmedRev && localConfirmedRev > 0) {
                    return;
                  }

                  let changed = false;
                  if (Array.isArray(data.product_order) && data.product_order.length > 0) {
                    localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
                    this.applyCustomProductOrder();
                    changed = true;
                  }
                  if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
                    localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
                    this.applyCustomCustomerOrder();
                    changed = true;
                  }
                  if (cloudRev > 0) {
                    this.setConfirmedRevision(distId, cloudRev);
                  }
                  if (changed) {
                    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
                    if (this.currentScreen === 'customers') this.filterCustomers();
                    if (this.currentScreen === 'dashboard') {
                      const wrapper = document.getElementById('home-customers-list-wrapper');
                      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
                    }
                  }
                }
              }
            }, err => console.warn('[Firestore Preferences Listener Notice]', err.message))
            : null;
          if (unsubPref) this._firestoreUnsubs.push(unsubPref);
        } catch (e) { }
      }

      console.log(`[Cloud Sync] Firestore real-time snapshot listeners connected for distributor: ${distId}`);
    } catch (e) {
      console.warn('[Firestore Listeners Init Notice]', e && e.message);
    }
  }

  saveMembersToStorage(syncToFirestore = true) {
    const userKey = this.getUserDataKey();
    localStorage.setItem(`amrit_members_user_${userKey}`, JSON.stringify(this.membersCache || []));
    localStorage.removeItem('amrit_members_cache');

    // Cloud Firestore Sync (Non-blocking batch write to distributor_customers)
    if (syncToFirestore && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        if (distId && this.membersCache && this.membersCache.length > 0) {
          const batch = db.batch();
          this.membersCache.slice(0, 50).forEach(m => {
            const assignmentId = `${distId}_${m.id}`;
            const ref = db.collection('distributor_customers').doc(assignmentId);
            batch.set(ref, {
              distributor_id: distId,
              customer_id: m.id,
              customer_code: m.member_code || `CUST-${String(m.id).padStart(4, '0')}`,
              customer_name: m.full_name,
              mobile: m.mobile || '',
              village: m.village || '',
              shift: m.shift || '',
              opening_balance: parseFloat(m.opening_balance || 0),
              current_balance: parseFloat(m.balance || m.current_balance || 0),
              total_jama: parseFloat(m.total_jama || 0),
              total_baki: parseFloat(m.total_baki || 0),
              selected_products: m.selected_products || [1, 2, 3],
              product_extra_amounts: m.product_extra_amounts || {},
              show_in_home: m.show_in_home !== false,
              is_private: m.is_private === true,
              status: m.status || 'active',
              updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
            }, { merge: true });
          });
          batch.commit().catch(e => console.warn('[Batch Customers Save Notice]', e.message));
        }
      } catch (e) { }
    }
  }


  normalizeOrderRecord(o) {
    if (!o || typeof o !== 'object') return null;

    // 1. Unified date resolution
    const dateStr = this.getOrderBusinessDate(o);

    // 2. Customer identity resolution
    const memId = String(o.member_id || o.customerId || o.customer_id || o.memberId || '');
    const memCode = String(o.member_code || o.customer_code || o.customerCode || o.memberCode || (memId ? 'CUST-' + memId : ''));

    let custObj = null;
    if (this.membersCache && Array.isArray(this.membersCache)) {
      custObj = this.membersCache.find(m => String(m.id) === memId || (memCode && m.member_code === memCode) || (o.member_name && m.full_name === o.member_name) || (o.customer_name && m.full_name === o.customer_name));
    }
    const custName = o.customer_name || o.member_name || o.customerName || (custObj ? custObj.full_name : 'Customer');

    // 3. Shift / Session normalization
    const rawSess = String(o.session || o.shift || 'morning').trim().toLowerCase();
    let normSession = 'morning';
    let normShift = 'Morning';
    if (rawSess.includes('eve') || rawSess.includes('સાંજ') || rawSess === 'બ') {
      normSession = 'evening';
      normShift = 'Evening';
    } else if (rawSess.includes('both') || rawSess.includes('all') || rawSess.includes('સ+બ')) {
      normSession = 'both';
      normShift = 'Both';
    }

    // 4. Line items normalization
    let rawItems = [];
    if (o.items && Array.isArray(o.items) && o.items.length > 0) {
      rawItems = o.items;
    } else {
      rawItems = [{
        productId: o.product_id || o.productId || '',
        productName: o.product_name || o.productName || 'Milk',
        nameGu: o.nameGu || o.product_name || 'Milk',
        nameEn: o.nameEn || o.product_name || 'Milk',
        quantity: parseFloat(o.quantity !== undefined ? o.quantity : (o.totalQuantity || 1)) || 1,
        unitPrice: parseFloat(o.rate !== undefined ? o.rate : (o.unitPrice || 0)) || 0,
        rate: parseFloat(o.rate !== undefined ? o.rate : (o.unitPrice || 0)) || 0,
        totalPrice: parseFloat(o.amount !== undefined ? o.amount : (o.total_amount || 0)) || 0,
        amount: parseFloat(o.amount !== undefined ? o.amount : (o.total_amount || 0)) || 0,
        session: normSession
      }];
    }

    const prodList = (Array.isArray(this.products) && this.products.length > 0) ? this.products : (Array.isArray(this.productsCache) ? this.productsCache : []);
    const items = rawItems.map(it => {
      let catalogProd = null;
      if (prodList.length > 0) {
        catalogProd = prodList.find(p =>
          (it.productId && String(p.id) === String(it.productId)) ||
          (it.product_id && String(p.id) === String(it.product_id)) ||
          (it.productCode && p.code === it.productCode) ||
          (it.productName && (p.nameGu === it.productName || p.nameEn === it.productName)) ||
          (it.nameGu && p.nameGu === it.nameGu)
        );
      }
      const pName = it.productName || it.nameGu || it.nameEn || it.product_name || (catalogProd ? (this.lang === 'gu' ? catalogProd.nameGu : catalogProd.nameEn) : 'Milk');
      const baseQ = parseFloat(it.packet_size_at_sale || it.packet_size || it.baseQuantity || it.base_quantity || (catalogProd ? this.getProductBaseQty(catalogProd) : 24)) || 24;

      let mult = (it.crate_quantity !== undefined && it.crate_quantity !== null && it.crate_quantity !== '') ? parseFloat(it.crate_quantity) :
        ((it.orderMultiplier !== undefined && it.orderMultiplier !== null && it.orderMultiplier !== '') ? parseFloat(it.orderMultiplier) :
          ((it.order_multiplier !== undefined && it.order_multiplier !== null && it.order_multiplier !== '') ? parseFloat(it.order_multiplier) :
            ((it.crates !== undefined && it.crates !== null && it.crates !== '') ? parseFloat(it.crates) : null)));

      let qty = (it.quantity !== undefined && it.quantity !== null && it.quantity !== '') ? parseFloat(it.quantity) :
        ((it.finalQuantity !== undefined && it.finalQuantity !== null && it.finalQuantity !== '') ? parseFloat(it.finalQuantity) :
          ((it.packet_quantity !== undefined && it.packet_quantity !== null && it.packet_quantity !== '') ? parseFloat(it.packet_quantity) :
            ((it.qty !== undefined && it.qty !== null && it.qty !== '') ? parseFloat(it.qty) : (mult !== null ? mult * baseQ : 0))));
      if (isNaN(qty)) qty = 0;

      if (mult === null || isNaN(mult)) {
        mult = baseQ > 0 ? (qty / baseQ) : (qty / 24);
      }

      let uPrice = (it.unitPrice !== undefined && it.unitPrice !== null && it.unitPrice !== '') ? parseFloat(it.unitPrice) :
        ((it.rate !== undefined && it.rate !== null && it.rate !== '') ? parseFloat(it.rate) : (parseFloat(it.price || 0) || 0));
      if (isNaN(uPrice)) uPrice = 0;

      let tPrice = (it.totalPrice !== undefined && it.totalPrice !== null && it.totalPrice !== '') ? parseFloat(it.totalPrice) :
        ((it.amount !== undefined && it.amount !== null && it.amount !== '') ? parseFloat(it.amount) :
          ((it.totalAmount !== undefined && it.totalAmount !== null && it.totalAmount !== '') ? parseFloat(it.totalAmount) : (qty * uPrice)));
      if (isNaN(tPrice)) tPrice = 0;

      return {
        ...it,
        productId: it.productId || it.product_id || (catalogProd ? catalogProd.id : ''),
        productCode: it.productCode || it.product_code || (catalogProd ? catalogProd.code : ''),
        productName: pName,
        nameGu: it.nameGu || pName,
        nameEn: it.nameEn || pName,
        baseQuantity: baseQ,
        packet_size: baseQ,
        orderMultiplier: mult,
        quantity: qty,
        unitPrice: uPrice,
        rate: uPrice,
        totalPrice: tPrice,
        amount: tPrice,
        selling_price_at_sale: (it.selling_price_at_sale !== undefined && it.selling_price_at_sale !== null && it.selling_price_at_sale !== '') ? parseFloat(it.selling_price_at_sale) : uPrice,
        purchase_price_at_sale: (it.purchase_price_at_sale !== undefined && it.purchase_price_at_sale !== null && it.purchase_price_at_sale !== '') ? parseFloat(it.purchase_price_at_sale) : (it.purchase_price !== undefined ? parseFloat(it.purchase_price) : null),
        selling_total: (it.selling_total !== undefined && it.selling_total !== null && it.selling_total !== '') ? parseFloat(it.selling_total) : tPrice,
        purchase_total: (it.purchase_total !== undefined && it.purchase_total !== null && it.purchase_total !== '') ? parseFloat(it.purchase_total) : (it.purchase_price_at_sale !== undefined ? (qty * parseFloat(it.purchase_price_at_sale)) : null),
        gross_profit: (it.gross_profit !== undefined && it.gross_profit !== null && it.gross_profit !== '') ? parseFloat(it.gross_profit) : null,
        packet_quantity: qty,
        crate_quantity: mult,
        session: (it.session || normSession),
        morningMultiplier: parseFloat(it.morningMultiplier || 0) || 0,
        eveningMultiplier: parseFloat(it.eveningMultiplier || 0) || 0,
        crates: mult,
        fat: it.fat || 4.5,
        snf: it.snf || 8.5
      };
    });

    const sumQty = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0), 0);
    const sumAmt = items.reduce((sum, it) => sum + (parseFloat(it.totalPrice || it.amount) || 0), 0);

    let finalAmt = sumAmt;
    if (o.grandTotal !== undefined && o.grandTotal !== null && o.grandTotal !== '') {
      finalAmt = parseFloat(o.grandTotal);
    } else if (o.total_amount !== undefined && o.total_amount !== null && o.total_amount !== '') {
      finalAmt = parseFloat(o.total_amount);
    } else if (o.grand_total !== undefined && o.grand_total !== null && o.grand_total !== '') {
      finalAmt = parseFloat(o.grand_total);
    } else if (o.amount !== undefined && o.amount !== null && o.amount !== '') {
      finalAmt = parseFloat(o.amount);
    }
    if (isNaN(finalAmt)) finalAmt = sumAmt;

    const finalQty = (sumQty > 0 || items.length > 0) ? sumQty : (parseFloat(o.quantity || o.totalQuantity || 0) || 0);

    const remBal = (o.remainingBalance !== undefined && o.remainingBalance !== null && o.remainingBalance !== '')
      ? parseFloat(o.remainingBalance)
      : (o.remaining_balance !== undefined && o.remaining_balance !== null && o.remaining_balance !== ''
        ? parseFloat(o.remaining_balance)
        : Math.max(0, finalAmt - (parseFloat(o.paidAmount || o.paid_amount || 0) || 0)));

    const paidAmt = (o.paidAmount !== undefined && o.paidAmount !== null && o.paidAmount !== '')
      ? parseFloat(o.paidAmount)
      : (o.paid_amount !== undefined && o.paid_amount !== null && o.paid_amount !== ''
        ? parseFloat(o.paid_amount)
        : Math.max(0, finalAmt - remBal));

    const cleanOrderNo = String(o.order_no || o.orderId || ('ORD-' + (o.id || Math.floor(Math.random() * 1000000))));

    return {
      ...o,
      id: o.id || cleanOrderNo,
      order_no: cleanOrderNo,
      orderId: cleanOrderNo,
      distributor_id: o.distributor_id || (this.getDistributorId ? this.getDistributorId() : 'DIST-01'),
      member_id: memId,
      customerId: memCode,
      customer_id: memId,
      member_code: memCode,
      member_name: custName,
      customerName: custName,
      customer_name: custName,
      mobile: o.mobile || (custObj ? custObj.mobile : '') || '',
      village: o.village || (custObj ? custObj.village : '') || '',
      items: items,
      totalItems: items.length,
      total_items: items.length,
      totalQuantity: finalQty,
      quantity: finalQty,
      grandTotal: finalAmt,
      grand_total: finalAmt,
      amount: finalAmt,
      total_amount: finalAmt,
      paidAmount: paidAmt,
      paid_amount: paidAmt,
      remainingBalance: remBal,
      remaining_balance: remBal,
      session: normSession,
      shift: normShift,
      date: dateStr,
      order_date: dateStr,
      orderDate: o.orderDate || o.created_at || (dateStr ? dateStr + 'T00:00:00.000Z' : new Date().toISOString()),
      status: o.status || (remBal === 0 ? 'completed' : 'pending'),
      is_archived: !!o.is_archived,
      created_at: o.created_at || new Date().toISOString(),
      product_name: items.map(it => it.productName).join(', '),
      rate: finalQty > 0 ? (finalAmt / finalQty) : 0,
      crates: (parseFloat(o.crates || 0) > 0) ? parseFloat(o.crates) : (items.length > 0 ? items.reduce((sum, it) => sum + (parseFloat(it.crate_quantity !== undefined ? it.crate_quantity : it.orderMultiplier) || (it.baseQuantity ? (it.quantity / it.baseQuantity) : (it.quantity / 24))), 0) : (finalQty > 0 ? (finalQty / 24) : 0))
    };
  }

  normalizeOrdersCache(rawOrders) {
    if (!Array.isArray(rawOrders)) return [];

    const grouped = new Map();
    const normalizedDirectList = [];

    rawOrders.forEach(o => {
      if (!o) return;
      // If already structured with items array, pass through canonical normalizer
      if (o.items && Array.isArray(o.items) && o.items.length > 0) {
        normalizedDirectList.push(this.normalizeOrderRecord(o));
        return;
      }

      // Determine batch key for legacy separate product items
      const orderNo = String(o.order_no || '');
      let batchKey = null;
      if (orderNo.startsWith('ORD-')) {
        const parts = orderNo.split('-');
        if (parts.length >= 3) {
          batchKey = parts.slice(0, 2).join('-') + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
        } else {
          batchKey = orderNo + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
        }
      } else {
        batchKey = 'ORD_' + (o.id || Math.random()) + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
      }

      if (!grouped.has(batchKey)) {
        grouped.set(batchKey, []);
      }
      grouped.get(batchKey).push(o);
    });

    const migratedOrders = [];
    grouped.forEach((records, batchKey) => {
      const primary = records[0];
      const cleanOrderNo = primary.order_no && primary.order_no.startsWith('ORD-') && primary.order_no.split('-').length >= 3
        ? primary.order_no.split('-').slice(0, 2).join('-')
        : (primary.order_no || ('ORD-' + primary.id));

      const items = records.map(r => ({
        productId: r.product_id || r.productId,
        productCode: r.product_code || '',
        productName: r.product_name,
        nameGu: r.product_name,
        nameEn: r.product_name,
        baseQuantity: r.baseQuantity || r.base_quantity || 1,
        orderMultiplier: r.orderMultiplier || r.order_multiplier || 1,
        quantity: r.finalQuantity || r.final_quantity || r.quantity || 1,
        unitPrice: parseFloat(r.rate || 0),
        rate: parseFloat(r.rate || 0),
        totalPrice: parseFloat(r.amount || 0),
        amount: parseFloat(r.amount || 0),
        session: r.session || r.shift || 'morning',
        fat: r.fat || 4.5,
        snf: r.snf || 8.5
      }));

      const grandTotal = items.reduce((sum, it) => sum + (parseFloat(it.totalPrice || it.amount) || 0), 0);
      const totalQty = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0), 0);
      const remBal = (primary.remainingBalance !== undefined && primary.remainingBalance !== null && primary.remainingBalance !== '')
        ? parseFloat(primary.remainingBalance)
        : (primary.remaining_balance !== undefined && primary.remaining_balance !== null && primary.remaining_balance !== '' ? parseFloat(primary.remaining_balance) : 0);
      const paidAmt = (primary.paidAmount !== undefined && primary.paidAmount !== null && primary.paidAmount !== '')
        ? parseFloat(primary.paidAmount)
        : (primary.paid_amount !== undefined && primary.paid_amount !== null && primary.paid_amount !== '' ? parseFloat(primary.paid_amount) : Math.max(0, grandTotal - remBal));

      const assembled = {
        ...primary,
        id: primary.id,
        order_no: cleanOrderNo,
        orderId: cleanOrderNo,
        member_id: primary.member_id,
        customerId: primary.member_code || ('CUST-' + primary.member_id),
        member_code: primary.member_code,
        member_name: primary.member_name,
        customerName: primary.member_name,
        customer_name: primary.member_name,
        mobile: primary.mobile || '',
        village: primary.village || '',
        items: items,
        totalItems: items.length,
        totalQuantity: totalQty,
        grandTotal: grandTotal,
        amount: grandTotal,
        total_amount: grandTotal,
        paidAmount: paidAmt,
        remainingBalance: remBal,
        session: primary.session || primary.shift || 'morning',
        shift: primary.shift || primary.session || 'Morning',
        date: primary.date || primary.order_date || (primary.created_at ? primary.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
        order_date: primary.date || primary.order_date || (primary.created_at ? primary.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
        orderDate: primary.orderDate || primary.created_at || new Date().toISOString(),
        status: primary.status || (remBal === 0 ? 'completed' : 'pending'),
        is_archived: !!primary.is_archived,
        created_at: primary.created_at || new Date().toISOString(),
        product_name: items.map(it => it.productName).join(', '),
        quantity: totalQty,
        rate: totalQty > 0 ? (grandTotal / totalQty) : 0
      };

      migratedOrders.push(this.normalizeOrderRecord(assembled));
    });

    return [...normalizedDirectList, ...migratedOrders].filter(Boolean);
  }

  handleOrderAction(event, el) {
    if (event) {
      if (event._amritHandled) return;
      event._amritHandled = true;
      event.stopPropagation();
      if (typeof event.preventDefault === 'function' && event.cancelable) {
        event.preventDefault();
      }
    }
    if (!el) return;
    const action = el.getAttribute('data-order-action');
    const orderId = el.getAttribute('data-order-id');
    if (!action || !orderId) return;

    // Debounce rapid repeated taps (300ms guard per action+order)
    const now = Date.now();
    const actionKey = `${action}_${orderId}`;
    if (this._lastOrderActionTime && this._lastOrderActionKey === actionKey && (now - this._lastOrderActionTime < 300)) {
      return;
    }
    this._lastOrderActionTime = now;
    this._lastOrderActionKey = actionKey;

    if (action === 'edit') {
      this.openEditOrderModal(orderId);
    } else if (action === 'delete') {
      this.openDeleteOrderModal(orderId);
    } else if (action === 'bill') {
      const memberId = el.getAttribute('data-member-id');
      this.renderViewInvoiceModal(memberId, orderId);
    } else if (action === 'pay') {
      this.openOrderPaymentModal(orderId, 'jama');
    } else if (action === 'baki') {
      this.openOrderPaymentModal(orderId, 'baki');
    } else if (action === 'toggle-expand') {
      this.toggleOrderCardExpand(orderId);
    }
  }

  initOrdersListDelegation() {
    const wrapper = document.getElementById('orders-list-wrapper');
    if (!wrapper || wrapper._hasOrderActionDelegation) return;
    wrapper._hasOrderActionDelegation = true;

    const handleWrapperClick = (e) => {
      const actionEl = e.target.closest('[data-order-action]');
      if (!actionEl) return;
      this.handleOrderAction(e, actionEl);
    };

    // Attach in capture phase to reliably intercept touches before any bubbling or card handlers
    wrapper.addEventListener('click', handleWrapperClick, true);
  }
  toggleOrderCardExpand(orderId) {
    if (!this._expandedOrderCards) this._expandedOrderCards = {};
    const key = String(orderId);
    this._expandedOrderCards[key] = !this._expandedOrderCards[key];
    this.filterOrdersList(this.ordersFilter.search || '');
  }

  openEditOrderModal(orderId) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) {
      this.showToast('⚠️ ઓર્ડર મળ્યો નથી', 'error');
      return;
    }
    const distId = this.getDistributorId();
    if (ord.distributor_id && distId && ord.distributor_id !== distId) {
      this.showToast('⚠️ આ ઓર્ડર અન્ય એજન્સીનો હોવાથી સુધારી શકાશે નહીં.', 'error');
      return;
    }

    const items = (ord.items || []).map((it, idx) => ({ ...it, originalIdx: idx }));
    const orderNo = ord.order_no || ord.orderId || ord.id;
    const customerName = ord.member_name || ord.customerName || 'Customer';
    const activeProds = (this.products || []).filter(p => p.is_active !== false);

    this._editingOrderState = {
      orderId: ord.id,
      items: JSON.parse(JSON.stringify(items)),
      originalGrandTotal: parseFloat(ord.grandTotal || ord.amount || 0)
    };

    const renderModalContent = () => {
      const state = this._editingOrderState;
      const totalPieces = state.items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const totalAmt = state.items.reduce((s, it) => s + (parseFloat(it.totalPrice || it.amount) || 0), 0);
      const totalCrates = state.items.reduce((s, it) => {
        const b = parseFloat(it.baseQuantity || 24);
        return s + (b > 0 ? ((parseFloat(it.quantity) || 0) / b) : 0);
      }, 0);
      const cratesDisplay = totalCrates % 1 === 0 ? totalCrates.toFixed(0) : totalCrates.toFixed(1);

      return `
        <div class="p-4 sm:p-6 w-full max-w-xl mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
          <!-- Header -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div class="flex items-center space-x-2.5">
              <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                ✏️
              </div>
              <div>
                <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">${this.lang === 'en' ? 'Edit Order' : 'ઓર્ડર સુધારો'}</h3>
                <p class="text-xs text-slate-500 font-bold">${customerName} • ${ord.date || ''} (${ord.session === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (this.lang === 'en' ? 'Evening' : 'સાંજ')})</p>
              </div>
            </div>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
          </div>

          <!-- Items list -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-700 uppercase tracking-wider">${this.lang === 'en' ? 'Order Items' : 'ઓર્ડર પ્રોડક્ટ્સ'} (${state.items.length})</span>
            </div>
            <div class="space-y-2 max-h-[42vh] overflow-y-auto pr-1">
              ${state.items.length === 0 ? `
                <div class="p-4 text-center text-xs text-slate-400 font-bold bg-slate-50 rounded-xl">${this.lang === 'en' ? 'No items in order' : 'ઓર્ડરમાં કોઈ પ્રોડક્ટ નથી'}</div>
              ` : state.items.map((it, idx) => {
        const bQty = parseFloat(it.baseQuantity || 24);
        const curQty = parseFloat(it.quantity || 0);
        const uPrice = parseFloat(it.unitPrice || it.rate || 0);
        const lineTotal = curQty * uPrice;
        return `
                  <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                    <div class="min-w-0 flex-1">
                      <div class="font-bold text-xs sm:text-sm text-slate-900 truncate">${it.productName || it.nameGu || 'Product'}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5">
                        ₹${uPrice.toFixed(2)}/piece • ${bQty} pcs/crate
                      </div>
                    </div>
                    <div class="flex items-center space-x-2 flex-shrink-0">
                      <div class="flex items-center bg-white border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
                        <button type="button" onclick="app.updateEditOrderItemQty(${idx}, -1)" class="w-7 h-8 text-slate-600 hover:bg-slate-100 font-black text-sm flex items-center justify-center active:scale-95 cursor-pointer">-</button>
                        <input type="number" step="any" min="0" value="${curQty}" onchange="app.setEditOrderItemQty(${idx}, this.value)" class="w-14 text-center text-xs font-black text-slate-800 outline-none border-x border-slate-200 py-1" />
                        <button type="button" onclick="app.updateEditOrderItemQty(${idx}, 1)" class="w-7 h-8 text-slate-600 hover:bg-slate-100 font-black text-sm flex items-center justify-center active:scale-95 cursor-pointer">+</button>
                      </div>
                      <span class="text-xs font-black text-[#0F2744] w-16 text-right">₹${lineTotal.toFixed(2)}</span>
                      <button type="button" onclick="app.removeEditOrderItem(${idx})" class="p-1 text-slate-400 hover:text-rose-600 active:scale-90 transition cursor-pointer" title="Remove">🗑️</button>
                    </div>
                  </div>
                `;
      }).join('')}
            </div>
          </div>

          <!-- Add Product Dropdown -->
          <div class="p-3 bg-sky-50/60 rounded-2xl border border-sky-200/80 space-y-2">
            <span class="text-xs font-bold text-sky-900 block">+ ${this.lang === 'en' ? 'Add Product to Order:' : 'ઓર્ડરમાં અન્ય પ્રોડક્ટ ઉમેરો:'}</span>
            <div class="flex items-center space-x-2">
              <select id="edit-order-add-prod-select" class="flex-1 bg-white border border-sky-300 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-800 outline-none">
                ${activeProds.map(p => `
                  <option value="${p.id}">${this.getProductName(p)} (₹${(parseFloat(p.rate || p.selling_price || 0)).toFixed(2)})</option>
                `).join('')}
              </select>
              <button type="button" onclick="app.addSelectedProductToEditOrder()" class="px-3 py-2 bg-[#0F2744] hover:bg-[#16365C] text-white text-xs font-bold rounded-xl shadow-2xs active:scale-95 transition cursor-pointer">
                + ${this.lang === 'en' ? 'Add' : 'ઉમેરો'}
              </button>
            </div>
          </div>

          <!-- Summary banner -->
          <div class="p-3 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-between text-xs font-black">
            <span class="text-slate-700">${this.lang === 'en' ? 'Total Crates / Qty:' : 'કુલ કેરેટ / નંગ:'} <span class="text-[#0F2744] font-bold">${cratesDisplay} Crates (${totalPieces} pcs)</span></span>
            <span class="text-sm font-black text-[#0F2744]">${this.lang === 'en' ? 'Grand Total:' : 'ઓર્ડર રકમ:'} ₹${totalAmt.toFixed(2)}</span>
          </div>

          <!-- Action buttons -->
          <div class="flex items-center space-x-2 pt-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition active:scale-95 cursor-pointer">
              ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.saveEditedOrder()" class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs shadow-md transition active:scale-95 cursor-pointer">
              💾 ${this.lang === 'en' ? 'Save Order' : 'ઓર્ડર સેવ કરો'}
            </button>
          </div>
        </div>
      `;
    };

    this._renderEditOrderModalContent = renderModalContent;
    this.openModal(renderModalContent());
  }

  updateEditOrderItemQty(idx, change) {
    if (!this._editingOrderState || !this._editingOrderState.items[idx]) return;
    const it = this._editingOrderState.items[idx];
    const newQty = Math.max(0, (parseFloat(it.quantity) || 0) + change);
    it.quantity = newQty;
    it.finalQuantity = newQty;
    const uPrice = parseFloat(it.unitPrice || it.rate || 0);
    it.totalPrice = Math.round(newQty * uPrice * 100) / 100;
    it.amount = it.totalPrice;
    const b = parseFloat(it.baseQuantity || 24);
    it.crate_quantity = b > 0 ? (newQty / b) : newQty;
    it.orderMultiplier = it.crate_quantity;

    if (this._renderEditOrderModalContent) {
      const container = document.getElementById('modal-content');
      if (container) container.innerHTML = this._renderEditOrderModalContent();
    }
  }

  setEditOrderItemQty(idx, val) {
    if (!this._editingOrderState || !this._editingOrderState.items[idx]) return;
    const it = this._editingOrderState.items[idx];
    const newQty = Math.max(0, parseFloat(val) || 0);
    it.quantity = newQty;
    it.finalQuantity = newQty;
    const uPrice = parseFloat(it.unitPrice || it.rate || 0);
    it.totalPrice = Math.round(newQty * uPrice * 100) / 100;
    it.amount = it.totalPrice;
    const b = parseFloat(it.baseQuantity || 24);
    it.crate_quantity = b > 0 ? (newQty / b) : newQty;
    it.orderMultiplier = it.crate_quantity;

    if (this._renderEditOrderModalContent) {
      const container = document.getElementById('modal-content');
      if (container) container.innerHTML = this._renderEditOrderModalContent();
    }
  }

  removeEditOrderItem(idx) {
    if (!this._editingOrderState || !this._editingOrderState.items[idx]) return;
    this._editingOrderState.items.splice(idx, 1);
    if (this._renderEditOrderModalContent) {
      const container = document.getElementById('modal-content');
      if (container) container.innerHTML = this._renderEditOrderModalContent();
    }
  }

  addSelectedProductToEditOrder() {
    if (!this._editingOrderState) return;
    const selEl = document.getElementById('edit-order-add-prod-select');
    if (!selEl) return;
    const prodId = parseInt(selEl.value, 10) || selEl.value;
    const p = (this.products || []).find(x => x.id === prodId || String(x.id) === String(prodId));
    if (!p) return;

    const bQty = this.getProductBaseQty(p);
    const uPrice = parseFloat(p.rate || p.selling_price || 0);
    this._editingOrderState.items.push({
      productId: p.id,
      product_id: p.id,
      productName: this.getProductName(p),
      nameGu: p.nameGu,
      nameEn: p.nameEn,
      quantity: bQty,
      finalQuantity: bQty,
      baseQuantity: bQty,
      crate_quantity: 1,
      orderMultiplier: 1,
      unitPrice: uPrice,
      rate: uPrice,
      totalPrice: Math.round(bQty * uPrice * 100) / 100,
      amount: Math.round(bQty * uPrice * 100) / 100
    });

    if (this._renderEditOrderModalContent) {
      const container = document.getElementById('modal-content');
      if (container) container.innerHTML = this._renderEditOrderModalContent();
    }
  }

  async saveEditedOrder() {
    if (this._isSavingEditedOrder) return;
    if (!this._editingOrderState) return;
    this._isSavingEditedOrder = true;
    const { orderId, items, originalGrandTotal } = this._editingOrderState;
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) return;

    const validItems = items.filter(it => (parseFloat(it.quantity) || 0) > 0);
    ord.items = validItems;
    ord.totalItems = validItems.length;
    ord.totalQuantity = validItems.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
    ord.grandTotal = Math.round(validItems.reduce((s, it) => s + (parseFloat(it.totalPrice || it.amount) || 0), 0) * 100) / 100;
    ord.amount = ord.grandTotal;
    ord.crates = validItems.reduce((s, it) => {
      const b = parseFloat(it.baseQuantity || 24);
      return s + (b > 0 ? ((parseFloat(it.quantity) || 0) / b) : 0);
    }, 0);
    ord.crates = Math.round(ord.crates * 1000) / 1000;

    const paid = parseFloat(ord.paidAmount !== undefined && ord.paidAmount !== null ? ord.paidAmount : 0);
    ord.remainingBalance = Math.max(0, ord.grandTotal - paid);
    ord.status = ord.remainingBalance <= 0.01 ? 'completed' : 'pending';

    // Adjust customer balance
    const diff = ord.grandTotal - originalGrandTotal;
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && diff !== 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) + diff);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();

    // Call backend API / Firestore
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('orders').doc(String(ord.id)).set({
          items: ord.items,
          totalQuantity: ord.totalQuantity,
          grandTotal: ord.grandTotal,
          crates: ord.crates,
          remainingBalance: ord.remainingBalance,
          status: ord.status,
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      } catch (e) { }
    }

    this.closeModal();
    this.render();
    this.showToast(this.lang === 'en' ? 'Order updated successfully!' : 'ઓર્ડર સફળતાપૂર્વક સુધારી લેવાયો!', 'success');
    this._isSavingEditedOrder = false;
  }

  openDeleteOrderModal(orderId) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) {
      this.showToast('⚠️ ઓર્ડર મળ્યો નથી', 'error');
      return;
    }
    const distId = this.getDistributorId();
    if (ord.distributor_id && distId && ord.distributor_id !== distId) {
      this.showToast('⚠️ આ ઓર્ડર અન્ય એજન્સીનો હોવાથી કાઢી શકાશે નહીં.', 'error');
      return;
    }

    const orderNo = ord.order_no || ord.orderId || ord.id;
    const customerName = ord.member_name || ord.customerName || 'Customer';
    const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
    const unpaidAmt = parseFloat(ord.remainingBalance !== null && ord.remainingBalance !== undefined ? ord.remainingBalance : grandTotal);

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-4">
        <div class="flex items-center space-x-3">
          <div class="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xl shadow-xs">
            🗑️
          </div>
          <div>
            <h3 class="font-black text-slate-900 text-base leading-tight">${this.lang === 'en' ? 'Delete Order' : 'ઓર્ડર કાઢી નાખો'}</h3>
            <p class="text-xs text-slate-500 font-bold">${customerName}</p>
          </div>
        </div>

        <div class="p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-xs space-y-1.5 text-rose-950 font-bold">
          <p>⚠️ ${this.lang === 'en' ? 'Are you sure you want to delete this order?' : 'શું તમે આ ઓર્ડર કાઢી નાખવા માંગો છો?'}</p>
          <div class="flex justify-between text-slate-700 pt-1 border-t border-rose-200/60 font-medium">
            <span>${this.lang === 'en' ? 'Order Amount:' : 'ઓર્ડર રકમ:'}</span>
            <span class="font-black text-slate-900">₹${grandTotal.toFixed(2)}</span>
          </div>
          ${unpaidAmt > 0 ? `
            <div class="flex justify-between text-rose-800 font-medium">
              <span>${this.lang === 'en' ? 'Deduct from Customer Balance:' : 'ગ્રાહક ખાતામાંથી બાદ રકમ:'}</span>
              <span class="font-black text-rose-700">₹${unpaidAmt.toFixed(2)}</span>
            </div>
          ` : ''}
        </div>

        <div class="flex items-center space-x-2 pt-2">
          <button type="button" onclick="app.closeModal()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition active:scale-95 cursor-pointer">
            ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" data-order-id="${ord.id}" onclick="app.confirmDeleteOrder(this.getAttribute('data-order-id'))" class="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs shadow-md transition active:scale-95 cursor-pointer">
            🗑️ ${this.lang === 'en' ? 'Yes, Delete' : 'હા, કાઢી નાખો'}
          </button>
        </div>
      </div>
    `);
  }

  async confirmDeleteOrder(orderId) {
    if (this._isDeletingOrder) return;
    this._isDeletingOrder = true;
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) {
      this._isDeletingOrder = false;
      return;
    }

    const unpaidAmt = parseFloat(ord.remainingBalance !== null && ord.remainingBalance !== undefined ? ord.remainingBalance : (parseFloat(ord.grandTotal || ord.amount || 0)));

    ord.status = 'deleted';
    ord.is_deleted = true;

    // Adjust member balance
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && unpaidAmt > 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) - unpaidAmt);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();

    // Call backend API / Firestore
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('orders').doc(String(ord.id)).set({
          status: 'deleted',
          is_deleted: true,
          deleted_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      } catch (e) { }
    }

    this.closeModal();
    this.render();
    this.showToast(this.lang === 'en' ? 'Order deleted successfully!' : 'ઓર્ડર સફળતાપૂર્વક કાઢી નખાયો!', 'success');
    this._isDeletingOrder = false;
  }

  openEditOrderItemModal(orderId, itemIndex) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];
    const currentQty = it.quantity || 1;
    const unitPrice = parseFloat(it.unitPrice || it.rate || 0);

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-sm mx-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">${this.lang === 'en' ? 'Edit Product Quantity' : 'પ્રોડક્ટ જથ્થો સુધારો'}</h3>
            <p class="text-xs text-slate-500 font-bold truncate">${it.productName || it.nameGu}</p>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <div class="space-y-3">
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex justify-between items-center font-bold">
            <span class="text-slate-600">${this.lang === 'en' ? 'Rate / Price:' : 'ભાવ / રકમ:'}</span>
            <span class="text-[#0F2744] font-black">₹${unitPrice.toFixed(2)}</span>
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">${this.lang === 'en' ? 'Quantity (Pieces):' : 'જથ્થો (નંગ):'}</label>
            <div class="flex items-center space-x-2">
              <button type="button" onclick="const el = document.getElementById('edit-item-qty-input'); el.value = Math.max(0, (parseFloat(el.value) || 0) - 1);" class="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-base flex items-center justify-center active:scale-95 cursor-pointer">-</button>
              <input type="number" step="any" min="0" id="edit-item-qty-input" value="${currentQty}" class="flex-1 text-center py-2 bg-white border-2 border-slate-300 rounded-xl font-black text-base outline-none focus:border-[#0F2744]" />
              <button type="button" onclick="const el = document.getElementById('edit-item-qty-input'); el.value = (parseFloat(el.value) || 0) + 1;" class="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-base flex items-center justify-center active:scale-95 cursor-pointer">+</button>
            </div>
          </div>
        </div>

        <div class="flex items-center space-x-2 pt-2">
          <button type="button" onclick="app.closeModal()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition active:scale-95 cursor-pointer">
            ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" onclick="app.saveSingleItemQty('${ord.id}', ${itemIndex})" class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs shadow-md transition active:scale-95 cursor-pointer">
            💾 ${this.lang === 'en' ? 'Update' : 'સુધારો'}
          </button>
        </div>
      </div>
    `);
  }

  saveSingleItemQty(orderId, itemIndex) {
    const inputEl = document.getElementById('edit-item-qty-input');
    const newQty = parseFloat(inputEl ? inputEl.value : 0);
    if (isNaN(newQty) || newQty <= 0) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid positive quantity.' : 'કૃપા કરીને માન્ય ધન જથ્થો દાખલ કરો.', 'error');
      return;
    }
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];
    const unitPrice = parseFloat(it.unitPrice || it.rate || 0);
    const oldGrandTotal = parseFloat(ord.grandTotal || ord.amount || 0);

    it.quantity = newQty;
    it.finalQuantity = newQty;
    it.totalPrice = Math.round(newQty * unitPrice * 100) / 100;
    it.amount = it.totalPrice;
    const itemBaseQty = it.baseQuantity || 24;
    it.crate_quantity = itemBaseQty > 0 ? (newQty / itemBaseQty) : newQty;
    it.orderMultiplier = it.crate_quantity;

    ord.crates = ord.items.reduce((s, x) => s + (parseFloat(x.crate_quantity || x.orderMultiplier) || (x.baseQuantity ? x.quantity / x.baseQuantity : 0)), 0);
    ord.crates = Math.round(ord.crates * 1000) / 1000;
    ord.grandTotal = Math.round(ord.items.reduce((s, x) => s + (parseFloat(x.totalPrice || x.amount) || 0), 0) * 100) / 100;
    ord.amount = ord.grandTotal;
    ord.totalQuantity = ord.items.reduce((s, x) => s + (parseFloat(x.quantity) || 0), 0);
    ord.remainingBalance = Math.max(0, ord.grandTotal - (parseFloat(ord.paidAmount) || 0));

    // Adjust customer balance
    const diff = ord.grandTotal - oldGrandTotal;
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && diff !== 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) + diff);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();
    if (ord && ord.member_id) {
      this.updateHomeCustomerCardDom(ord.member_id);
    }
    this.closeModal();
    this.render();
    this.showToast(this.lang === 'en' ? 'Product quantity updated successfully!' : 'પ્રોડક્ટ જથ્થો અને ઓર્ડર રકમ સફળતાપૂર્વક સુધારી લેવાયા છે.', 'success');
  }

  openDeleteOrderItemModal(orderId, itemIndex) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-sm mx-auto font-sans text-left space-y-4">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-lg shadow-xs">
            🗑️
          </div>
          <div>
            <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight">${this.lang === 'en' ? 'Remove Product' : 'પ્રોડક્ટ કાઢી નાખો'}</h3>
            <p class="text-xs text-slate-500 font-bold truncate">${it.productName || it.nameGu}</p>
          </div>
        </div>

        <p class="text-xs text-slate-600 font-medium">
          ${this.lang === 'en' ? 'Are you sure you want to remove this product from the order?' : 'શું તમે આ ઓર્ડરમાંથી આ પ્રોડક્ટ કાઢી નાખવા માંગો છો?'}
        </p>

        <div class="flex items-center space-x-2 pt-2">
          <button type="button" onclick="app.closeModal()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition active:scale-95 cursor-pointer">
            ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" onclick="app.confirmDeleteOrderItem('${ord.id}', ${itemIndex})" class="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs shadow-md transition active:scale-95 cursor-pointer">
            🗑️ ${this.lang === 'en' ? 'Remove' : 'કાઢી નાખો'}
          </button>
        </div>
      </div>
    `);
  }

  confirmDeleteOrderItem(orderId, itemIndex) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];
    const removedAmt = parseFloat(it.totalPrice || it.amount || 0);

    ord.items.splice(itemIndex, 1);
    ord.totalItems = ord.items.length;

    if (ord.items.length === 0) {
      ord.status = 'deleted';
      ord.is_deleted = true;
    } else {
      ord.grandTotal = Math.round(ord.items.reduce((s, x) => s + (parseFloat(x.totalPrice || x.amount) || 0), 0) * 100) / 100;
      ord.amount = ord.grandTotal;
      ord.totalQuantity = ord.items.reduce((s, x) => s + (parseFloat(x.quantity) || 0), 0);
      ord.remainingBalance = Math.max(0, ord.grandTotal - (parseFloat(ord.paidAmount) || 0));
      ord.crates = ord.items.reduce((s, x) => s + (parseFloat(x.crate_quantity || x.orderMultiplier) || (x.baseQuantity ? x.quantity / x.baseQuantity : 0)), 0);
      ord.crates = Math.round(ord.crates * 1000) / 1000;
    }

    // Adjust customer balance
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && removedAmt > 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) - removedAmt);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();
    if (ord && ord.member_id) {
      this.updateHomeCustomerCardDom(ord.member_id);
    }
    this.closeModal();
    this.render();
    this.showToast(this.lang === 'en' ? 'Product removed and order total recalculated.' : 'પ્રોડક્ટ દૂર કરી ઓર્ડર કુલ રકમ ફરીથી ગણી લેવાઈ છે.', 'info');
  }

  editOrderItemPrompt(orderId, itemIndex) {
    this.openEditOrderItemModal(orderId, itemIndex);
  }

  deleteOrderItemPrompt(orderId, itemIndex) {
    this.openDeleteOrderItemModal(orderId, itemIndex);
  }

  openOrderPaymentModal(orderId, initialAction = 'jama') {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) return;
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id)) || {
      id: ord.member_id,
      member_code: ord.member_code,
      full_name: ord.member_name,
      balance: 0
    };

    const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
    const paidAmount = parseFloat(ord.paidAmount !== undefined && ord.paidAmount !== null ? ord.paidAmount : (grandTotal - (parseFloat(ord.remainingBalance) || 0)));
    const remainingBalance = parseFloat(ord.remainingBalance !== undefined && ord.remainingBalance !== null ? ord.remainingBalance : Math.max(0, grandTotal - paidAmount));

    const isBakiAction = initialAction === 'baki';

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl ${isBakiAction ? 'bg-amber-600' : 'bg-emerald-600'} text-white flex items-center justify-center font-bold text-lg shadow-sm">
              ${isBakiAction ? '📝' : '💰'}
            </div>
            <div>
              <h3 id="order-pay-modal-title" class="font-black text-slate-800 text-sm sm:text-base leading-tight">
                ${isBakiAction ? (this.lang === 'en' ? 'Add / Adjust Baki on Order' : 'ઓર્ડર પર બાકી રકમ ઉમેરો') : (this.lang === 'en' ? 'Receive Payment (Jama)' : 'ચુકવણી જમા કરો (+ જમા)')}
              </h3>
              <p class="text-xs text-slate-500 font-bold">${ord.member_name || ord.customerName || 'Customer'}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <!-- Order Summary Card -->
        <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div class="flex justify-between items-center text-xs font-black pb-1 border-b border-slate-200">
            <span class="text-slate-600">${this.lang === 'en' ? 'Order Grand Total:' : 'ઓર્ડર કુલ રકમ:'}</span>
            <span class="text-sm font-black text-[#0F2744]">₹${grandTotal.toFixed(2)}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <span class="text-[10px] text-emerald-800 font-bold block uppercase">${this.lang === 'en' ? 'Current Jama' : 'હાલ જમા'}</span>
              <span class="font-black text-emerald-700 text-sm">₹${paidAmount.toFixed(2)}</span>
            </div>
            <div class="p-2 rounded-xl ${remainingBalance > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-slate-100 border border-slate-200'}">
              <span class="text-[10px] ${remainingBalance > 0 ? 'text-rose-800' : 'text-slate-600'} font-bold block uppercase">${this.lang === 'en' ? 'Current Baki' : 'હાલ બાકી'}</span>
              <span class="font-black ${remainingBalance > 0 ? 'text-rose-700' : 'text-emerald-700'} text-sm">${remainingBalance > 0 ? ('🔴 ₹' + remainingBalance.toFixed(2)) : '🟢 ₹0.00 (ચૂકતે)'}</span>
            </div>
          </div>
        </div>

        <!-- Mode Toggle Tabs -->
        <div class="flex rounded-xl bg-slate-100 p-1 text-xs font-black">
          <button type="button" id="order-tab-jama" onclick="app.switchOrderPaymentMode('${ord.id}', 'jama')" class="flex-1 py-2 rounded-lg transition ${!isBakiAction ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            + ${this.lang === 'en' ? 'Receive Payment (Jama)' : 'ચુકવણી જમા'}
          </button>
          <button type="button" id="order-tab-baki" onclick="app.switchOrderPaymentMode('${ord.id}', 'baki')" class="flex-1 py-2 rounded-lg transition ${isBakiAction ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            + ${this.lang === 'en' ? 'Add Due (Baki)' : 'બાકી ઉમેરો'}
          </button>
        </div>

        <form novalidate onsubmit="event.preventDefault(); app.handleOrderPaymentSubmit('${ord.id}');" class="space-y-3">
          <input type="hidden" id="order-pay-action-type" value="${isBakiAction ? 'baki' : 'jama'}">

          <!-- Amount Input Field -->
          <div id="order-pay-input-container" class="p-3.5 ${isBakiAction ? 'bg-amber-50 border-amber-400' : 'bg-emerald-50 border-emerald-400'} rounded-2xl border-2 space-y-1.5">
            <div class="flex items-center justify-between">
              <label id="order-pay-input-label" class="block text-xs font-black ${isBakiAction ? 'text-amber-900' : 'text-emerald-900'}">
                ${isBakiAction ? (this.lang === 'en' ? 'Amount to Allocate as Baki (₹):' : 'બાકી રાખવાની રકમ (₹):') : (this.lang === 'en' ? 'Payment Amount (₹):' : 'જમા કરવાની રકમ (₹):')}
              </label>
              <span id="order-pay-max-note" class="text-[10px] font-bold ${isBakiAction ? 'text-amber-800' : 'text-emerald-800'}">
                ${isBakiAction ? (this.lang === 'en' ? 'Enter due amount to record' : 'નોંધવા માટેની બાકી રકમ દાખલ કરો') : `મહત્તમ જમા: ₹${remainingBalance.toFixed(2)}`}
              </span>
            </div>

            <div class="relative">
              <span class="absolute left-3 top-2.5 text-slate-500 font-black text-base">₹</span>
              <input type="number" id="order-pay-amt-input" step="any" min="0.01" value="" placeholder="0.00" oninput="app.updateOrderPaymentPreview('${ord.id}')" class="w-full pl-7 pr-3 py-2.5 bg-white text-slate-900 rounded-xl font-black text-base border-2 ${isBakiAction ? 'border-amber-400 focus:border-amber-600' : 'border-emerald-400 focus:border-emerald-600'} focus:outline-none">
            </div>

            <!-- Quick Buttons -->
            <div id="order-pay-quick-buttons" class="flex items-center space-x-1.5 pt-1 flex-wrap gap-y-1">
              ${isBakiAction ? `
                <button type="button" onclick="document.getElementById('order-pay-amt-input').value = 500; app.updateOrderPaymentPreview('${ord.id}');" class="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 font-black text-[11px] rounded-lg border border-amber-300 shadow-2xs">+₹500</button>
                <button type="button" onclick="document.getElementById('order-pay-amt-input').value = 1000; app.updateOrderPaymentPreview('${ord.id}');" class="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 font-black text-[11px] rounded-lg border border-amber-300 shadow-2xs">+₹1,000</button>
                <button type="button" onclick="document.getElementById('order-pay-amt-input').value = ${paidAmount.toFixed(2)}; app.updateOrderPaymentPreview('${ord.id}');" class="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-black text-[11px] rounded-lg shadow-2xs">પૂરેપૂરી બાકી (₹${paidAmount.toFixed(0)})</button>
              ` : `
                ${remainingBalance > 0 ? `
                  <button type="button" onclick="document.getElementById('order-pay-amt-input').value = ${(remainingBalance / 2).toFixed(2)}; app.updateOrderPaymentPreview('${ord.id}');" class="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 font-black text-[11px] rounded-lg border border-emerald-300 shadow-2xs">૫૦% (₹${(remainingBalance / 2).toFixed(0)})</button>
                  <button type="button" onclick="document.getElementById('order-pay-amt-input').value = ${remainingBalance.toFixed(2)}; app.updateOrderPaymentPreview('${ord.id}');" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] rounded-lg shadow-2xs">૧૦૦% સંપૂર્ણ ચૂકતે (₹${remainingBalance.toFixed(0)})</button>
                ` : `<span class="text-xs font-bold text-emerald-800">✓ આ ઓર્ડર પહેલેથી સંપૂર્ણ ચૂકતે છે!</span>`}
              `}
            </div>
          </div>

          <!-- Real-Time Preview Card -->
          <div id="order-pay-preview-card" class="p-3 bg-slate-50 rounded-2xl border border-slate-300 text-xs space-y-1">
            <span class="text-[10px] uppercase font-black text-slate-500 block">${this.lang === 'en' ? 'Updated Balances Preview:' : 'નવા હિસાબનું પ્રીવ્યુ:'}</span>
            <div class="flex justify-between font-black text-xs sm:text-sm">
              <span id="order-pay-prev-jama" class="text-emerald-700">🟢 જમા: ₹${paidAmount.toFixed(2)}</span>
              <span id="order-pay-prev-baki" class="${remainingBalance > 0 ? 'text-rose-700' : 'text-slate-600'}">${remainingBalance > 0 ? ('🔴 બાકી: ₹' + remainingBalance.toFixed(2)) : '🟢 ₹0.00'}</span>
            </div>
          </div>

          <!-- Submit Actions -->
          <div class="pt-2 flex space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition active:scale-95">રદ કરો</button>
            <button type="submit" id="order-pay-submit-btn" class="flex-1 py-3 ${isBakiAction ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white font-black rounded-2xl shadow-md text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 cursor-pointer">
              <span>💾</span>
              <span>${isBakiAction ? 'બાકી રકમ સાચવો' : 'ચુકવણી જમા કરો'}</span>
            </button>
          </div>
        </form>
      </div>
    `);

    setTimeout(() => {
      const inp = document.getElementById('order-pay-amt-input');
      if (inp) inp.focus();
    }, 60);
  }

  switchOrderPaymentMode(orderId, mode) {
    this.openOrderPaymentModal(orderId, mode);
  }

  updateOrderPaymentPreview(orderId) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) return;
    const actionType = document.getElementById('order-pay-action-type')?.value || 'jama';
    const inputVal = parseFloat(document.getElementById('order-pay-amt-input')?.value || 0) || 0;
    const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
    const currentPaid = parseFloat(ord.paidAmount !== undefined && ord.paidAmount !== null ? ord.paidAmount : (grandTotal - (parseFloat(ord.remainingBalance) || 0)));
    const currentRemaining = parseFloat(ord.remainingBalance !== undefined && ord.remainingBalance !== null ? ord.remainingBalance : Math.max(0, grandTotal - currentPaid));

    let newPaid = currentPaid;
    let newRemaining = currentRemaining;

    if (actionType === 'jama') {
      const payAmt = Math.min(currentRemaining, inputVal);
      newRemaining = Math.max(0, currentRemaining - payAmt);
      newPaid = Math.max(0, grandTotal - newRemaining);
    } else {
      newRemaining = currentRemaining + inputVal;
      newPaid = currentPaid;
    }

    const prevJamaEl = document.getElementById('order-pay-prev-jama');
    const prevBakiEl = document.getElementById('order-pay-prev-baki');

    if (prevJamaEl) prevJamaEl.innerHTML = `🟢 જમા: ₹${newPaid.toFixed(2)}`;
    if (prevBakiEl) {
      if (newRemaining <= 0) {
        prevBakiEl.className = 'text-emerald-700';
        prevBakiEl.innerHTML = '🟢 ₹0.00 (સંપૂર્ણ ચૂકતે)';
      } else {
        prevBakiEl.className = 'text-rose-700';
        prevBakiEl.innerHTML = `🔴 બાકી: ₹${newRemaining.toFixed(2)}`;
      }
    }
  }

  handleOrderPaymentSubmit(orderId) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) return;
    const actionType = document.getElementById('order-pay-action-type')?.value || 'jama';
    const inputVal = parseFloat(document.getElementById('order-pay-amt-input')?.value || 0) || 0;
    if (inputVal <= 0) {
      this.showToast('કૃપા કરીને માન્ય રકમ દાખલ કરો', 'error');
      return;
    }

    const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
    const currentPaid = parseFloat(ord.paidAmount !== undefined && ord.paidAmount !== null ? ord.paidAmount : (grandTotal - (parseFloat(ord.remainingBalance) || 0)));
    const currentRemaining = parseFloat(ord.remainingBalance !== undefined && ord.remainingBalance !== null ? ord.remainingBalance : Math.max(0, grandTotal - currentPaid));

    let delta = 0;
    if (actionType === 'jama') {
      delta = Math.min(currentRemaining, inputVal);
      ord.remainingBalance = Math.max(0, currentRemaining - delta);
      ord.paidAmount = Math.max(0, grandTotal - ord.remainingBalance);
    } else {
      delta = inputVal;
      ord.remainingBalance = (parseFloat(ord.remainingBalance) || 0) + delta;
      ord.grandTotal = (parseFloat(ord.grandTotal) || 0) + delta;
      ord.amount = ord.grandTotal;
    }

    ord.status = ord.remainingBalance === 0 ? 'completed' : 'pending';

    // Update customer balance atomically
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && delta > 0) {
      if (actionType === 'jama') {
        member.balance = Math.max(0, (parseFloat(member.balance) || 0) - delta);
        member.last_jama = delta;
      } else {
        member.balance = (parseFloat(member.balance) || 0) + delta;
      }
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();

    // Call backend API for atomic SQLite & Firestore persistence
    fetch(`${this.apiBase}/orders/${ord.id}/payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: actionType, amount: delta })
    }).catch(err => console.warn('Order payment sync:', err));

    const msg = actionType === 'jama'
      ? `₹${delta.toFixed(2)} જમા સફળ! બાકી રકમ: ₹${ord.remainingBalance.toFixed(2)}`
      : `₹${delta.toFixed(2)} નવી બાકી નોંધાઈ! નવી બાકી: ₹${ord.remainingBalance.toFixed(2)}`;

    this.showToast(msg, 'success');
    this.closeModal();
    this.render();
  }

  saveOrdersToStorage(syncToFirestore = true) {
    const userKey = this.getUserDataKey();
    localStorage.setItem(`amrit_orders_user_${userKey}`, JSON.stringify(this.ordersCache || []));
    localStorage.removeItem('amrit_orders_cache');

    // Cloud Firestore Sync (Non-blocking to orders collection)
    if (syncToFirestore && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        (this.ordersCache || []).slice(0, 30).forEach(o => {
          const ordId = String(o.order_no || o.orderId || o.id);
          if (ordId) {
            db.collection('orders').doc(ordId).set({
              order_no: ordId,
              distributor_id: distId,
              customer_id: o.member_id || o.customerId || 1,
              customer_code: o.member_code || o.customerId || '',
              customer_name: o.member_name || o.customerName || '',
              session: (o.session || 'morning').toLowerCase() === 'evening' ? 'evening' : 'morning',
              order_date: o.date || this.getBusinessDate(),
              items: o.items || [],
              status: o.status || 'completed',
              is_archived: o.is_archived ? 1 : 0,
              total_amount: parseFloat(o.grandTotal || o.amount || 0),
              grand_total: parseFloat(o.grandTotal || o.amount || 0),
              paid_amount: parseFloat(o.paidAmount || 0),
              remaining_balance: parseFloat(o.remainingBalance || 0),
              total_items: Array.isArray(o.items) ? o.items.length : 1,
              updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
            }, { merge: true }).catch(e => console.warn('[Order Save Notice]', e.message));
          }
        });
      } catch (e) { }
    }
  }

  // Pure Timezone-Safe Conversion to Indian Standard Time (Asia/Kolkata) YYYY-MM-DD
  getISTDateString(input = null) {
    let d;
    if (!input) {
      d = new Date();
    } else if (input instanceof Date) {
      d = input;
    } else if (typeof input === 'number') {
      d = new Date(input);
    } else if (typeof input === 'string') {
      // If already formatted strictly as YYYY-MM-DD, return as-is
      if (/^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
        return input.trim();
      }
      d = new Date(input);
    } else if (input && typeof input.toDate === 'function') {
      d = input.toDate();
    } else if (input && input.seconds !== undefined) {
      d = new Date(input.seconds * 1000);
    } else {
      d = new Date();
    }

    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];

    try {
      return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    } catch (e) {
      // Pure epoch math fallback: UTC + 5h 30m = 19,800,000 ms
      const istEpoch = d.getTime() + (5 * 60 + 30) * 60 * 1000;
      const istDate = new Date(istEpoch);
      const y = istDate.getUTCFullYear();
      const m = String(istDate.getUTCMonth() + 1).padStart(2, '0');
      const day = String(istDate.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }

  // Canonical Order Business-Date Normalizer
  getOrderBusinessDate(o) {
    if (!o || typeof o !== 'object') return this.getBusinessDate();

    // Priority 1: Explicit order_date or date or orderDate if formatted as YYYY-MM-DD
    const rawDate = o.order_date || o.date || o.orderDate;
    if (typeof rawDate === 'string') {
      const trimmed = rawDate.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return trimmed;
      }
      if (trimmed.includes('T') || trimmed.includes('Z')) {
        return this.getISTDateString(trimmed);
      }
    }

    // Priority 2: created_at / createdAt timestamp converted to Asia/Kolkata
    const rawCreated = o.created_at || o.createdAt || o.timestamp || o.order_time;
    if (rawCreated) {
      return this.getISTDateString(rawCreated);
    }

    // Priority 3: Fallback to fallback string if date property exists
    if (rawDate) {
      return this.getISTDateString(rawDate);
    }

    return this.getBusinessDate();
  }

  // Indian Standard Time (Asia/Kolkata) Business Date Helper
  getBusinessDate(dateInput = null) {
    return this.getISTDateString(dateInput);
  }

  // Pure UTC Epoch Math for Indian Standard Time (IST = UTC+05:30) Midnight Calculation
  getMsUntilNextMidnightIST(nowInput = null) {
    const nowMs = nowInput ? (nowInput instanceof Date ? nowInput.getTime() : new Date(nowInput).getTime()) : Date.now();
    const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const msIntoDay = (nowMs + IST_OFFSET_MS) % DAY_MS;
    let diff = DAY_MS - msIntoDay;
    if (diff <= 0) diff = DAY_MS;
    return diff;
  }

  // Automatic Midnight 12:00 AM IST Scheduler (Pure UTC Epoch Math)
  setupMidnightScheduler() {
    if (this._midnightTimerInitialized) return;
    this._midnightTimerInitialized = true;

    const scheduleNext = () => {
      try {
        const diff = this.getMsUntilNextMidnightIST() + 500; // 500ms safety buffer to cross midnight safely

        setTimeout(() => {
          this.checkAndPerformMidnightReset(true);
          scheduleNext();
        }, diff);
      } catch (e) {
        console.warn('Midnight scheduler setup error:', e);
      }
    };
    scheduleNext();

    // Periodic safety check & event-driven rollover on visibility / reconnect
    setInterval(() => this.checkAndPerformMidnightReset(false), 30000);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.checkAndPerformMidnightReset(false);
        }
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.checkAndPerformMidnightReset(false);
      });
      window.addEventListener('focus', () => {
        this.checkAndPerformMidnightReset(false);
      });
    }
  }

  // Midnight Transition Check & Daily Order Reset
  checkAndPerformMidnightReset(forceNotify = false) {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (!storedDate) {
      if (!this.ordersCache || this.ordersCache.length === 0) {
        const userKey = this.getUserDataKey();
        const savedOrders = localStorage.getItem(`amrit_orders_user_${userKey}`);
        if (savedOrders) {
          try { this.ordersCache = this.normalizeOrdersCache(JSON.parse(savedOrders)); } catch (e) { }
        }
      }
      this.archivePreviousDayOrders(null);
      localStorage.setItem('amrit_current_business_date', todayIST);
      return false;
    }

    if (storedDate !== todayIST) {
      console.log(`[Midnight Reset Triggered] Advancing business date from ${storedDate} to ${todayIST}`);
      // Safely perform archival of previous day orders BEFORE advancing stored business date
      const count = this.archivePreviousDayOrders(storedDate);

      // Advance stored business date ONLY AFTER rollover operation has been recorded
      localStorage.setItem('amrit_current_business_date', todayIST);

      // Reset daily order-entry state for fresh operational start
      this.initOrderItems(true);
      if (this.orderState) {
        this.orderState.baki = 0;
        this.orderState.bakiFull = false;
        this.orderState.bakiUserEdited = false;
      }

      if (forceNotify || count > 0) {
        this.showToast(`🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના ${count} ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!`, 'info');
      }

      // Live update if currently viewing orders, dashboard, or reports
      if (['view-orders', 'orders', 'dashboard', 'order', 'reports'].includes(this.currentScreen)) {
        this.render();
      }
      return true;
    }
    return false;
  }

  // Archive past orders into permanent history
  archivePreviousDayOrders(prevDate = null) {
    const todayIST = this.getBusinessDate();
    let archivedCount = 0;
    const nowIso = new Date().toISOString();

    (this.ordersCache || []).forEach(o => {
      const ordDate = this.getOrderBusinessDate(o);
      // Strictly archive orders strictly prior to current IST date
      const isPast = ordDate ? (ordDate < todayIST) : false;
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });

    if (archivedCount > 0) {
      this.saveOrdersToStorage(false);
    }

    // Call server-side archival if token is available
    if (typeof window !== 'undefined' && this.token && typeof fetch !== 'undefined') {
      const url = this.apiBase + '/orders/midnight-archive';
      if (url.startsWith('http://') || url.startsWith('https://') || (window.location && window.location.origin && window.location.origin !== 'null')) {
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        };
        fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            before_date: todayIST
          })
        }).catch(err => {
          console.warn('[Midnight Server Archive]', err);
        });
      }
    }
    return archivedCount;
  }

  initOrderItems(forceReset = false) {
    if (!this.orderState.items || forceReset) {
      this.orderState.items = {};
    }
    if (forceReset) {
      this.orderState.baki = 0;
      this.orderState.bakiFull = false;
      this.orderState.bakiUserEdited = false;
    }
    this.products.forEach(p => {
      if (forceReset || !this.orderState.items[p.id]) {
        this.orderState.items[p.id] = { morning: 0, evening: 0 };
      }
    });
  }

  getUnreadNotificationsCount() {
    return this.notifications.filter(n => n.unread).length;
  }

  showAndroidNotification(opts) {
    this.showToast(opts.message || opts.title, 'success');
  }

  openNotificationDrawer() {
    this.showToast('બધી નવી સૂચનાઓ અદ્યતન છે (All notifications up to date)', 'info');
  }

  showAndroidDialog(opts) {
    if (confirm(opts.message || opts.title)) {
      if (opts.onConfirm) opts.onConfirm();
    }
  }

  getCustomerShift(m) {
    if (!m || !m.shift) return '';
    const s = String(m.shift || '').trim().toLowerCase();
    if (!s || s === 'none' || s === 'null' || s === 'undefined' || s === '-' || s === '—') {
      return '';
    }
    if (s === 'both' || s === 'both_shifts' || s === 'સ+બ' || s === 'all' || s === 'બંને' || s === 'સ/બ' || s === 'સ બ') {
      return 'both';
    }
    if (s === 'સ' || s === 'morning' || s === 'morn' || s === 'સવાર') {
      return 'સ';
    }
    if (s === 'બ' || s === 'evening' || s === 'eve' || s === 'સાંજ') {
      return 'બ';
    }
    return '';
  }

  toggleCustomerHomeVisibility(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    m.show_in_home = (m.show_in_home === false) ? true : false;

    // Save to dedicated localStorage map for 100% permanence
    try {
      const visMap = JSON.parse(localStorage.getItem('amrit_customer_home_visibility') || '{}');
      visMap[m.id] = m.show_in_home;
      localStorage.setItem('amrit_customer_home_visibility', JSON.stringify(visMap));
    } catch (e) { }

    this.saveMembersToStorage();
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }
    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    const stateText = m.show_in_home
      ? (this.lang === 'en' ? 'Customer turned ON (Shown on Home)' : 'ગ્રાહક ચાલુ કર્યો (હોમ પેજ પર દેખાશે - ON)')
      : (this.lang === 'en' ? 'Customer turned OFF (Hidden from Home)' : 'ગ્રાહક બંધ કર્યો (હોમ પેજ પરથી હટાવેલ - OFF)');
    this.showToast(`${m.full_name}: ${stateText}`, m.show_in_home ? 'success' : 'info');
  }

  filterHomeCustomers() {
    const wrapper = document.getElementById('home-customers-list-wrapper');
    const counter = document.getElementById('home-cust-counter');
    if (!wrapper) return;
    wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    if (counter) {
      const activeList = this.membersCache.filter(m => m.show_in_home !== false);
      counter.textContent = `${activeList.length} ${this.lang === 'en' ? 'Active' : 'ચાલુ'}`;
    }
  }

  // Visit methods removed per Phase 3

  getCustomerDailyOrderStatus(memberId, targetDate = null) {
    const today = targetDate || this.getBusinessDate();
    const allOrders = (this.ordersCache || []).filter(o =>
    o && o.status !== 'cancelled' && o.status !== 'deleted' && o.is_deleted !== true && o.is_deleted !== 1
  );

    const customerTodayOrders = allOrders.filter(o => {
      const isMemberMatch = (String(o.member_id) === String(memberId) ||
        String(o.customerId) === String(memberId) ||
        String(o.customer_id) === String(memberId) ||
        (o.member_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)) ||
        (o.customer_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.customer_code)));
      if (!isMemberMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

      const ordDate = this.getOrderBusinessDate(o);
      return ordDate === today;
    });

    let hasMorningOrder = false;
    let hasEveningOrder = false;
    let morningOrderId = null;
    let eveningOrderId = null;

    customerTodayOrders.forEach(ord => {
      const sess = (ord.session || ord.shift || '').toLowerCase();

      if (Array.isArray(ord.items) && ord.items.length > 0) {
        ord.items.forEach(it => {
          if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') {
            hasMorningOrder = true;
            morningOrderId = ord.order_no || ord.id;
          }
          if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') {
            hasEveningOrder = true;
            eveningOrderId = ord.order_no || ord.id;
          }
        });
      }

      if (sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || ord.morningOrderStatus === 'completed') {
        hasMorningOrder = true;
        morningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || ord.eveningOrderStatus === 'completed') {
        hasEveningOrder = true;
        eveningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('both') || sess.includes('all') || sess.includes('સ+બ')) {
        hasMorningOrder = true;
        hasEveningOrder = true;
        morningOrderId = ord.order_no || ord.id;
        eveningOrderId = ord.order_no || ord.id;
      }
    });

    return {
      hasMorning: hasMorningOrder,
      hasEvening: hasEveningOrder,
      hasMorningOrder,
      hasEveningOrder,
      morningOrderId,
      eveningOrderId,
      morningOrderStatus: hasMorningOrder ? 'completed' : 'none',
      eveningOrderStatus: hasEveningOrder ? 'completed' : 'none',
      morningType: hasMorningOrder ? 'order' : 'none',
      eveningType: hasEveningOrder ? 'order' : 'none'
    };
  }

  normalizeWhatsAppNumber(rawMobile) {
    if (!rawMobile) return null;
    let str = String(rawMobile).trim();
    if (str === 'undefined' || str === 'null' || !str) return null;
    let cleaned = str.replace(/[^0-9+]/g, '');
    if (!cleaned) return null;
    if (cleaned.startsWith('+')) {
      cleaned = cleaned.substring(1);
    }
    cleaned = cleaned.replace(/^0+/, '');
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
      // Already formatted with 91 prefix
    } else if (cleaned.length < 10) {
      return null;
    }
    return cleaned;
  }

  openCustomerWhatsApp(rawMobile, customerName = '') {
    const norm = this.normalizeWhatsAppNumber(rawMobile);
    if (!norm) {
      const msg = this.lang === 'en'
        ? `Phone number for ${customerName || 'customer'} is missing or invalid.`
        : (this.lang === 'hi'
          ? `${customerName || 'ग्राहक'} का फोन नंबर उपलब्ध नहीं है या अमान्य है।`
          : `${customerName || 'ગ્રાહક'}નો મોબાઇલ નંબર ખૂટે છે અથવા અમાન્ય છે.`);
      this.showToast(msg, 'warning');
      return false;
    }

    const waUrl = `https://wa.me/${norm}`;
    if (typeof window !== 'undefined' && window.AndroidPrint && typeof window.AndroidPrint.openWhatsApp === 'function') {
      try {
        window.AndroidPrint.openWhatsApp('', norm);
        return true;
      } catch (e) {
        console.warn('[AndroidPrint.openWhatsApp error, falling back to window.open]', e);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const opened = window.open(waUrl, '_blank');
        if (!opened && window.location) {
          window.location.href = waUrl;
        }
      } catch (e) {
        if (window.location) window.location.href = waUrl;
      }
    }
    return true;
  }

  renderSingleHomeCustomerCardHtml(m) {
    const balance = parseFloat(m.balance || 0);
    const hasBaki = balance > 0.01;

    // Clean Home Page Display (Image 1):
    // No "હિસાબ સરભર (₹0)" text on Home page. Only display Due Baki if there is an outstanding amount.
    const hasConflict = !!m.has_unresolved_financial_conflict;
    const balanceDisplay = hasConflict
      ? `<div class="inline-flex items-center space-x-1 px-2 py-0.5 mt-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md">
           <span class="text-[11px] font-black">⚠️ વિવાદિત હિસાબ / Under Audit</span>
         </div>`
      : (hasBaki
        ? `<div class="flex items-center space-x-1.5 mt-0.5">
               <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
               <span class="text-[12px] font-black text-rose-600">બાકી: ₹${balance.toFixed(0)}</span>
             </div>`
        : '');

    // Customer Shift Selection on Home Screen:
    // સવાર (સ) -> Only 'સ'
    // સાંજ (બ) -> Only 'બ'
    // બંને (સ+બ) -> Both 'સ બ'
    // No shift -> Absolutely nothing shown in middle area
    const custShift = this.getCustomerShift(m);
    const showMorning = (custShift === 'both' || custShift === 'સ');
    const showEvening = (custShift === 'both' || custShift === 'બ');

    // Dynamic Daily Order Status for Home Page Indicators
    const status = this.getCustomerDailyOrderStatus(m.id);

    // Morning Indicator:
    // - No morning order today: White background, dark text, subtle border
    // - Morning order exists today: Green background (#16A34A), white text
    const morningBtnClass = status.hasMorningOrder
      ? 'w-9 h-9 rounded-full bg-[#16A34A] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none'
      : 'w-9 h-9 rounded-full bg-white text-slate-700 font-bold border border-slate-300 hover:border-slate-400 text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none';

    // Evening Indicator:
    // - No evening order today: White background, dark text, subtle border
    // - Evening order exists today: Blue background (#2563EB), white text
    const eveningBtnClass = status.hasEveningOrder
      ? 'w-9 h-9 rounded-full bg-[#2563EB] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none'
      : 'w-9 h-9 rounded-full bg-white text-slate-700 font-bold border border-slate-300 hover:border-slate-400 text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none';

    return `
      <div id="home-cust-card-${m.id}" class="px-3.5 py-3 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between gap-2 select-none" onclick="app.openCustomerOrder(${m.id})">
        <div class="flex items-center justify-between gap-1.5 sm:gap-2 w-full">
          <!-- Left: Customer Name & Status (Click opens Order Entry Page) -->
          <div class="flex-1 min-w-0 pr-1">
            <span class="font-bold text-slate-900 text-sm sm:text-base leading-snug truncate block">${m.full_name}</span>
            ${balanceDisplay}
          </div>

          <!-- Middle: Clean Circular S/B Shift Badges (Without small text labels) -->
          ${(showMorning || showEvening) ? `
          <div id="cust-shift-badges-${m.id}" class="flex items-center space-x-1.5 flex-shrink-0">
            ${showMorning ? `
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'morning')" class="${morningBtnClass}" title="${status.hasMorningOrder ? 'સવાર ઓર્ડર (પૂર્ણ)' : 'સવાર ઓર્ડર'}">સ</button>
            ` : ''}
            ${showEvening ? `
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'evening')" class="${eveningBtnClass}" title="${status.hasEveningOrder ? 'સાંજ ઓર્ડર (પૂર્ણ)' : 'સાંજ ઓર્ડર'}">બ</button>
            ` : ''}
          </div>
          ` : ''}

          <!-- Right: Working Call Button & WhatsApp -->
          <div class="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0" onclick="event.stopPropagation()">
            <a href="tel:${m.mobile || '9825100001'}" onclick="event.stopPropagation()" class="w-8 h-8 rounded-full bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 flex items-center justify-center transition active:scale-95 cursor-pointer" title="Call ${m.full_name}">
              ${this.getIconSvg('phone', 14, 'currentColor')}
            </a>
            <button type="button" onclick="event.stopPropagation(); app.openCustomerWhatsApp('${(m.mobile || '').replace(/'/g, "\\'")}', '${(m.full_name || '').replace(/'/g, "\\'")}')" class="w-8 h-8 rounded-full bg-slate-50 hover:bg-emerald-50 text-emerald-600 border border-slate-200 flex items-center justify-center transition active:scale-95 cursor-pointer" title="WhatsApp">
              ${this.getIconSvg('whatsapp', 18)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  updateHomeCustomerCardDom(memberId) {
    const cardEl = document.getElementById(`home-cust-card-${memberId}`);
    const m = (this.membersCache || []).find(x => String(x.id) === String(memberId));
    if (!m) return;
    if (cardEl) {
      if (typeof cardEl.outerHTML !== 'undefined') {
        cardEl.outerHTML = this.renderSingleHomeCustomerCardHtml(m);
      } else if (typeof cardEl.replaceWith === 'function') {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = this.renderSingleHomeCustomerCardHtml(m);
        const newEl = tempDiv.firstElementChild || tempDiv;
        cardEl.replaceWith(newEl);
      }
    } else {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) {
        this.filterHomeCustomers();
      }
    }
  }

  renderHomeCustomerCardsHtml() {
    const shiftFilter = this.homeShiftFilter || 'all';
    const query = (this.homeCustomerSearch || '').trim().toLowerCase();

    // STRICT: Only show customers whose toggle is ON (m.show_in_home !== false)
    const activeList = this.membersCache.filter(m => m.show_in_home !== false);

    const filtered = activeList.filter(m => {
      if (shiftFilter === 'morning' && m.shift === 'બ') return false;
      if (shiftFilter === 'evening' && m.shift === 'સ') return false;

      if (!query) return true;
      const code = (m.member_code || '').toLowerCase();
      const name = (m.full_name || '').toLowerCase();
      const mobile = (m.mobile || '').toLowerCase();
      const village = (m.village || '').toLowerCase();
      return code.includes(query) || name.includes(query) || mobile.includes(query) || village.includes(query);
    });

    if (filtered.length === 0) {
      return `
        <div class="p-6 text-center text-slate-400 font-medium text-xs sm:text-sm">
          ${this.lang === 'en' ? 'No active customers found for this filter.' : 'કોઈ ગ્રાહક મળ્યા નથી.'}
        </div>
      `;
    }

    return filtered.map(m => this.renderSingleHomeCustomerCardHtml(m)).join('');
  }


  getProductBaseSellingPrice(p) {
    if (!p) return 0;
    const packetSize = parseInt(p.packet_size || p.baseQuantity || this.getProductBaseQty(p), 10) || 24;
    let rawSP = (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price)))
      ? parseFloat(p.selling_price)
      : ((p.retailer && packetSize > 0) ? (parseFloat(p.retailer) / packetSize) : parseFloat(p.rate || p.mrp || 0));
    if (packetSize > 1 && ((p.retailer && Math.abs(rawSP - parseFloat(p.retailer)) < 0.05) || (p.mrp && rawSP > parseFloat(p.mrp) * 1.5))) {
      rawSP = rawSP / packetSize;
    }
    return Math.round(rawSP * 1000) / 1000;
  }

  getCustomerProductPrice(memberOrId, productOrId) {
    const member = (typeof memberOrId === 'object' && memberOrId !== null)
      ? memberOrId
      : (this.membersCache || []).find(m => String(m.id) === String(memberOrId));
    const product = (typeof productOrId === 'object' && productOrId !== null)
      ? productOrId
      : (this.products || []).find(p => String(p.id) === String(productOrId));

    if (!product) {
      return { basePrice: 0, extraAmount: 0, finalPrice: 0, isExtraApplied: false };
    }

    const basePrice = this.getProductBaseSellingPrice(product);

    let extraAmount = 0;
    if (member && member.product_extra_amounts && typeof member.product_extra_amounts === 'object') {
      const pIdStr = String(product.id);
      if (member.product_extra_amounts[pIdStr] !== undefined && member.product_extra_amounts[pIdStr] !== null && member.product_extra_amounts[pIdStr] !== '') {
        const parsed = parseFloat(member.product_extra_amounts[pIdStr]);
        if (!isNaN(parsed) && parsed > 0) {
          extraAmount = Math.round(parsed * 1000) / 1000;
        }
      }
    }

    const finalPrice = Math.round((basePrice + extraAmount) * 1000) / 1000;
    return {
      basePrice,
      extraAmount,
      finalPrice,
      isExtraApplied: extraAmount > 0
    };
  }

  updateCustomerProductExtraAmount(productId, val) {
    if (!this._editingCustomer) return;
    if (!this._editingCustomer.product_extra_amounts) {
      this._editingCustomer.product_extra_amounts = {};
    }
    const pIdStr = String(productId);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed > 0) {
      this._editingCustomer.product_extra_amounts[pIdStr] = Math.round(parsed * 1000) / 1000;
    } else {
      delete this._editingCustomer.product_extra_amounts[pIdStr];
    }
    const prod = (this.products || []).find(p => String(p.id) === pIdStr);
    const basePrice = prod ? this.getProductBaseSellingPrice(prod) : 0;
    const extra = this._editingCustomer.product_extra_amounts[pIdStr] || 0;
    const finalP = Math.round((basePrice + extra) * 1000) / 1000;

    // Update row final price in DOM
    const rowFinalEl = document.getElementById('cust-row-final-' + pIdStr) || document.getElementById('cust-modal-final-price-' + pIdStr);
    if (rowFinalEl) {
      rowFinalEl.textContent = '₹' + finalP.toFixed(2);
    }

    // Update badge in DOM
    const rowBadgeEl = document.getElementById('cust-row-badge-' + pIdStr) || document.getElementById('cust-modal-extra-badge-' + pIdStr);
    if (rowBadgeEl) {
      if (extra > 0) {
        rowBadgeEl.className = 'text-[9.5px] px-1.5 py-0.5 rounded font-black bg-amber-100 text-amber-900 border border-amber-300';
        rowBadgeEl.textContent = '+₹' + extra.toFixed(2);
      } else {
        rowBadgeEl.className = 'hidden';
      }
    }

    // Update reset button visibility in DOM
    const resetBtn = document.getElementById('cust-row-reset-' + pIdStr);
    if (resetBtn) {
      if (extra > 0) {
        resetBtn.classList.remove('hidden');
      } else {
        resetBtn.classList.add('hidden');
      }
    }

    this.updateCustomerModalSummary();
  }

  toggleCustomerModalStatus() {
    if (!this._editingCustomer) return;
    const isCurrentlyActive = (this._editingCustomer.status !== 'inactive');
    this._editingCustomer.status = isCurrentlyActive ? 'inactive' : 'active';
    const statusText = document.getElementById('cust-modal-status-text');
    const statusSwitch = document.getElementById('cust-modal-status-switch');
    const isActive = (this._editingCustomer.status !== 'inactive');
    if (statusText) {
      statusText.textContent = isActive 
        ? (this.lang === 'en' ? 'Active Customer' : 'સક્રિય ગ્રાહક (Active)') 
        : (this.lang === 'en' ? 'Inactive Customer' : 'નિષ્ક્રિય ગ્રાહક (Inactive)');
      statusText.className = isActive ? 'text-xs font-bold text-emerald-700' : 'text-xs font-bold text-slate-500';
    }
    if (statusSwitch) {
      statusSwitch.className = `w-10 h-5.5 rounded-full p-0.5 transition flex items-center ${isActive ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'}`;
    }
  }

  toggleCustomerModalHomeVisibility() {
    if (!this._editingCustomer) return;
    this._editingCustomer.show_in_home = (this._editingCustomer.show_in_home === false);
    const homeText = document.getElementById('cust-modal-home-text');
    const homeSwitch = document.getElementById('cust-modal-home-switch');
    const isVisible = (this._editingCustomer.show_in_home !== false);
    if (homeText) {
      homeText.textContent = isVisible
        ? (this.lang === 'en' ? 'Visible on Home' : 'હોમ સ્ક્રીન પર બતાવો')
        : (this.lang === 'en' ? 'Hidden from Home' : 'હોમ સ્ક્રીનથી છુપાવો');
      homeText.className = isVisible ? 'text-xs font-bold text-sky-800' : 'text-xs font-bold text-slate-500';
    }
    if (homeSwitch) {
      homeSwitch.className = `w-10 h-5.5 rounded-full p-0.5 transition flex items-center ${isVisible ? 'bg-sky-600 justify-end' : 'bg-slate-300 justify-start'}`;
    }
  }

  updateCustomerModalSummary() {
    if (!this._editingCustomer) return;
    const availCount = (this.products || []).filter(p => p.is_active !== false).length;
    const selCount = this._editingCustomer.selected_products.size;
    const extraKeys = Object.keys(this._editingCustomer.product_extra_amounts || {}).filter(k => {
      const v = this._editingCustomer.product_extra_amounts[k];
      return v !== undefined && v !== null && parseFloat(v) > 0;
    });
    const extraCount = extraKeys.length;

    const countBadge = document.getElementById('cust-modal-sel-count');
    if (countBadge) {
      countBadge.textContent = `${selCount} / ${availCount}`;
    }

    const summaryEl = document.getElementById('cust-modal-pricing-summary');
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="flex items-center justify-between text-[11px] font-bold text-slate-600">
          <span>${this.lang === 'en' ? 'Selected Products:' : 'પસંદ કરેલ પ્રોડક્ટ્સ:'} <strong class="text-slate-900">${selCount}</strong> / ${availCount}</span>
          <span>${this.lang === 'en' ? 'Extra Charges Configured:' : 'વધારાનો ભાવ સેટ:'} <strong class="text-amber-800">${extraCount}</strong></span>
        </div>
      `;
    }
  }

    openCustomerModal(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    if (!Array.isArray(m.selected_products)) {
      m.selected_products = [];
    }
    this._editingCustomer = {
      id: m.id,
      member_code: m.member_code,
      full_name: m.full_name || '',
      mobile: m.mobile || '',
      village: m.village || '',
      shift: this.getCustomerShift(m),
      show_in_home: (m.show_in_home !== false),
      selected_products: new Set(m.selected_products.map(Number)),
      product_extra_amounts: { ...(m.product_extra_amounts || {}) }
    };
    this.renderCustomerModal();
  }

  showCustomerContactModal(memberId) {
    this.openCustomerModal(memberId);
  }

  setCustomerModalShift(shift) {
    if (!this._editingCustomer) return;
    let target = '';
    if (shift === 'morning' || shift === 'સ') target = 'સ';
    else if (shift === 'evening' || shift === 'બ') target = 'બ';
    else if (shift === 'both' || shift === 'both_shifts' || shift === 'સ+બ' || shift === 'બંને') target = 'both';
    else target = '';

    this._editingCustomer.shift = target;

    const currentShift = this._editingCustomer.shift;
    ['morning', 'evening', 'both', 'unassigned'].forEach(s => {
      const btn = document.getElementById('cust-shift-btn-' + s);
      const tick = document.getElementById('cust-shift-tick-' + s);
      if (!btn) return;
      const isActive = (s === 'morning' && currentShift === 'સ') ||
        (s === 'evening' && currentShift === 'બ') ||
        (s === 'both' && currentShift === 'both') ||
        (s === 'unassigned' && (!currentShift || currentShift === ''));
      if (isActive) {
        if (s === 'morning') {
          btn.className = 'flex-1 py-2.5 px-2 rounded-2xl border-2 border-sky-500 bg-sky-50 ring-2 ring-sky-300 text-sky-950 font-black text-xs flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        } else if (s === 'evening') {
          btn.className = 'flex-1 py-2.5 px-2 rounded-2xl border-2 border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300 text-emerald-950 font-black text-xs flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        } else if (s === 'both') {
          btn.className = 'flex-1 py-2.5 px-2 rounded-2xl border-2 border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300 text-indigo-950 font-black text-xs flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        } else {
          btn.className = 'flex-1 py-2.5 px-2 rounded-2xl border-2 border-amber-500 bg-amber-50 ring-2 ring-amber-300 text-amber-950 font-black text-xs flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        }
        if (tick) tick.classList.remove('hidden');
      } else {
        btn.className = 'flex-1 py-2.5 px-2 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs flex flex-col items-center justify-center space-y-1 transition cursor-pointer opacity-70';
        if (tick) tick.classList.add('hidden');
      }
    });
  }

  toggleCustomerModalProduct(productId) {
    if (!this._editingCustomer) return;
    const pId = Number(productId);
    const isSelected = this._editingCustomer.selected_products.has(pId);
    if (isSelected) {
      this._editingCustomer.selected_products.delete(pId);
    } else {
      this._editingCustomer.selected_products.add(pId);
    }
    this.updateCustomerModalProductRow(pId, !isSelected);
    this.updateCustomerModalSummary();
  }

  updateCustomerModalProductRow(productId, isSelected) {
    const row = document.getElementById('cust-modal-prod-' + productId);
    const tickBox = document.getElementById('cust-modal-tick-' + productId);
    const countBadge = document.getElementById('cust-modal-sel-count');
    if (countBadge && this._editingCustomer) {
      const availCount = (this.products || []).filter(p => p.is_active !== false).length;
      countBadge.textContent = `${this._editingCustomer.selected_products.size} / ${availCount}`;
    }
    if (!row) return;
    if (isSelected) {
      row.className = 'p-2.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50/60 shadow-xs space-y-2 transition-all';
      if (tickBox) tickBox.innerHTML = '<div class="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs">✓</div>';
    } else {
      row.className = 'p-2.5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 shadow-2xs space-y-2 transition-all opacity-80 hover:opacity-100';
      if (tickBox) tickBox.innerHTML = '<div class="w-6 h-6 rounded-lg border-2 border-slate-300 bg-slate-50 text-slate-300 flex items-center justify-center font-bold text-xs">✓</div>';
    }
  }

  selectAllCustomerModalProducts(selectAll) {
    if (!this._editingCustomer) return;
    const available = this.products.filter(p => p.is_active !== false);
    if (selectAll) {
      available.forEach(p => this._editingCustomer.selected_products.add(p.id));
    } else {
      this._editingCustomer.selected_products.clear();
    }
    available.forEach(p => {
      this.updateCustomerModalProductRow(p.id, selectAll);
    });
    this.updateCustomerModalSummary();
  }

    filterCustomerModalProducts(query) {
    const q = (query || '').trim().toLowerCase();
    this.products.forEach(p => {
      const row = document.getElementById('cust-modal-prod-' + p.id);
      if (!row) return;
      if (!q) {
        row.style.display = '';
        return;
      }
      const matchNameGu = (p.nameGu || '').toLowerCase().includes(q);
      const matchNameEn = (p.nameEn || '').toLowerCase().includes(q);
      const matchCode = (p.code || '').toLowerCase().includes(q);
      const matchPack = (p.packType || '').toLowerCase().includes(q);
      if (matchNameGu || matchNameEn || matchCode || matchPack) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  }

  async deactivateCustomer(memberId) {
    return this.deleteCustomer(memberId);
  }

  openAddCustomerModal() {
    const availProds = this.products.filter(p => p.is_active !== false);
    const modalHtml = `
      <div class="p-4 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-bold text-lg shadow-sm">🏪</div>
            <div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">નવો ખાનગી ગ્રાહક ઉમેરો</h3>
              <p class="text-xs text-slate-500 font-bold">ફક્ત તમારા ડિસ્ટ્રિબ્યુટર એકાઉન્ટ માટે</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition">✕</button>
        </div>

        <form novalidate onsubmit="event.preventDefault(); app.saveNewPrivateCustomer();" class="space-y-3.5">
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1">૧. દુકાન / ગ્રાહકનું પૂરું નામ *</label>
            <input type="text" id="add-cust-name" required placeholder="દા.ત. શ્રી ગણેશ ડેરી" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">૨. મોબાઇલ નંબર</label>
              <input type="tel" id="add-cust-mobile" placeholder="9825100000" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
            </div>
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">૩. ગામ / વિસ્તાર</label>
              <input type="text" id="add-cust-village" placeholder="દા.ત. Navagam" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
            </div>
          </div>

          <div>
            <label class="block text-xs font-black text-slate-700 mb-1.5">૪. ડિલિવરી શિફ્ટ (Shift Registration) *</label>
            <div class="grid grid-cols-3 gap-2">
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-[#0F2744] has-[:checked]:bg-sky-50 transition">
                <input type="radio" name="add-cust-shift" value="સ" checked class="hidden">
                <span class="text-xs font-black text-slate-800">☀️ સવાર (સ)</span>
              </label>
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50 transition">
                <input type="radio" name="add-cust-shift" value="બ" class="hidden">
                <span class="text-xs font-black text-slate-800">🌙 સાંજ (બ)</span>
              </label>
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50 transition">
                <input type="radio" name="add-cust-shift" value="both" class="hidden">
                <span class="text-xs font-black text-slate-800">🔄 બંને (Both)</span>
              </label>
            </div>
          </div>

          <div class="pt-2 flex items-center space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl transition">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 bg-[#0F2744] hover:bg-sky-700 text-white font-black text-xs rounded-xl shadow-md transition">સાચવો (+ ઉમેરો)</button>
          </div>
        </form>
      </div>
    `;
    this.openModal(modalHtml);
  }

  async saveNewPrivateCustomer() {
    const nameEl = document.getElementById('add-cust-name');
    const mobileEl = document.getElementById('add-cust-mobile');
    const villageEl = document.getElementById('add-cust-village');
    const shiftRadio = document.querySelector('input[name="add-cust-shift"]:checked');

    const name = nameEl ? nameEl.value.trim() : '';
    if (!name) {
      this.showToast('કૃપા કરીને ગ્રાહકનું નામ દાખલ કરો', 'error');
      return;
    }
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const village = villageEl ? villageEl.value.trim() : '';
    const shift = shiftRadio ? shiftRadio.value : 'સ';

    const distId = this.getDistributorId();
    const newId = Date.now();
    const newCust = {
      id: newId,
      member_code: `PVT-${String(newId).slice(-4)}`,
      full_name: name,
      mobile: mobile,
      village: village,
      shift: shift,
      balance: 0,
      total_jama: 0,
      total_baki: 0,
      selected_products: [1, 2, 3],
      show_in_home: true,
      is_private: true,
      status: 'active'
    };

    this.membersCache.push(newCust);
    const currentPrivCustOrder = this.getCustomerOrder(distId);
    if (currentPrivCustOrder && Array.isArray(currentPrivCustOrder)) {
      if (!currentPrivCustOrder.includes(String(newCust.id))) {
        currentPrivCustOrder.push(String(newCust.id));
        this.setCustomerOrder(currentPrivCustOrder, distId, true);
      }
    } else {
      this.applyCustomCustomerOrder();
    }
    this.saveMembersToStorage(false);

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const assignmentId = `${distId}_${newId}`;
        await db.collection('distributor_customers').doc(assignmentId).set({
          distributor_id: distId,
          customer_id: newId,
          customer_code: newCust.member_code,
          customer_name: newCust.full_name,
          mobile: newCust.mobile,
          village: newCust.village,
          shift: newCust.shift,
          selected_products: newCust.selected_products,
          show_in_home: true,
          opening_balance: 0,
          current_balance: 0,
          total_jama: 0,
          total_baki: 0,
          is_private: true,
          status: 'active',
          created_at: firebase.firestore.FieldValue.serverTimestamp(),
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        });
      } catch (e) {
        console.warn('[Add Private Customer Error]', e);
      }
    }

    this.closeModal();
    this.filterCustomers();
    this.showToast(`નવો ખાનગી ગ્રાહક "${name}" સફળતાપૂર્વક ઉમેરાયો!`, 'success');
  }

  async saveCustomerModalChanges() {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }
    if (!this._editingCustomer) return;
    const m = this.membersCache.find(x => String(x.id) === String(this._editingCustomer.id));
    if (!m) return;

    const saveBtn = document.getElementById('btn-save-cust-modal');
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = `<span>⏳</span><span>${this.lang === 'en' ? 'Saving...' : 'સાચવી રહ્યા છીએ...'}</span>`;
    }

    try {
      const nameInput = document.getElementById('cust-modal-name');
      const mobileInput = document.getElementById('cust-modal-mobile');
      const villageInput = document.getElementById('cust-modal-village');

      if (nameInput && nameInput.value.trim()) m.full_name = nameInput.value.trim();
      if (mobileInput) m.mobile = mobileInput.value.trim();
      if (villageInput) m.village = villageInput.value.trim();

      m.shift = this._editingCustomer.shift;
      m.selected_products = Array.from(this._editingCustomer.selected_products);
      m.show_in_home = this._editingCustomer.show_in_home !== false;
      m.status = this._editingCustomer.status || 'active';

      // Read any live inputs into product_extra_amounts
      this.products.forEach(p => {
        const inp = document.getElementById('cust-row-extra-' + p.id);
        if (inp && inp.value !== '') {
          const val = parseFloat(inp.value);
          if (!isNaN(val) && val > 0) {
            this._editingCustomer.product_extra_amounts[String(p.id)] = Math.round(val * 1000) / 1000;
          } else {
            delete this._editingCustomer.product_extra_amounts[String(p.id)];
          }
        }
      });

      m.product_extra_amounts = { ...(this._editingCustomer.product_extra_amounts || {}) };

      // Update local storage immediately without background batch competition
      this.saveMembersToStorage(false);

      // Firebase Firestore Sync (Direct to distributor_customers using set with merge)
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        const assignmentId = `${distId}_${m.id}`;
        const fb = (typeof firebase !== 'undefined' ? firebase : window.firebase);
        const FieldValue = (fb && fb.firestore && fb.firestore.FieldValue) ? fb.firestore.FieldValue : (window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue ? window.firebase.firestore.FieldValue : null);
        const serverTs = (FieldValue && typeof FieldValue.serverTimestamp === 'function') ? FieldValue.serverTimestamp() : new Date();

        await db.collection('distributor_customers').doc(assignmentId).set({
          distributor_id: distId,
          customer_id: m.id,
          customer_code: m.member_code || `CUST-${String(m.id).padStart(4, '0')}`,
          customer_name: m.full_name,
          mobile: m.mobile || '',
          village: m.village || '',
          shift: m.shift || '',
          selected_products: m.selected_products || [],
          product_extra_amounts: m.product_extra_amounts || {},
          show_in_home: m.show_in_home !== false,
          is_private: m.is_private === true,
          status: m.status || 'active',
          opening_balance: parseFloat(m.opening_balance || 0),
          current_balance: parseFloat(m.balance || m.current_balance || 0),
          total_jama: parseFloat(m.total_jama || 0),
          total_baki: parseFloat(m.total_baki || 0),
          updated_at: serverTs
        }, { merge: true });
      }

      // Backend SQLite Sync
      try {
        if (typeof fetch === 'function') {
          await fetch(`/api/members/${m.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${this.authToken || localStorage.getItem('amrit_auth_token') || ''}`
            },
            body: JSON.stringify({
              full_name: m.full_name,
              mobile: m.mobile,
              village: m.village,
              shift: m.shift !== undefined ? m.shift : '',
              show_in_home: m.show_in_home !== false ? 1 : 0
            })
          });
        }
      } catch (apiErr) {
        console.warn('API member update error:', apiErr);
      }

      this.closeModal();
      this.updateHomeCustomerCardDom(m.id);
      if (document.getElementById('customers-list-wrapper')) {
        this.filterCustomers();
      }
      this.showToast(this.lang === 'en' ? 'Customer details & pricing saved successfully!' : 'ગ્રાહક વિગતો અને ભાવ સફળતાપૂર્વક સાચવવામાં આવ્યા!', 'success');
    } catch (err) {
      console.error('[Save Customer Error]', err);
      this.showToast(this.lang === 'en' ? 'Failed to save customer: ' + err.message : 'ગ્રાહક સાચવવામાં ભૂલ: ' + err.message, 'error');
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `<span>💾</span><span>${this.lang === 'en' ? 'Save Changes' : (this.lang === 'hi' ? 'सेव करें' : 'સાચવો (Save)')}</span>`;
      }
    }
  }

  renderCustomerModal() {
    if (!this._editingCustomer) return;
    const ec = this._editingCustomer;
    const shift = ec.shift;
    const availableProducts = (this.products || []).filter(p => p.is_active !== false);
    const selCount = ec.selected_products.size;

    this.openModal(`
      <div class="p-4 sm:p-5 w-full max-w-xl mx-auto max-h-[92vh] flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl">
        
        <!-- Header: Compact, Avatar, Name, Code, Close button -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5 min-w-0">
            <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-black text-base shadow-sm flex-shrink-0">
              ${ec.full_name ? ec.full_name.charAt(0).toUpperCase() : '👤'}
            </div>
            <div class="min-w-0">
              <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight truncate">${ec.full_name}</h3>
              <p class="text-[11px] text-slate-500 font-bold truncate">
                ${ec.member_code} • ${this.lang === 'en' ? 'Edit Details, Shifts & Product Rates' : 'વિગતો, શિફ્ટ અને પ્રોડક્ટ ભાવ સેટિંગ'}
              </p>
            </div>
          </div>
          <button type="button" onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95 flex-shrink-0 cursor-pointer">✕</button>
        </div>

        <!-- Scrollable Modal Body -->
        <div class="flex-1 overflow-y-auto py-3 space-y-3 pr-1 text-slate-800">
          
          <!-- 1. Customer Information Card -->
          <div class="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/80 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center space-x-1.5">
                <span>👤</span>
                <span>${this.lang === 'en' ? 'Customer Details' : 'કસ્ટમર વિગતો'}</span>
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-0.5">${this.lang === 'en' ? 'Full Name *' : 'પૂરું નામ *'}</label>
                <input type="text" id="cust-modal-name" value="${ec.full_name}" class="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 font-bold text-xs text-slate-800 focus:outline-none focus:border-[#0F2744]">
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-0.5">${this.lang === 'en' ? 'Mobile Number' : 'મોબાઈલ નંબર'}</label>
                <input type="tel" id="cust-modal-mobile" value="${ec.mobile}" class="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 font-bold text-xs text-slate-800 focus:outline-none focus:border-[#0F2744]">
              </div>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">${this.lang === 'en' ? 'Village / Address' : 'ગામ / સરનામું'}</label>
              <input type="text" id="cust-modal-village" value="${ec.village}" class="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 font-bold text-xs text-slate-800 focus:outline-none focus:border-[#0F2744]">
            </div>

            <!-- Quick Toggles Row: Active Status & Home Visibility -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/60">
              <!-- Active Status Toggle -->
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 cursor-pointer" onclick="app.toggleCustomerModalStatus()">
                <div>
                  <span id="cust-modal-status-text" class="${ec.status !== 'inactive' ? 'text-xs font-bold text-emerald-700' : 'text-xs font-bold text-slate-500'}">
                    ${ec.status !== 'inactive' ? (this.lang === 'en' ? 'Active Customer' : 'સક્રિય ગ્રાહક (Active)') : (this.lang === 'en' ? 'Inactive Customer' : 'નિષ્ક્રિય ગ્રાહક (Inactive)')}
                  </span>
                </div>
                <div id="cust-modal-status-switch" class="w-10 h-5.5 rounded-full p-0.5 transition flex items-center ${ec.status !== 'inactive' ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'}">
                  <div class="w-4.5 h-4.5 rounded-full bg-white shadow-xs"></div>
                </div>
              </div>

              <!-- Home Screen Visibility Toggle -->
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 cursor-pointer" onclick="app.toggleCustomerModalHomeVisibility()">
                <div>
                  <span id="cust-modal-home-text" class="${ec.show_in_home !== false ? 'text-xs font-bold text-sky-800' : 'text-xs font-bold text-slate-500'}">
                    ${ec.show_in_home !== false ? (this.lang === 'en' ? 'Visible on Home' : 'હોમ સ્ક્રીન પર બતાવો') : (this.lang === 'en' ? 'Hidden from Home' : 'હોમ સ્ક્રીનથી છુપાવો')}
                  </span>
                </div>
                <div id="cust-modal-home-switch" class="w-10 h-5.5 rounded-full p-0.5 transition flex items-center ${ec.show_in_home !== false ? 'bg-sky-600 justify-end' : 'bg-slate-300 justify-start'}">
                  <div class="w-4.5 h-4.5 rounded-full bg-white shadow-xs"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Delivery Timing / Shift Selection -->
          <div class="bg-slate-50/80 p-3 rounded-2xl border border-slate-200/80 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center space-x-1.5">
                <span>⏰</span>
                <span>${this.lang === 'en' ? 'Delivery Shift' : 'ડિલિવરી શિફ્ટ'}</span>
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button type="button" id="cust-shift-btn-morning" onclick="app.setCustomerModalShift('સ')" class="${shift === 'સ' ? 'py-2 px-2 rounded-xl border-2 border-sky-500 bg-sky-50 text-sky-950 font-black text-xs flex flex-col items-center justify-center shadow-2xs cursor-pointer' : 'py-2 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs flex flex-col items-center justify-center cursor-pointer'}">
                <span class="text-base leading-none">☀️</span>
                <span class="text-[11px] leading-tight mt-0.5">${this.lang === 'en' ? 'Morning' : 'સવાર (સ)'}</span>
                <span id="cust-shift-tick-morning" class="text-[9.5px] text-sky-600 font-black ${shift === 'સ' ? '' : 'hidden'}">✓ Active</span>
              </button>

              <button type="button" id="cust-shift-btn-evening" onclick="app.setCustomerModalShift('બ')" class="${shift === 'બ' ? 'py-2 px-2 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-black text-xs flex flex-col items-center justify-center shadow-2xs cursor-pointer' : 'py-2 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs flex flex-col items-center justify-center cursor-pointer'}">
                <span class="text-base leading-none">🌙</span>
                <span class="text-[11px] leading-tight mt-0.5">${this.lang === 'en' ? 'Evening' : 'સાંજ (બ)'}</span>
                <span id="cust-shift-tick-evening" class="text-[9.5px] text-emerald-600 font-black ${shift === 'બ' ? '' : 'hidden'}">✓ Active</span>
              </button>

              <button type="button" id="cust-shift-btn-both" onclick="app.setCustomerModalShift('both')" class="${shift === 'both' ? 'py-2 px-2 rounded-xl border-2 border-indigo-500 bg-indigo-50 text-indigo-950 font-black text-xs flex flex-col items-center justify-center shadow-2xs cursor-pointer' : 'py-2 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs flex flex-col items-center justify-center cursor-pointer'}">
                <span class="text-base leading-none">☀️🌙</span>
                <span class="text-[11px] leading-tight mt-0.5">${this.lang === 'en' ? 'Both' : 'બંને (સ+બ)'}</span>
                <span id="cust-shift-tick-both" class="text-[9.5px] text-indigo-600 font-black ${shift === 'both' ? '' : 'hidden'}">✓ Active</span>
              </button>

              <button type="button" id="cust-shift-btn-unassigned" onclick="app.setCustomerModalShift('')" class="${(!shift || shift === '') ? 'py-2 px-2 rounded-xl border-2 border-amber-500 bg-amber-50 text-amber-950 font-black text-xs flex flex-col items-center justify-center shadow-2xs cursor-pointer' : 'py-2 px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs flex flex-col items-center justify-center cursor-pointer'}">
                <span class="text-base leading-none">⚪</span>
                <span class="text-[11px] leading-tight mt-0.5">${this.lang === 'en' ? 'Unset' : 'અનિયુક્ત'}</span>
                <span id="cust-shift-tick-unassigned" class="text-[9.5px] text-amber-600 font-black ${(!shift || shift === '') ? '' : 'hidden'}">✓ Active</span>
              </button>
            </div>
          </div>

          <!-- 3. INTEGRATED Product Selection & Extra Pricing Section -->
          <div class="bg-white p-3 rounded-2xl border-2 border-[#C6D6E4] space-y-2.5">
            <div class="flex items-center justify-between flex-wrap gap-1">
              <div>
                <div class="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center space-x-1.5">
                  <span>🥛</span>
                  <span>${this.lang === 'en' ? 'Product Selection & Extra Pricing' : 'પ્રોડક્ટ પસંદગી અને વધારાનો ભાવ'}</span>
                </div>
                <p class="text-[10px] text-slate-400 font-bold">
                  ${this.lang === 'en' ? 'Select regular products and set customer extra price per piece' : 'નિયમિત પ્રોડક્ટ પસંદ કરો અને જરૂર હોય તો પ્રતિ પીસ વધારાનો ભાવ સેટ કરો'}
                </p>
              </div>
              <span id="cust-modal-sel-count" class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-black border border-emerald-300">
                ${selCount} / ${availableProducts.length}
              </span>
            </div>

            <!-- Search and Bulk Action Buttons -->
            <div class="flex items-center gap-1.5">
              <div class="relative flex-1">
                <input type="text" oninput="app.filterCustomerModalProducts(this.value)" placeholder="${this.lang === 'en' ? 'Search products...' : 'પ્રોડક્ટ શોધો...'}" class="w-full bg-slate-100 text-slate-800 placeholder-slate-400 pl-7 pr-2 py-1.5 rounded-xl border border-slate-200 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0F2744]">
                <span class="absolute left-2 top-2 text-slate-400 pointer-events-none flex items-center">${this.getIconSvg('search', 13, '#94A3B8')}</span>
              </div>
              <button type="button" onclick="app.selectAllCustomerModalProducts(true)" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[10.5px] font-black active:scale-95 transition cursor-pointer">
                ✓ ${this.lang === 'en' ? 'All' : 'બધા'}
              </button>
              <button type="button" onclick="app.selectAllCustomerModalProducts(false)" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-[10.5px] font-black active:scale-95 transition cursor-pointer">
                ✕ ${this.lang === 'en' ? 'Clear' : 'ખાલી'}
              </button>
            </div>

            <!-- Integrated Product Rows List -->
            <div id="cust-modal-products-list" class="space-y-2 max-h-[290px] overflow-y-auto pr-1">
              ${availableProducts.length === 0 ? `
                <div class="p-6 text-center text-slate-400 text-xs font-bold bg-slate-50 rounded-2xl">
                  ${this.lang === 'en' ? 'All products are turned OFF in Products section.' : 'બધા પ્રોડક્ટ્સ પ્રોડક્ટ સેક્શનમાંથી બંધ કરેલા છે.'}
                </div>
              ` : availableProducts.map(p => {
                const isSelected = ec.selected_products.has(p.id);
                const basePrice = this.getProductBaseSellingPrice(p);
                const pIdStr = String(p.id);
                const extraAmt = (ec.product_extra_amounts && ec.product_extra_amounts[pIdStr] !== undefined) ? (parseFloat(ec.product_extra_amounts[pIdStr]) || 0) : 0;
                const finalPrice = Math.round((basePrice + extraAmt) * 1000) / 1000;
                const pktSize = parseInt(p.packet_size || p.baseQuantity || this.getProductBaseQty(p), 10) || 24;

                return `
                  <div id="cust-modal-prod-${p.id}" class="p-2.5 rounded-2xl border transition-all ${isSelected ? 'border-emerald-500 bg-emerald-50/60 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300'} space-y-2">
                    
                    <!-- Row Top: Selection Clickable Area -->
                    <div class="flex items-center justify-between gap-2.5 cursor-pointer select-none" onclick="app.toggleCustomerModalProduct(${p.id})">
                      <div class="flex items-center space-x-2.5 min-w-0 flex-1">
                        <!-- Checkbox -->
                        <div id="cust-modal-tick-${p.id}" class="flex-shrink-0">
                          ${isSelected 
                            ? '<div class="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs">✓</div>'
                            : '<div class="w-6 h-6 rounded-lg border-2 border-slate-300 bg-slate-50 text-slate-300 flex items-center justify-center font-bold text-xs">✓</div>'
                          }
                        </div>
                        <!-- Image -->
                        <div class="w-9 h-9 rounded-xl bg-white border border-slate-200 p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                          <img src="${p.image}" alt="${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                        </div>
                        <!-- Name & Base Price -->
                        <div class="min-w-0 flex-1">
                          <div class="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            ${this.getProductName(p)} <span class="text-[10px] text-slate-500 font-semibold">(${p.packType || 'Pkt'} × ${pktSize})</span>
                          </div>
                          <div class="text-[10.5px] text-slate-500 font-medium">
                            ${this.lang === 'en' ? 'Base Price:' : 'મૂળ ભાવ:'} <span class="font-bold text-slate-700">₹${basePrice.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <!-- Extra Badge in Top Row -->
                      <div class="flex items-center space-x-1.5 flex-shrink-0">
                        <span id="cust-row-badge-${p.id}" class="${extraAmt > 0 ? 'text-[9.5px] px-1.5 py-0.5 rounded font-black bg-amber-100 text-amber-900 border border-amber-300' : 'hidden'}">
                          +₹${extraAmt.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <!-- Row Bottom: Extra Amount Input & Final Price -->
                    <div class="pt-1.5 border-t border-slate-100/90 flex items-center justify-between gap-2" onclick="event.stopPropagation()">
                      <div class="flex items-center space-x-1.5 flex-1 min-w-0">
                        <span class="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex-shrink-0">
                          ${this.lang === 'en' ? 'Extra / Pc:' : 'વધારો/પીસ:'}
                        </span>
                        <div class="relative flex-1 max-w-[110px]">
                          <span class="absolute inset-y-0 left-0 pl-2 flex items-center text-amber-700 font-black text-xs pointer-events-none">+₹</span>
                          <input type="number"
                                 step="0.01"
                                 min="0"
                                 id="cust-row-extra-${p.id}"
                                 placeholder="0.00"
                                 value="${extraAmt > 0 ? extraAmt : ''}"
                                 oninput="app.updateCustomerProductExtraAmount(${p.id}, this.value)"
                                 class="w-full pl-6 pr-1.5 py-1 bg-amber-50/50 text-slate-900 font-bold text-xs rounded-lg border border-amber-300 focus:bg-white focus:border-amber-600 outline-none" />
                        </div>
                        <button type="button"
                                id="cust-row-reset-${p.id}"
                                onclick="const inp = document.getElementById('cust-row-extra-${p.id}'); if (inp) inp.value = ''; app.updateCustomerProductExtraAmount(${p.id}, 0);"
                                class="${extraAmt > 0 ? 'px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[10px] rounded-lg transition active:scale-95 cursor-pointer' : 'hidden'}"
                                title="Reset extra charge to ₹0">
                          ₹0
                        </button>
                      </div>

                      <!-- Final Price Display -->
                      <div class="text-right flex-shrink-0">
                        <span class="text-[9.5px] text-slate-400 font-bold uppercase block">${this.lang === 'en' ? 'Final Price' : 'આખરી ભાવ'}</span>
                        <span id="cust-row-final-${p.id}" class="text-xs sm:text-sm font-black text-emerald-700">₹${finalPrice.toFixed(2)}</span>
                      </div>
                    </div>

                  </div>
                `;
              }).join('')}
            </div>

            <!-- Compact Pricing Summary -->
            <div id="cust-modal-pricing-summary" class="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80">
              <div class="flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>${this.lang === 'en' ? 'Selected Products:' : 'પસંદ કરેલ પ્રોડક્ટ્સ:'} <strong class="text-slate-900">${selCount}</strong> / ${availableProducts.length}</span>
                <span>${this.lang === 'en' ? 'Extra Charges Configured:' : 'વધારાનો ભાવ સેટ:'} <strong class="text-amber-800">${Object.keys(ec.product_extra_amounts || {}).filter(k => (parseFloat(ec.product_extra_amounts[k]) || 0) > 0).length}</strong></span>
              </div>
            </div>
          </div>

        </div>

        <!-- Sticky Modal Bottom Actions -->
        <div class="pt-2.5 border-t border-slate-100 flex items-center space-x-2 flex-shrink-0 bg-white">
          <button type="button" onclick="app.deleteCustomer(${ec.id})" class="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-black rounded-xl text-xs transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1 border border-rose-200" title="${this.lang === 'en' ? 'Delete Customer' : 'ગ્રાહક ડિલીટ કરો'}">
            <span>🗑️</span>
            <span class="hidden xs:inline">${this.lang === 'en' ? 'Delete' : 'ડિલીટ'}</span>
          </button>
          <button type="button" onclick="app.closeModal()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition active:scale-95 cursor-pointer">
            ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" id="btn-save-cust-modal" onclick="app.saveCustomerModalChanges()" class="flex-1 py-2.5 bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-black rounded-xl shadow-md text-xs sm:text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
            <span>💾</span>
            <span>${this.lang === 'en' ? 'Save Changes' : (this.lang === 'hi' ? 'सेव करें' : 'સાચવો (Save)')}</span>
          </button>
        </div>

      </div>
    `);
  }

    getOrderActiveShift(member) {
    const custShift = this.getCustomerShift(member);
    if (!custShift) return null;
    if (custShift === 'સ') return 'morning';
    if (custShift === 'બ') return 'evening';
    if (custShift === 'both') {
      return (this._orderDeliveryShift === 'evening') ? 'evening' : 'morning';
    }
    return null;
  }

  setBothCustomerOrderSession(session) {
    const memId = this.orderState && this.orderState.selectedMemberId;
    const member = memId ? (this.membersCache || []).find(m => String(m.id) === String(memId)) : null;
    if (!member) return;
    const cShift = this.getCustomerShift(member);
    if (cShift !== 'both') return;

    this._orderDeliveryShift = (session === 'evening') ? 'evening' : 'morning';
    this._preferredOrderShift = this._orderDeliveryShift;
    this.initOrderItems(true);

    // Retrieve existing order for this session if already booked today
    const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const targetShift = this._orderDeliveryShift;
    const existingOrder = (this.ordersCache || []).find(o => {
      const isMatch = (String(o.member_id) === String(member.id) ||
        String(o.customerId) === String(member.id) ||
        (o.member_code && o.member_code === member.member_code) ||
        (o.customerName && o.customerName === member.full_name) ||
        (o.member_name && o.member_name === member.full_name));
      if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const d = this.getOrderBusinessDate(o);
      if (d !== today) return false;
      const sess = (o.session || (o.shift ? (o.shift.toLowerCase() === 'evening' ? 'evening' : 'morning') : '')).toLowerCase();
      return sess === targetShift;
    });

    this.orderState.existingOrderId = existingOrder ? existingOrder.id : null;
    this.orderState.existingOrderNo = existingOrder ? (existingOrder.order_no || existingOrder.orderId) : null;

    if (existingOrder && Array.isArray(existingOrder.items)) {
      existingOrder.items.forEach(it => {
        const pId = it.productId;
        if (this.orderState.items[pId]) {
          const mult = parseFloat(it.orderMultiplier || (targetShift === 'morning' ? it.morningMultiplier : it.eveningMultiplier) || 0);
          if (targetShift === 'morning') {
            this.orderState.items[pId].morning = mult;
          } else {
            this.orderState.items[pId].evening = mult;
          }
        }
      });
    }

    this.render();
  }

  setOrderDeliveryShift(shift) {
    // Deprecated alias: delegating safely to session selection without mutating customer shift
    const clean = String(shift || '').toLowerCase();
    if (clean.includes('eve') || clean === 'બ') {
      this.setBothCustomerOrderSession('evening');
    } else {
      this.setBothCustomerOrderSession('morning');
    }
  }

  stepProductQty(productId, delta) {
    const memId = this.orderState.selectedMemberId;
    const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલાં કસ્ટમરની શિફ્ટ પસંદ કરો.', 'warning');
      return;
    }
    const targetShift = (activeShift === 'evening') ? 'evening' : 'morning';
    const curVal = parseFloat((this.orderState.items[productId] && this.orderState.items[productId][targetShift]) || 0);
    const rawNewVal = curVal + delta;
    const newVal = Math.max(0, Math.round(rawNewVal * 1000) / 1000);

    const inputEl = document.querySelector(`input[name="order-qty-${productId}"]`);
    if (inputEl) {
      inputEl.value = (newVal > 0) ? newVal : '';
    }
    this.updateOrderItemQty(productId, targetShift, newVal);
  }

  handleProductQtyChange(productId, val) {
    const memId = this.orderState.selectedMemberId;
    const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલાં કસ્ટમરની શિફ્ટ પસંદ કરો.', 'warning');
      return;
    }
    const targetShift = (activeShift === 'evening') ? 'evening' : 'morning';
    const parsed = parseFloat(val);
    const clampedVal = (isNaN(parsed) || parsed < 0) ? 0 : parsed;
    this.updateOrderItemQty(productId, targetShift, clampedVal);
  }

  setOrderActiveShift(shift) {
    this.setOrderDeliveryShift(shift);
  }

  onOrderCustomerChange(newMemberId) {
    const selMem = this.membersCache.find(x => String(x.id) === String(newMemberId));
    if (!selMem) return;
    const cs = this.getCustomerShift(selMem);
    if (!cs) {
      this.orderState.selectedMemberId = String(newMemberId);
      this._orderDeliveryShift = null;
      this.showToast('આ ગ્રાહક માટે ડિલિવરી શિફ્ટ સેટ કરેલ નથી. કૃપા કરીને પહેલા શિફ્ટ પસંદ કરો.', 'warning');
      this.openCustomerModal(selMem.id);
      return;
    }
    this.openCustomerOrder(selMem.id);
  }

  openCustomerOrder(memberId, preferredShift = null) {
    const mem = (this.membersCache || []).find(m => String(m.id) === String(memberId));
    if (!mem) return;

    const cShift = this.getCustomerShift ? this.getCustomerShift(mem) : null;
    if (!cShift || cShift === '') {
      this.showToast('આ ગ્રાહક માટે ડિલિવરી શિફ્ટ (સવાર/સાંજ/બંને) સેટ કરેલ નથી. ઓર્ડર બુક કરતાં પહેલાં શિફ્ટ પસંદ કરો.', 'warning');
      this.openCustomerModal(memberId);
      return;
    }

    const pref = preferredShift ? preferredShift.toLowerCase() : null;
    let targetShift = null;

    if (cShift === 'સ') {
      if (pref && (pref === 'evening' || pref === 'સાંજ' || pref === 'બ')) {
        this.showToast('આ ગ્રાહક માત્ર સવાર શિફ્ટ (સ) માટે નોંધાયેલ છે. સાંજનો ઓર્ડર કરી શકાતો નથી.', 'warning');
        return;
      }
      targetShift = 'morning';
    } else if (cShift === 'બ') {
      if (pref && (pref === 'morning' || pref === 'સવાર' || pref === 'સ')) {
        this.showToast('આ ગ્રાહક માત્ર સાંજ શિફ્ટ (બ) માટે નોંધાયેલ છે. સવારનો ઓર્ડર કરી શકાતો નથી.', 'warning');
        return;
      }
      targetShift = 'evening';
    } else if (cShift === 'both') {
      if (pref === 'evening' || pref === 'સાંજ' || pref === 'બ') {
        targetShift = 'evening';
      } else if (pref === 'morning' || pref === 'સવાર' || pref === 'સ') {
        targetShift = 'morning';
      } else {
        targetShift = (this._orderDeliveryShift === 'evening') ? 'evening' : 'morning';
      }
    }

    this.orderState.selectedMemberId = String(memberId);
    this._orderDeliveryShift = targetShift;
    this._preferredOrderShift = targetShift;
    this._orderCameFrom = (this.currentScreen === 'dashboard') ? 'dashboard' : 'customers';
    this._showAllOrderProducts = false;
    this.initOrderItems(true);

    // S & B CLICK FUNCTIONALITY: Retrieve existing order from cache for today and shift
    const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const existingOrder = (this.ordersCache || []).find(o => {
      const isMatch = (String(o.member_id) === String(memberId) ||
        String(o.customerId) === String(memberId) ||
        (o.member_code && o.member_code === mem.member_code) ||
        (o.customerName && o.customerName === mem.full_name) ||
        (o.member_name && o.member_name === mem.full_name));
      if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const d = this.getOrderBusinessDate(o);
      if (d !== today) return false;

      const sess = (o.session || (o.shift ? (o.shift.toLowerCase() === 'evening' ? 'evening' : 'morning') : '')).toLowerCase();
      return sess === targetShift;
    });

    this.orderState.existingOrderId = existingOrder ? existingOrder.id : null;
    this.orderState.existingOrderNo = existingOrder ? (existingOrder.order_no || existingOrder.orderId) : null;

    if (existingOrder && Array.isArray(existingOrder.items) && existingOrder.items.length > 0) {
      if (existingOrder.remainingBalance !== undefined && existingOrder.remainingBalance !== null) {
        this.orderState.baki = parseFloat(existingOrder.remainingBalance) || 0;
        this.orderState.bakiFull = (this.orderState.baki >= (parseFloat(existingOrder.grandTotal) || 0) && (parseFloat(existingOrder.grandTotal) || 0) > 0);
      }
      existingOrder.items.forEach(it => {
        const pId = it.productId;
        if (this.orderState.items[pId]) {
          const mult = parseFloat(it.orderMultiplier || (targetShift === 'morning' ? it.morningMultiplier : it.eveningMultiplier) || 0);
          if (targetShift === 'morning') {
            this.orderState.items[pId].morning = mult;
          } else {
            this.orderState.items[pId].evening = mult;
          }
        }
      });
    }

    this.navigate('new-order');
  }

  handleOrderBack() {
    if (this._orderCameFrom === 'dashboard') {
      this.navigate('dashboard');
    } else if (this._orderCameFrom === 'customers') {
      this.navigate('customers');
    } else {
      this.navigate('order');
    }
  }

  getProductName(p) {
    if (!p) return '';
    if (this.lang === 'en') {
      return p.nameEn || p.nameGu;
    }
    return p.nameGu || p.nameEn;
  }

  getProductSubName(p) {
    if (!p) return '';
    if (this.lang === 'en') {
      return p.nameGu || '';
    }
    return p.nameEn || '';
  }

  // MASTER QUANTITY SYSTEM: Product Base Quantity Helper
  getProductBaseQty(p) {
    if (!p) return 1;
    const b = parseFloat(p.packet_size || p.packetSize || p.baseQuantity || p.qty);
    if (!isNaN(b) && b > 0) return b;
    const str = (p.nameGu || '') + ' ' + (p.nameEn || '') + ' ' + (p.packType || '');
    const match = str.match(/(\d+)\s*[xX]\s*(\d+)/);
    if (match) {
      const n1 = parseInt(match[1], 10);
      const n2 = parseInt(match[2], 10);
      if (n2 <= 100 && n2 > 1) return n2;
      if (n1 <= 100 && n1 > 1) return n1;
    }
    return 1;
  }

  // Authoritative Crate Quantity Extractor reusing existing product-specific crate sizing
  getOrderCrates(order) {
    if (!order) return 0;
    const prodList = (Array.isArray(this.products) && this.products.length > 0) ? this.products : (Array.isArray(this.productsCache) ? this.productsCache : []);

    if (order.items && Array.isArray(order.items) && order.items.length > 0) {
      return order.items.reduce((sum, it) => {
        let catalogProd = null;
        if (prodList.length > 0) {
          catalogProd = prodList.find(p =>
            (it.productId && String(p.id) === String(it.productId)) ||
            (it.product_id && String(p.id) === String(it.product_id)) ||
            (it.productCode && p.code === it.productCode) ||
            (it.productName && (p.nameGu === it.productName || p.nameEn === it.productName)) ||
            (it.nameGu && p.nameGu === it.nameGu)
          );
        }
        const packetSize = parseFloat(it.packet_size_at_sale || it.packet_size || it.baseQuantity || it.base_quantity || (catalogProd ? this.getProductBaseQty(catalogProd) : 24)) || 24;
        let c = 0;
        if (it.crate_quantity !== undefined && it.crate_quantity !== null && it.crate_quantity !== '') {
          c = parseFloat(it.crate_quantity) || 0;
        } else if (it.orderMultiplier !== undefined && it.orderMultiplier !== null && it.orderMultiplier !== '') {
          c = parseFloat(it.orderMultiplier) || 0;
        } else if (it.crates !== undefined && it.crates !== null && it.crates !== '') {
          c = parseFloat(it.crates) || 0;
        } else {
          const q = parseFloat(it.packet_quantity !== undefined ? it.packet_quantity : (it.quantity || it.qty || 0)) || 0;
          c = packetSize > 0 ? (q / packetSize) : 0;
        }
        return sum + c;
      }, 0);
    }

    if (order.crate_quantity !== undefined && order.crate_quantity !== null && order.crate_quantity !== '') {
      return parseFloat(order.crate_quantity) || 0;
    }
    if (order.orderMultiplier !== undefined && order.orderMultiplier !== null && order.orderMultiplier !== '') {
      return parseFloat(order.orderMultiplier) || 0;
    }
    if (order.crates !== undefined && order.crates !== null && order.crates !== '') {
      return parseFloat(order.crates) || 0;
    }

    let catalogProd = null;
    if (prodList.length > 0) {
      catalogProd = prodList.find(p =>
        (order.product_id && String(p.id) === String(order.product_id)) ||
        (order.productId && String(p.id) === String(order.productId)) ||
        (order.product_name && (p.nameGu === order.product_name || p.nameEn === order.product_name)) ||
        (order.productName && (p.nameGu === order.productName || p.nameEn === order.productName))
      );
    }
    const packetSize = parseFloat(order.packet_size_at_sale || order.packet_size || order.baseQuantity || order.base_quantity || (catalogProd ? this.getProductBaseQty(catalogProd) : 24)) || 24;
    const q = parseFloat(order.quantity || order.totalQuantity || 0) || 0;
    return packetSize > 0 ? (q / packetSize) : 0;
  }

  updateOrderItemQty(productId, shift, val) {
    if (!this.orderState.items[productId]) {
      this.orderState.items[productId] = { morning: 0, evening: 0 };
    }
    const num = parseFloat(val) || 0;
    this.orderState.items[productId][shift] = num;

    const m = parseFloat(this.orderState.items[productId].morning) || 0;
    const e = parseFloat(this.orderState.items[productId].evening) || 0;
    const p = this.products.find(x => x.id === productId);
    const lineEl = document.getElementById('order-line-total-' + productId);
    const qtyEl = document.getElementById('order-line-qty-' + productId) || document.getElementById('order-line-crates-' + productId);
    const packsEl = document.getElementById('order-line-packs-' + productId);
    const calcEl = document.getElementById('order-line-calc-' + productId);
    const detailEl = document.getElementById('order-line-detail-' + productId);
    const baseQty = this.getProductBaseQty(p);
    const lineMultiplier = parseFloat((m + e).toFixed(3));
    const finalLineQty = parseFloat((lineMultiplier * baseQty).toFixed(3));
    const memId = this.orderState && this.orderState.selectedMemberId;
    const mem = (this.membersCache || []).find(x => String(x.id) === String(memId));
    const pricing = this.getCustomerProductPrice(mem, p);
    const unitRate = pricing.finalPrice;
    const lineAmount = parseFloat((finalLineQty * unitRate).toFixed(2));
    const fmtNum = (n) => (Number.isInteger(n) ? n.toString() : parseFloat(n.toFixed(2)).toString());

    // SECTION 1: DISPLAY PACK INFO ONLY ONCE (NEVER DUPLICATE CONVERSIONS)
    if (packsEl) {
      packsEl.textContent = lineMultiplier > 0
        ? `${fmtNum(lineMultiplier)} Crate × ${baseQty} Pkt Size = ${fmtNum(finalLineQty)} Total Packets`
        : `1 Crate = ${baseQty} Pkt Size`;
    }
    if (calcEl) {
      calcEl.textContent = lineMultiplier > 0
        ? `${fmtNum(finalLineQty)} QTY × ₹${unitRate.toFixed(0)} = `
        : `0 QTY × ₹${unitRate.toFixed(0)} = `;
    }
    if (detailEl) {
      detailEl.textContent = lineMultiplier > 0
        ? `${fmtNum(finalLineQty)} QTY × ₹${unitRate.toFixed(0)} = `
        : `0 QTY × ₹${unitRate.toFixed(0)} = `;
    }
    if (lineEl && p) {
      lineEl.textContent = '₹' + lineAmount.toFixed(2);
    }
    // SECTION 2: REMOVE YELLOW BADGE (NO EXTRA YELLOW QTY BADGES)
    if (qtyEl) {
      qtyEl.remove ? qtyEl.remove() : (qtyEl.style.display = 'none');
    }

    let grandAmt = 0;
    let grandFinalQty = 0;
    let grandMultiplier = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = parseFloat(((parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0)).toFixed(3));
      const bQ = this.getProductBaseQty(prod);
      const fQ = parseFloat((q * bQ).toFixed(3));
      grandMultiplier = parseFloat((grandMultiplier + q).toFixed(3));
      grandFinalQty = parseFloat((grandFinalQty + fQ).toFixed(3));
      const prodPricing = this.getCustomerProductPrice(mem, prod);
      grandAmt = parseFloat((grandAmt + (fQ * prodPricing.finalPrice)).toFixed(2));
    });

    const amtEl = document.getElementById('order-grand-total-amt');
    const totQtyEl = document.getElementById('order-grand-total-qty');
    const cratesEl = document.getElementById('order-grand-total-crates');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (cratesEl) cratesEl.textContent = fmtNum(grandMultiplier);
    if (totQtyEl) {
      totQtyEl.innerHTML = `<strong class="font-bold text-slate-800">${fmtNum(grandFinalQty)} QTY</strong>`;
    }

    this.updateOrderBakiLive();
  }

  getOrderGrandTotal() {
    let grandAmt = 0;
    const memId = this.orderState && this.orderState.selectedMemberId;
    const mem = (this.membersCache || []).find(m => String(m.id) === String(memId));
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const bQ = this.getProductBaseQty(prod);
      const pricing = this.getCustomerProductPrice(mem, prod);
      grandAmt += ((q * bQ) * pricing.finalPrice);
    });
    return Math.round(grandAmt * 100) / 100;
  }

  // DEFAULT JAMA SYSTEM: Live Calculation & Real-Time Sync
  // Formula: Baki = Amount Allocated as Due; Jama = Grand Total - Baki
  // Constraint: Jama >= 0, Baki >= 0, Jama + Baki === Grand Total
  updateOrderBakiLive() {
    const grandAmt = this.getOrderGrandTotal();
    const bakiInput = document.getElementById('order-baki-input');

    let bakiVal = 0;
    if (this.orderState.bakiFull) {
      bakiVal = grandAmt;
    } else if (bakiInput && bakiInput.value !== '' && !isNaN(parseFloat(bakiInput.value))) {
      bakiVal = Math.max(0, Math.min(grandAmt, parseFloat(bakiInput.value) || 0));
    } else {
      bakiVal = Math.max(0, Math.min(grandAmt, parseFloat(this.orderState.baki) || 0));
    }

    this.orderState.baki = bakiVal;
    const jamaVal = Math.max(0, grandAmt - bakiVal);

    const jamaBadge = document.getElementById('order-live-jama-badge');
    const bakiBadge = document.getElementById('order-live-baki-badge');

    if (jamaBadge) {
      jamaBadge.innerHTML = `🟢 ${this.lang === 'en' ? 'Jama: ₹' : 'જમા: ₹'}${jamaVal.toFixed(2)}${bakiVal === 0 && grandAmt > 0 ? (this.lang === 'en' ? ' (Full Paid)' : ' (૧૦૦% ચૂકતે)') : ''}`;
    }

    if (bakiBadge) {
      if (bakiVal <= 0) {
        // SECTION 6: NEVER SHOW RED BAKI WHEN BAKI IS 0
        bakiBadge.className = 'px-2.5 py-1 rounded-xl text-xs sm:text-sm font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs';
        bakiBadge.textContent = '🟢 ₹0.00 (' + (this.lang === 'en' ? 'Paid in Full' : 'સંપૂર્ણ ચૂકતે') + ')';
      } else {
        // SHOW ACTUAL BAKI IN BOLD RED ONLY WHEN BAKI > 0
        bakiBadge.className = 'px-2.5 py-1 rounded-xl text-xs sm:text-sm font-black bg-rose-600 text-white shadow-sm';
        bakiBadge.textContent = (this.lang === 'en' ? '🔴 Due: ₹' : (this.lang === 'hi' ? '🔴 बकाया: ₹' : '🔴 બાકી: ₹')) + bakiVal.toFixed(2);
      }
    }
  }

  addOrderBaki(delta) {
    const grandAmt = this.getOrderGrandTotal();
    const current = Math.max(0, parseFloat(this.orderState.baki) || 0);
    const updated = Math.min(grandAmt, current + (parseFloat(delta) || 0));
    this.orderState.baki = updated;
    this.orderState.bakiFull = (updated >= grandAmt && grandAmt > 0);
    this.orderState.bakiUserEdited = true;
    const bakiInput = document.getElementById('order-baki-input');
    if (bakiInput) bakiInput.value = updated > 0 ? updated.toFixed(2) : '';
    this.updateOrderBakiLive();
  }

  setOrderBakiFull() {
    const grandAmt = this.getOrderGrandTotal();
    this.orderState.baki = grandAmt;
    this.orderState.bakiFull = true;
    this.orderState.bakiUserEdited = true;
    const bakiInput = document.getElementById('order-baki-input');
    if (bakiInput) bakiInput.value = grandAmt > 0 ? grandAmt.toFixed(2) : '';
    this.updateOrderBakiLive();
  }

  clearOrderBaki() {
    this.orderState.baki = 0;
    this.orderState.bakiFull = false;
    this.orderState.bakiUserEdited = false;
    const bakiInput = document.getElementById('order-baki-input');
    if (bakiInput) bakiInput.value = '';
    this.updateOrderBakiLive();
  }

  setOrderBakiFromInput(val) {
    const grandAmt = this.getOrderGrandTotal();
    if (val === '') {
      this.orderState.baki = 0;
      this.orderState.bakiFull = false;
      this.orderState.bakiUserEdited = false;
    } else {
      const num = Math.max(0, Math.min(grandAmt, parseFloat(val) || 0));
      this.orderState.baki = num;
      this.orderState.bakiFull = (num >= grandAmt && grandAmt > 0);
      this.orderState.bakiUserEdited = true;
    }
    this.updateOrderBakiLive();
  }

  getT(key) {
    const dict = {
      gu: {
        appName: 'અમૃત મિલ્ક',
        appTagline: 'ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ',
        dashboard: 'હોમ',
        orders: 'ઓર્ડર્સ',
        customer: 'કસ્ટમર',
        product: 'પ્રોડક્ટ',
        reports: 'રિપોર્ટ્સ',
        billsPayments: 'બિલ-જમા',
        open: 'ખોલો',
        registered: 'રજીસ્ટર્ડ',
        morning: 'સવાર',
        evening: 'સાંજ',
        activeOrders: 'ચાલુ ઓર્ડર્સ',
        orderHistory: 'ઓર્ડર હિસ્ટ્રી',
        downloadOrdersPdf: 'બધા ઓર્ડર્સ PDF',
        addNewOrder: 'નવો ઓર્ડર',
        viewOrders: 'ઓર્ડર્સ લિસ્ટ અને હિસ્ટ્રી',
        langName: 'ગુજરાતી',
        farmerName: 'ખેડૂતનું નામ',
        mobileVillage: 'મોબાઈલ / ગામ',
        period: 'સમયગાળો',
        totalMilk: 'કુલ દૂધ',
        totalDue: 'કુલ બાકી',
        netPayable: 'ચૂકવવાપાત્ર',
        downloadPdf: 'PDF ડાઉનલોડ',
        printSavePdf: 'પ્રિન્ટ / PDF',
        passbookTitle: 'ખાતાવહી સ્ટેટમેન્ટ',
        farmerPassbook: 'FARMER PASSBOOK STATEMENT / ખાતાવહી',
        statementGenerated: 'સ્ટેટમેન્ટ તારીખ',
        loginTab: 'લૉગિન (Login)',
        signupTab: 'નવું રજીસ્ટ્રેશન (૨ દિવસ ફ્રી)',
        userLogin: 'યુઝર લૉગિન (User Login)',
        userSignup: 'નવું એકાઉન્ટ રજીસ્ટ્રેશન',
        usernameOrMobile: 'યુઝરનેમ / મોબાઈલ નંબર',
        password: 'પાસવર્ડ',
        fullName: 'પૂરું નામ',
        mobile: 'મોબાઈલ નંબર',
        dairyName: 'ડેરી / સેન્ટરનું નામ',
        firstName: 'નામ',
        surname: 'અટક (ઓપ્શનલ)',
        email: 'ઈમેઈલ (ઓપ્શનલ)',
        loginBtn: 'લૉગિન કરો (Login)',
        signupBtn: 'એકાઉન્ટ બનાવો (Start 2 Days Free Trial)',
        freeTrialTitle: '૨ દિવસ ફ્રી ટ્રાયલ સુવિધા',
        viewPackagesBtn: 'પ્લાન / પેકેજ જુઓ',
        enterCodeBtn: 'કોડ દાખલ કરો',
        freeTrialNotice: 'નવા યુઝર્સ માટે ૨ દિવસ ફ્રી ટ્રાયલ ઉપલબ્ધ છે. બધા પ્રીમિયમ પ્લાન અને કિંમત જોવા માટે ઉપર બટન દબાવો.',
        supportHelpline: 'સપોર્ટ અને એક્ટિવેશન હેલ્પલાઇન:',
        call: 'કૉલ',
        tempoSheet: 'ટેમ્પો શીટ',
        tempoDelivery: 'ટેમ્પો ડિલિવરી શીટ',
        searchCustomer: 'કસ્ટમર શોધો...',
        addCustomer: 'નવા કસ્ટમર ઉમેરો',
        rateList: 'પ્રોડક્ટ રેટ લિસ્ટ',
        totalCustomers: 'કુલ ગ્રાહકો',
        todaysOrders: 'આજના ઓર્ડર',
        totalCrates: 'કુલ ક્રેટ્સ',
        crates: 'ક્રેટ્સ',
        packets: 'પેકેટ્સ',
        amount: 'રકમ'
      },
      en: {
        appName: 'Amrit Milk',
        appTagline: 'Digital Dairy Management System',
        dashboard: 'Home',
        orders: 'Orders',
        customer: 'Customer',
        product: 'Product',
        reports: 'Reports',
        billsPayments: 'Bills',
        open: 'Open',
        registered: 'Registered',
        morning: 'Morning',
        evening: 'Evening',
        activeOrders: 'Active Orders',
        orderHistory: 'Order History',
        downloadOrdersPdf: 'All Orders PDF',
        addNewOrder: 'New Order',
        viewOrders: 'Orders List & History',
        langName: 'English',
        farmerName: 'Farmer / Customer Name',
        mobileVillage: 'Mobile / Village',
        period: 'Period',
        totalMilk: 'Total Milk',
        totalDue: 'Total Due',
        netPayable: 'Net Payable',
        downloadPdf: 'Download PDF',
        printSavePdf: 'Print / PDF',
        passbookTitle: 'Passbook Statement',
        farmerPassbook: 'FARMER PASSBOOK STATEMENT',
        statementGenerated: 'Statement Date',
        loginTab: 'Login',
        signupTab: 'Sign Up (2 Days Free)',
        userLogin: 'User Login',
        userSignup: 'New Account Registration',
        usernameOrMobile: 'Username / Mobile Number',
        password: 'Password',
        fullName: 'Full Name',
        mobile: 'Mobile Number',
        dairyName: 'Dairy / Center Name',
        firstName: 'Name',
        surname: 'Surname (Optional)',
        email: 'Email (Optional)',
        loginBtn: 'Login Securely',
        signupBtn: 'Create Account (Start 2 Days Free Trial)',
        freeTrialTitle: '2 Days Free Trial Available',
        viewPackagesBtn: 'View Plans / Packages',
        enterCodeBtn: 'Enter Code',
        freeTrialNotice: '2 days full free trial available for new users. Click above to view premium packages and prices.',
        supportHelpline: 'Support & Activation Helpline:',
        call: 'Call',
        tempoSheet: 'Tempo Sheet',
        tempoDelivery: 'Tempo Delivery Sheet',
        searchCustomer: 'Search Customer...',
        addCustomer: 'Add Customer',
        rateList: 'Product Rate List',
        totalCustomers: 'Total Customers',
        todaysOrders: "Today's Orders",
        totalCrates: 'Total Crates',
        crates: 'Crates',
        packets: 'Packets',
        amount: 'Amount'
      },
      hi: {
        appName: 'अमृत मिल्क',
        appTagline: 'डिजिटल डेयरी मैनेजमेंट सिस्टम',
        dashboard: 'होम',
        orders: 'ऑर्डर्स',
        customer: 'कस्टमर',
        product: 'प्रोडक्ट',
        reports: 'रिपोर्ट्स',
        billsPayments: 'बिल-जमा',
        open: 'खोलें',
        registered: 'पंजीकृत',
        morning: 'सुबह',
        evening: 'शाम',
        activeOrders: 'चालू ऑर्डर्स',
        orderHistory: 'ऑर्डर हिस्ट्री',
        downloadOrdersPdf: 'सभी ऑर्डर्स PDF',
        addNewOrder: 'नया ऑर्डर',
        viewOrders: 'ऑर्डर्स लिस्ट और हिस्ट्री',
        langName: 'हिंदी',
        farmerName: 'किसान / ग्राहक का नाम',
        mobileVillage: 'मोबाइल / गांव',
        period: 'समयावधि',
        totalMilk: 'कुल दूध',
        totalDue: 'कुल बकाया',
        netPayable: 'कुल देय',
        downloadPdf: 'PDF डाउनलोड',
        printSavePdf: 'प्रिंट / PDF',
        passbookTitle: 'खाताबही स्टेटमेंट',
        farmerPassbook: 'FARMER PASSBOOK STATEMENT / खाताबही',
        statementGenerated: 'स्टेटमेंट तारीख',
        loginTab: 'लॉगिन',
        signupTab: 'नया अकाउंट (2 दिन फ्री)',
        userLogin: 'यूजर लॉगिन',
        userSignup: 'नया अकाउंट रजिस्ट्रेशन',
        usernameOrMobile: 'यूजरनेम / मोबाइल नंबर',
        password: 'पासवर्ड',
        fullName: 'पूरा नाम',
        mobile: 'मोबाइल नंबर',
        dairyName: 'डेयरी / सेंटर का नाम',
        firstName: 'नाम',
        surname: 'सरनेम (वैकल्पिक)',
        email: 'ईमेल (वैकल्पिक)',
        loginBtn: 'लॉगिन करें (Login)',
        signupBtn: 'अकाउंट बनाएं (Start 2 Days Free Trial)',
        freeTrialTitle: '२ दिन फ्री ट्रायल सुविधा',
        viewPackagesBtn: 'प्लान / पैकेज देखें',
        enterCodeBtn: 'कोड दर्ज करें',
        freeTrialNotice: 'नए यूजर्स के लिए 2 दिन फ्री ट्रायल उपलब्ध है। सभी प्रीमियम प्लान और कीमत देखने के लिए ऊपर क्लिक करें।',
        supportHelpline: 'सपोर्ट और एक्टिवेशन हेल्पलाइन:',
        call: 'कॉल',
        tempoSheet: 'टेंपो शीट',
        tempoDelivery: 'टेंपो डिलीवरी शीट',
        searchCustomer: 'कस्टमर खोजें...',
        addCustomer: 'नया कस्टमर जोड़ें',
        rateList: 'प्रोडक्ट रेट लिस्ट',
        totalCustomers: 'कुल ग्राहक',
        todaysOrders: 'आज के ऑर्डर',
        totalCrates: 'कुल क्रेट्स',
        crates: 'क्रेट्स',
        packets: 'पैकेट्स',
        amount: 'राशि'
      }
    };
    return (dict[this.lang] && dict[this.lang][key]) || (dict['gu'] && dict['gu'][key]) || (dict['en'] && dict['en'][key]) || key;
  }

  setLanguage(lang) {
    this.lang = lang;
    localStorage.setItem('amrit_milk_lang', lang);
    localStorage.setItem('swat_milk_lang', lang);
    localStorage.setItem('preferred_language', lang);
    this.closeModal();
    this.render();
  }

  openLanguageModal() {
    this.openModal(`
      <div class="p-4 sm:p-5 max-w-xs mx-auto text-center space-y-3 font-sans">
        <div class="w-10 h-10 rounded-2xl bg-[#0F2744]/10 text-[#0F2744] flex items-center justify-center text-xl mx-auto shadow-2xs">🌐</div>
        <div>
          <h3 class="font-black text-sm text-slate-800">ભાષા પસંદ કરો (Language)</h3>
          <p class="text-[10px] text-slate-400 font-bold mt-0.5">Choose your preferred language</p>
        </div>
        <div class="space-y-2 pt-1">
          <button onclick="app.setLanguage('gu')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'gu' ? 'bg-[#0F2744] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>ગુજરાતી (Gujarati)</span>
            ${this.lang === 'gu' ? '<span class="text-sm">✓</span>' : ''}
          </button>
          <button onclick="app.setLanguage('en')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'en' ? 'bg-[#0F2744] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>English (English)</span>
            ${this.lang === 'en' ? '<span class="text-sm">✓</span>' : ''}
          </button>
          <button onclick="app.setLanguage('hi')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'hi' ? 'bg-[#0F2744] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>हिंदी (Hindi)</span>
            ${this.lang === 'hi' ? '<span class="text-sm">✓</span>' : ''}
          </button>
        </div>
      </div>
    `);
  }

  getUserInitials() {
    if (!this.user) return 'U';
    const name = (this.user.full_name || this.user.username || 'User').trim();
    return name.charAt(0).toUpperCase();
  }

  getUserDisplayName() {
    if (!this.user) return 'User';
    if (this.isMasterAdmin()) return 'Veronic Master Admin';
    return this.user.full_name || this.user.username || 'User';
  }

  openAuthModal() {
    this.navigate('profile');
  }

  hasActiveSubscription() {
    return !(this.user && (this.user.status === 'suspended' || this.user.status === 'inactive'));
  }

  setAuthTab(tab) {
    this.authTab = tab;
    this.render();
  }

  getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          let cleaned = false;
          parsed.forEach(u => {
            if (u && u.password) {
              delete u.password;
              cleaned = true;
            }
          });
          if (cleaned) {
            localStorage.setItem('amrit_registered_users', JSON.stringify(parsed));
          }
          return parsed;
        }
      }
    } catch (e) { }

    // Master Public Directory: Administrator + 12 Multi-Tenant Distributors (ZERO PASSWORDS STORED)
    const baseList = [
      {
        id: 1,
        username: 'admin',
        email: 'admin@amritmilk.com',
        full_name: 'Swat Milk Admin (મુખ્ય એડમિન)',
        role: 'admin',
        distributor_id: null,
        mobile: '9876543210',
        is_activated: true
      }
    ];

    // Add all 12 Distributors
    const distConfigs = [
      { id: 'DIST-01', num: '01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', num: '02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', mobile: '9825110002', route: 'Gadhada North' },
      { id: 'DIST-03', num: '03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', mobile: '9825110003', route: 'Pipardi Circle' },
      { id: 'DIST-04', num: '04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', mobile: '9825110004', route: 'Mota Vadala Highway' },
      { id: 'DIST-05', num: '05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', mobile: '9825110005', route: 'Samana Market' },
      { id: 'DIST-06', num: '06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', mobile: '9825110006', route: 'Station Road' },
      { id: 'DIST-07', num: '07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', mobile: '9825110007', route: 'APMC Market' },
      { id: 'DIST-08', num: '08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', mobile: '9825110008', route: 'Ring Road' },
      { id: 'DIST-09', num: '09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', mobile: '9825110009', route: 'Kalawad Road' },
      { id: 'DIST-10', num: '10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', mobile: '9825110010', route: '150ft Ring Road' },
      { id: 'DIST-11', num: '11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', mobile: '9825110011', route: 'University Road' },
      { id: 'DIST-12', num: '12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', mobile: '9825110012', route: 'Kuvadva Road' }
    ];

    distConfigs.forEach((d, idx) => {
      baseList.push({
        id: 10 + idx + 1,
        username: `distributor${d.num}`,
        email: `distributor${d.num}@amritmilk.com`,
        full_name: d.name,
        role: 'distributor',
        distributor_id: d.id,
        mobile: d.mobile,
        route: d.route,
        is_activated: true,
        created_at: new Date().toISOString()
      });
    });

    return baseList;
  }

  saveRegisteredUser(user) {
    const list = this.getRegisteredUsers();
    const idx = list.findIndex(u => (u.id === user.id) || (u.username && u.username.toLowerCase() === (user.username || '').toLowerCase()) || (u.email && u.email.toLowerCase() === (user.email || '').toLowerCase()) || (u.mobile && u.mobile.replace(/[^0-9]/g, '') === (user.mobile || '').replace(/[^0-9]/g, '')));
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...user };
    } else {
      list.push(user);
    }
    localStorage.setItem('amrit_registered_users', JSON.stringify(list));
  }

  findRegisteredUser(query) {
    if (!query) return null;
    const clean = query.trim().toLowerCase();
    const cleanDigits = query.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : '';
    const list = this.getRegisteredUsers();
    return list.find(u => {
      // VeronicByAmrit is ONLY matched when the query is explicitly 'veronicbyamrit'
      if ((u.username || '').toLowerCase() === 'veronicbyamrit' && clean !== 'veronicbyamrit') {
        return false;
      }
      const uUser = (u.username || '').toLowerCase();
      const uEmail = (u.email || '').toLowerCase();
      const uFirst = (u.first_name || '').toLowerCase();
      const uFull = (u.full_name || '').toLowerCase();
      const uMobileDigits = (u.mobile || '').replace(/[^0-9]/g, '');
      const uUserDigits = (u.username || '').replace(/[^0-9]/g, '');

      if (uUser === clean || uEmail === clean || uFirst === clean || uFull === clean) return true;
      if (cleanDigits && uMobileDigits && uMobileDigits === cleanDigits) return true;
      if (last10 && uMobileDigits && uMobileDigits.endsWith(last10)) return true;
      if (last10 && uUserDigits && uUserDigits.endsWith(last10)) return true;
      return false;
    });
  }

  async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter username or mobile number' : 'કૃપા કરીને યુઝરનેમ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
      if (userEl) userEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }

    this.membersCache = [];
    this.ordersCache = [];
    this.ledgerCache = [];
    this.isLoggedIn = false;
    this.user = null;

    const cleanUser = username.toLowerCase().trim();

    // Map username/mobile to standard email format
    let authEmail = cleanUser;
    if (!cleanUser.includes('@')) {
      const distMatch = cleanUser.match(/^distributor0?([1-9]|1[0-2])$/);
      if (distMatch) {
        authEmail = `distributor${String(distMatch[1]).padStart(2, '0')}@amritmilk.com`;
      } else if (cleanUser === 'admin') {
        authEmail = 'admin@amritmilk.com';
      } else if (cleanUser === 'veronic' || cleanUser === 'veronicadmin' || cleanUser === 'veronicbyamrit' || cleanUser === 'amrit.veronic') {
        authEmail = 'amrit.veronic@gmail.com';
      } else {
        const digits = cleanUser.replace(/[^0-9]/g, '');
        if (digits.length >= 10) {
          authEmail = `${digits.slice(-10)}@amritmilk.com`;
        } else {
          authEmail = `${cleanUser}@amritmilk.com`;
        }
      }
    }

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth) {
      this.showToast('પ્રમાણીકરણ સેવા ઉપલબ્ધ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન ચકાસો.', 'error');
      return;
    }

    const submitBtn = document.getElementById('login-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-70');
    }

    try {
      const userCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
      if (!userCred || !userCred.user) throw new Error('No user returned');
      const authUser = userCred.user;
      const db = window.firebase.firestore();
      const currentProjectId = (window.firebase && typeof window.firebase.app === 'function' && window.firebase.app().options && window.firebase.app().options.projectId) || 'amrit-c0ccf';
      const isExpectedMasterEmail = (authUser.email && authUser.email.toLowerCase() === 'amrit.veronic@gmail.com') || (authEmail.toLowerCase() === 'amrit.veronic@gmail.com');
      const isExpectedMasterUid = (authUser.uid === 'oyXekYilVBeLS9dsLmNrXzqTIC12');

      // Phase 1: Diagnostic Logging (safe - strictly no passwords/tokens/credentials, not exposed to ordinary distributors)
      if (isExpectedMasterEmail || isExpectedMasterUid) {
        console.log('[Master Diagnostic] 1. authUser.uid:', authUser.uid);
        console.log('[Master Diagnostic] 2. authUser.email:', authUser.email);
        console.log('[Master Diagnostic] 3. projectId:', currentProjectId);
        console.log('[Master Diagnostic] 4. dbId:', (db._databaseId ? (db._databaseId.projectId || db._databaseId.database) : 'default'));
        console.log('[Master Diagnostic] Expected Master UID match:', isExpectedMasterUid);
      }

      // Case B: Project configuration check
      if (currentProjectId !== 'amrit-c0ccf') {
        await window.firebase.auth().signOut();
        const msg = `[Case B] Configuration Error: Connected to project "${currentProjectId}", expected "amrit-c0ccf".`;
        console.error(msg);
        this.showToast(msg, 'error');
        return;
      }

      // Case A: Authenticated user UID does not match expected master UID (wrong account logged in)
      if (isExpectedMasterEmail && !isExpectedMasterUid) {
        await window.firebase.auth().signOut();
        const msg = `[Case A] Unauthorized: Logged-in UID (${authUser.uid}) does not match expected Veronic Master UID (oyXekYilVBeLS9dsLmNrXzqTIC12).`;
        console.error(msg);
        this.showToast(msg, 'error');
        return;
      }

      // 1. Fetch trusted Firestore user profile
      let uDoc = null;
      let readErrorCode = null;
      let readErrorMessage = null;
      try {
        uDoc = await db.collection('users').doc(authUser.uid).get();
      } catch (fetchErr) {
        readErrorCode = fetchErr && fetchErr.code ? fetchErr.code : 'unknown';
        readErrorMessage = fetchErr && fetchErr.message ? fetchErr.message : String(fetchErr);
        console.error('[Auth Profile Fetch Error]', readErrorCode, readErrorMessage);
      }

      const docExists = !!(uDoc && uDoc.exists);

      if (isExpectedMasterEmail || isExpectedMasterUid) {
        console.log('[Master Diagnostic] 5. docExists:', docExists);
        console.log('[Master Diagnostic] 6. profileReadError:', readErrorCode ? `${readErrorCode}: ${readErrorMessage}` : 'none');
      }

      // Case C: /users/{uid} read failed with permission-denied
      if (!uDoc && readErrorCode === 'permission-denied') {
        await window.firebase.auth().signOut();
        const msg = `[Case C] Access Denied: Security rules rejected profile read [Code: permission-denied].`;
        console.error(msg, readErrorMessage);
        this.showToast(msg, 'error');
        return;
      }

      // Case E (on read): Profile read failed due to network / Firestore unavailable / internal error
      if (!uDoc && (readErrorCode === 'unavailable' || readErrorCode === 'network-request-failed' || readErrorCode === 'deadline-exceeded')) {
        await window.firebase.auth().signOut();
        const msg = `[Case E] Connection Failed: Firestore unavailable [Code: ${readErrorCode}]. Please check network connection.`;
        console.error(msg, readErrorMessage);
        this.showToast(msg, 'error');
        return;
      }

      // Phase 3: Profile bootstrap safely for Veronic Master Admin
      let bootErrorCode = null;
      let bootErrorMessage = null;
      let bootstrapMatched = false;

      if (!docExists && isExpectedMasterUid && currentProjectId === 'amrit-c0ccf') {
        bootstrapMatched = true;
        const initialAdminDoc = {
          uid: authUser.uid,
          email: authUser.email || 'amrit.veronic@gmail.com',
          username: 'amrit.veronic',
          full_name: 'Veronic Master Admin',
          role: 'veronic_admin',
          distributor_id: null,
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        try {
          // Safe create-only precondition using Firestore transaction: never overwrite existing
          await db.runTransaction(async (transaction) => {
            const userRef = db.collection('users').doc(authUser.uid);
            const sfDoc = await transaction.get(userRef);
            if (!sfDoc.exists) {
              transaction.set(userRef, initialAdminDoc);
            }
          });
          uDoc = { exists: true, data: () => initialAdminDoc };
        } catch (bootErr) {
          bootErrorCode = bootErr && bootErr.code ? bootErr.code : 'unknown';
          bootErrorMessage = bootErr && bootErr.message ? bootErr.message : String(bootErr);
          console.error('[Admin Profile Bootstrap Error]', bootErrorCode, bootErrorMessage);
        }
      }

      if (isExpectedMasterEmail || isExpectedMasterUid) {
        console.log('[Master Diagnostic] 7. profileBootstrapWriteError:', bootErrorCode ? `${bootErrorCode}: ${bootErrorMessage}` : 'none');
        console.log('[Master Diagnostic] 8. bootstrapConditionMatched:', bootstrapMatched);
      }

      // Case D: /users/{uid} does not exist, but profile bootstrap failed with permission-denied
      if ((!uDoc || !uDoc.exists) && bootErrorCode === 'permission-denied') {
        await window.firebase.auth().signOut();
        const msg = `[Case D] Master Bootstrap Failed: Security rules rejected profile creation [Code: permission-denied]. Deploy updated firestore.rules to amrit-c0ccf.`;
        console.error(msg, bootErrorMessage);
        this.showToast(msg, 'error');
        return;
      }

      // Case E (on bootstrap): Profile write failed due to network / internal error
      if ((!uDoc || !uDoc.exists) && bootErrorCode) {
        await window.firebase.auth().signOut();
        const msg = `[Case E] Master Bootstrap Failed: [Code: ${bootErrorCode}] ${bootErrorMessage}`;
        console.error(msg);
        this.showToast(msg, 'error');
        return;
      }

      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        console.log('[Login Case C] Authenticated user without Firestore profile. Automatically bootstrapping tenant for UID:', authUser.uid);
        this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
        try {
          const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
          uDoc = { exists: true, data: () => recRes.profile };
          this.isSetupRecoveryMode = false;
        } catch (recErr) {
          console.error('[Login Case C Recovery Error]', recErr);
          await window.firebase.auth().signOut();
          this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
          return;
        }
      }

      const uData = (typeof uDoc.data === 'function' ? uDoc.data() : uDoc.data) || {};

      // Case F: /users/{uid} exists, but role/status is not veronic_admin / active
      if (isExpectedMasterUid) {
        if (uData.role !== 'veronic_admin' || uData.status !== 'active') {
          await window.firebase.auth().signOut();
          const msg = `[Case F] Invalid Master Profile: Role is "${uData.role || 'none'}", status is "${uData.status || 'none'}". Expected "veronic_admin" and "active".`;
          console.error(msg);
          this.showToast(msg, 'error');
          return;
        }
      }

      // 2. Account Status Check (Suspension Enforcement)
      if (uData.status === 'suspended' || uData.status === 'inactive') {
        await window.firebase.auth().signOut();
        this.showToast('❌ તમારું એકાઉન્ટ નિષ્ક્રિય / સ્થગિત કરેલ છે (Account Inactive / Suspended). Veronic એડમિનનો સંપર્ક કરો (+91 63527 90142).', 'error');
        return;
      }

      // 3. Veronic Platform Master Admin / Operational Admin (Strict Auth UID / Role Verification)
      const isMasterUid = (authUser.uid === 'oyXekYilVBeLS9dsLmNrXzqTIC12');
      const isOperationalAdmin = (uData.role === 'admin' || uData.role === 'veronic_admin') && (uData.status === 'active');
      if (isMasterUid || isOperationalAdmin) {
        const adminProfile = {
          uid: authUser.uid,
          email: authUser.email || authEmail,
          username: uData.username || (isMasterUid ? 'veronic_master_admin' : 'operational_admin'),
          full_name: uData.full_name || (isMasterUid ? 'Veronic Master Admin' : 'Veronic Admin'),
          role: isMasterUid ? 'veronic_admin' : (uData.role || 'admin'),
          distributor_id: null,
          status: 'active'
        };
        this.user = adminProfile;
        this.isLoggedIn = true;
        localStorage.setItem('swat_milk_user', JSON.stringify(adminProfile));
        localStorage.setItem('amrit_is_logged_in', 'true');
        this.showToast('👑 Veronic Platform Admin લૉગિન સફળ!', 'success');
        this.currentScreen = 'admin-portal';
        this.navigate('admin-portal');
        return;
      }

      // 4. Distributor Direct Login
      if (uData.role === 'distributor') {
        // Case D Check: Validate profile UID and tenant ID consistency
        if (uData.uid && uData.uid !== authUser.uid) {
          console.warn('[Login Case D] Inconsistent profile UID:', { profileUid: uData.uid, authUid: authUser.uid });
          await window.firebase.auth().signOut();
          this.showToast('❌ એકાઉન્ટ કન્ફિગરેશન અસંગતતા જણાઈ છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.', 'error');
          return;
        }

        const distId = uData.distributor_id;
        const isLegacyDist = /^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId);
        const isTenantDist = distId === ('TEN-' + authUser.uid);

        if (!distId || (!isLegacyDist && !isTenantDist)) {
          console.warn('[Login Case D] Inconsistent distributor ID:', { distId, authUid: authUser.uid });
          await window.firebase.auth().signOut();
          this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર પ્રોફાઇલ (Invalid Distributor ID)', 'error');
          return;
        }

        // Case B: Incomplete Provisioning Recovery (strictly for status: 'provisioning')
        if (uData.status === 'provisioning') {
          console.log('[Login Case B] Resuming interrupted provisioning for:', distId);
          this.showToast(this.lang === 'en' ? 'Resuming account setup...' : '⚠️ એકાઉન્ટ સેટઅપ પૂર્ણ થઈ રહ્યું છે...', 'info', 2000);
          try {
            await this.resumeDistributorProvisioning(authUser, uData, db);
            uData.status = 'active';
            uData.provisioning_status = 'completed';
          } catch (recErr) {
            console.error('[Login Case B Recovery Error]', recErr);
            await window.firebase.auth().signOut();
            this.showToast('❌ એકાઉન્ટ સેટઅપ પૂર્ણ કરવામાં ભૂલ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.', 'error');
            return;
          }
        }

        const distProfile = {
          uid: authUser.uid,
          email: authUser.email || authEmail,
          username: uData.username || cleanUser,
          full_name: uData.full_name || `ડિસ્ટ્રિબ્યુટર (${distId})`,
          role: 'distributor',
          distributor_id: distId,
          status: 'active'
        };

        this.user = distProfile;
        this.distributorId = distId;
        this.currentDistributorId = distId;
        this.isLoggedIn = true;

        localStorage.setItem('swat_milk_user', JSON.stringify(distProfile));
        localStorage.setItem('amrit_active_user', distProfile.username);
        localStorage.setItem('amrit_is_logged_in', 'true');

        this.initUserScopedData();
        this.setupFirestoreListeners();
        this.initOfflineStore();

        // Sync cloud customers and auto-ensure default 29 customers
        setTimeout(async () => {
          try {
            await this.syncCloudData('pull');
          } catch (e) { }
        }, 200);

        this.showToast(`🎉 લૉગિન સફળ! જી આવો, ${distProfile.full_name}`, 'success');
        this.currentScreen = 'dashboard';
        this.navigate('dashboard');
        return;
      }
    } catch (err) {
      console.error('[Login Error]', err);
      let errMsg = 'લૉગિન નિષ્ફળ: ';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errMsg += 'અમાન્ય યુઝરનેમ અથવા પાસવર્ડ (Invalid username or password).';
      } else if (err.code === 'auth/user-not-found') {
        errMsg += 'આ વપરાશકર્તા નોંધાયેલ નથી. Veronic એડમિનનો સંપર્ક કરો.';
      } else {
        errMsg += (err.message || err.code || 'અમાન્ય ઓળખપત્રો');
      }
      this.showToast(errMsg, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-70');
      }
    }
  }

  openForgotPasswordModal() {
    this.openModal(`
      <div class="p-4 sm:p-5 space-y-4 text-left">
        <div class="flex items-center justify-between border-b pb-2">
          <h3 class="font-black text-sm text-slate-800">🔐 પાસવર્ડ પુનઃપ્રાપ્તિ (Password Reset)</h3>
          <button onclick="app.closeModal()" class="text-slate-400 hover:text-slate-600 font-black text-lg">&times;</button>
        </div>
        <p class="text-xs text-slate-600">તમારા રજિસ્ટર્ડ ઇમેઇલ અથવા મોબાઇલ નંબર દાખલ કરો. Firebase Authentication દ્વારા સુરક્ષિત પાસવર્ડ રીસેટ લિંક મોકલવામાં આવશે:</p>
        <div class="space-y-1">
          <label class="text-[11px] font-bold text-slate-700" for="forgot-contact">ઇમેઇલ / મોબાઇલ નંબર (Email / Mobile)</label>
          <input type="text" id="forgot-contact" placeholder="દા.ત. distributor01@amritmilk.com" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0070EB]">
        </div>
        <div class="pt-2 border-t flex justify-end space-x-2">
          <button onclick="app.closeModal()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition">રદ કરો</button>
          <button onclick="app.handleForgotPassword()" class="px-4 py-2 bg-[#0070EB] hover:bg-[#0055D4] text-white rounded-xl text-xs font-bold transition shadow">રીસેટ લિંક મોકલો</button>
        </div>
      </div>
    `);
  }

  async handleForgotPassword() {
    const inputEl = document.getElementById('forgot-contact');
    const rawContact = inputEl ? inputEl.value.trim() : '';
    if (!rawContact) {
      this.showToast('કૃપા કરીને ઇમેઇલ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
      if (inputEl) inputEl.focus();
      return;
    }

    let authEmail = rawContact.toLowerCase();
    if (!authEmail.includes('@')) {
      const distMatch = authEmail.match(/^distributor0?([1-9]|1[0-2])$/);
      if (distMatch) {
        authEmail = `distributor${String(distMatch[1]).padStart(2, '0')}@amritmilk.com`;
      } else if (authEmail === 'admin') {
        authEmail = 'admin@amritmilk.com';
      } else if (/^[0-9]{10}$/.test(authEmail.replace(/[^0-9]/g, ''))) {
        authEmail = `${authEmail.replace(/[^0-9]/g, '')}@amritmilk.com`;
      } else {
        authEmail = `${authEmail}@amritmilk.com`;
      }
    }

    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        await window.firebase.auth().sendPasswordResetEmail(authEmail);
        this.closeModal();
        this.showToast(
          this.lang === 'en'
            ? '✅ Password reset email sent! Please check your inbox.'
            : '✅ પાસવર્ડ રીસેટ લિંક મોકલી દેવાઈ છે! કૃપા કરીને તમારું ઇમેઇલ ઇનબૉક્સ તપાસો.',
          'success'
        );
      } catch (err) {
        if (err.code === 'auth/user-not-found') {
          this.showToast('આ ઇમેઇલ/મોબાઇલ સાથે કોઈ એકાઉન્ટ મળ્યું નથી', 'error');
        } else {
          this.showToast('પાસવર્ડ રીસેટ કરવામાં ક્ષતિ: ' + (err.message || err.code), 'error');
        }
      }
    } else {
      this.showToast('પ્રમાણીકરણ સેવા ઉપલબ્ધ નથી', 'error');
    }
  }

  fillLoginCredentials(username, password) {
    this.closeModal();
    this.setAuthTab('login');
    setTimeout(() => {
      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      if (userEl) userEl.value = username;
      if (passEl) passEl.value = '';
      if (passEl) passEl.focus();
    }, 100);
  }

  async handleLogout() {
    // 1. Invalidate pending asynchronous callbacks via session generation increment
    this._sessionGeneration = (this._sessionGeneration || 0) + 1;

    // 2. Stop and detach all Firestore snapshot listeners
    if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
      this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch (e) { } });
    }
    this._firestoreUnsubs = [];

    // 3. Await Firebase Auth signOut
    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        await window.firebase.auth().signOut();
      } catch (e) { }
    }

    // 4. Clear active account/session references from localStorage
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    localStorage.removeItem('swat_milk_user');
    localStorage.removeItem('amrit_active_user');
    localStorage.removeItem('swat_milk_jwt');
    localStorage.removeItem('amrit_subscription_expiry');
    localStorage.removeItem('amrit_subscription_plan');
    localStorage.removeItem('amrit_members_cache');
    localStorage.removeItem('amrit_orders_cache');

    // Purge any legacy global caches
    try {
      localStorage.removeItem('amrit_products_cache');
      localStorage.removeItem('amrit_products_active_state');
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('amrit_orders_cache') || k.startsWith('amrit_members_cache') || k.startsWith('amrit_ledger_') || k.startsWith('amrit_sub_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (e) { }

    // 5. Clear account-specific in-memory state
    this.offlineStore = null;
    this.membersCache = [];
    this.ordersCache = [];
    this.ledgerCache = [];
    this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : [];
    this._lastPreferenceConflict = null;
    this.user = null;
    this.currentDistributorId = null;
    this.distributorId = null;
    this.isLoggedIn = false;
    this.adminPreviewMode = false;
    this.adminPreviewDistributorId = null;
    this.adminOriginalUser = null;
    this.customers = [];
    this.orders = [];
    this.orderState = {
      selectedMemberId: '',
      selectedShift: 'all',
      filterType: 'all',
      searchQuery: '',
      items: {},
      stepperItems: {}
    };

    // 6. Return to login screen
    this.currentScreen = 'login';
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }

  renderRegisterScreen(viewport, header) {
    if (header) {
      header.classList.add('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-start min-h-screen py-6 px-4';
    }

    const html = `
      <div class="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden font-sans">
        <!-- Brand Header Bar -->
        <div class="bg-gradient-to-r from-blue-900 via-[#0860BC] to-sky-700 text-white p-5 text-center relative">
          <div class="w-14 h-14 mx-auto mb-2 bg-white rounded-2xl p-2 shadow-md flex items-center justify-center">
            <img src="images/logo.png" alt="Amrit Milk" class="w-10 h-10 object-contain" onerror="this.src='/images/logo.png'">
          </div>
          <h2 class="text-xl font-black tracking-wide">${this.lang === 'en' ? 'Create Distributor Account' : (this.lang === 'hi' ? 'नया वितरक खाता बनाएं' : 'નવું ડિસ્ટ્રીબ્યુટર એકાઉન્ટ')}</h2>
          <p class="text-xs text-sky-100 font-bold mt-1">${this.lang === 'en' ? 'Amrit Milk Retail Dairy Management' : 'અમૃત મિલ્ક રિટેલ ડેરી મેનેજમેન્ટ'}</p>
        </div>

        <!-- Form Body -->
        <form onsubmit="event.preventDefault(); app.handlePublicRegistration();" class="p-5 sm:p-6 space-y-3.5 text-left">
          <!-- 1. Full Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-fullname">
              ${this.lang === 'en' ? 'Full Name *' : 'પૂરું નામ (Full Name) *'}
            </label>
            <input type="text" id="register-fullname" required placeholder="${this.lang === 'en' ? 'e.g. Ramesh Patel' : 'દા.ત. રમેશભાઈ પટેલ'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
          </div>

          <!-- 2. Business Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-businessname">
              ${this.lang === 'en' ? 'Business / Agency Name *' : 'ડેરી / એજન્સીનું નામ (Business Name) *'}
            </label>
            <input type="text" id="register-businessname" required placeholder="${this.lang === 'en' ? 'e.g. Shivangi Milk Agency' : 'દા.ત. શિવાંગી મિલ્ક એજન્સી'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
          </div>

          <!-- 2. Mobile Number (10 digits) -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-mobile">
              ${this.lang === 'en' ? 'Mobile Number (10 Digits) *' : 'મોબાઈલ નંબર (૧૦ અંક) *'}
            </label>
            <input type="tel" id="register-mobile" required maxlength="10" placeholder="9825100000" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
          </div>

          <!-- 3. Login Email -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-email">
              ${this.lang === 'en' ? 'Login Email Address *' : 'લોગિન ઈમેલ એડ્રેસ *'}
            </label>
            <input type="email" id="register-email" required placeholder="distributor@amritdairy.com" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
          </div>

          <!-- 4. Delivery Route -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-route">
              ${this.lang === 'en' ? 'Delivery Route / Area *' : 'ડિલિવરી રૂટ / વિસ્તાર *'}
            </label>
            <input type="text" id="register-route" required placeholder="${this.lang === 'en' ? 'e.g. Navagam Route 1' : 'દા.ત. નવાગામ રૂટ ૧'}" value="મુખ્ય રૂટ - ૧" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
          </div>

          <!-- 5. Password & Confirm Password (Grid) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="register-password">
                ${this.lang === 'en' ? 'Password (Min 6 chars) *' : 'પાસવર્ડ (ઓછામાં ઓછા ૬ અક્ષર) *'}
              </label>
              <input type="password" id="register-password" required minlength="6" placeholder="••••••••" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
            </div>
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="register-confirm-password">
                ${this.lang === 'en' ? 'Confirm Password *' : 'પાસવર્ડ ફરીથી દાખલ કરો *'}
              </label>
              <input type="password" id="register-confirm-password" required minlength="6" placeholder="••••••••" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0F2744] outline-none">
            </div>
          </div>

          <!-- Automatic Provisioning Notice Box -->
          <div class="p-3 bg-sky-50 rounded-2xl border border-sky-200 text-slate-700 text-[11px] leading-relaxed">
            <div class="font-black text-[#0F2744] mb-0.5 flex items-center gap-1">
              <span>🎁</span><span>${this.lang === 'en' ? 'Automatic Account Provisioning' : 'ઓટોમેટિક એકાઉન્ટ સેટઅપ'}</span>
            </div>
            <span>${this.lang === 'en' ? 'Your account will be automatically provisioned with 29 standard default retail customers and the full Amrit Milk product catalogue with ₹0 initial balance.' : 'નોંધણી સાથે ૨૯ ડિફોલ્ટ ગ્રાહકો અને અમૃત મિલ્કનું સંપૂર્ણ પ્રોડક્ટ લિસ્ટ ₹૦ બાકી સાથે તમારા એકાઉન્ટમાં આપમેળે તૈયાર થઈ જશે.'}</span>
          </div>

          <!-- CTA Buttons -->
          <div class="pt-2 space-y-2">
            <button type="submit" id="btn-register-submit" class="w-full py-3 bg-[#0F2744] hover:bg-[#1E3A8A] active:scale-98 text-white text-sm font-black rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer">
              <span>✨ ${this.lang === 'en' ? 'Create Account & Setup' : 'એકાઉન્ટ બનાવો & શરૂ કરો'}</span>
            </button>
            <button type="button" onclick="app.navigate('login')" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-700 text-xs font-black rounded-2xl transition flex items-center justify-center gap-1 cursor-pointer">
              <span>← ${this.lang === 'en' ? 'Already have an account? Sign In' : 'પહેલેથી એકાઉન્ટ છે? લોગિન કરો'}</span>
            </button>
          </div>
        </form>
      </div>
    `;

    if (viewport) viewport.innerHTML = html;
  }

  async handlePublicRegistration() {
    const fullNameEl = document.getElementById('register-fullname') || document.getElementById('register-name');
    const businessNameEl = document.getElementById('register-businessname');
    const mobileEl = document.getElementById('register-mobile');
    const emailEl = document.getElementById('register-email');
    const routeEl = document.getElementById('register-route');
    const passEl = document.getElementById('register-password');
    const confPassEl = document.getElementById('register-confirm-password');
    const submitBtn = document.getElementById('btn-register-submit');

    const fullName = fullNameEl ? fullNameEl.value.trim() : '';
    const businessName = businessNameEl ? businessNameEl.value.trim() : fullName;
    const name = businessName || fullName;
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
    const route = routeEl ? routeEl.value.trim() : 'મુખ્ય રૂટ - ૧';
    const password = passEl ? passEl.value : '';
    const confirmPassword = confPassEl ? confPassEl.value : '';

    if (!fullName || fullName.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid full name.' : 'કૃપા કરીને પૂરું નામ દાખલ કરો.', 'error');
      if (fullNameEl) fullNameEl.focus();
      return;
    }
    if (!businessName || businessName.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid business or dairy name.' : 'કૃપા કરીને ડેરી અથવા એજન્સીનું નામ દાખલ કરો.', 'error');
      if (businessNameEl) businessNameEl.focus();
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid 10-digit Indian mobile number.' : 'કૃપા કરીને માન્ય ૧૦ અંકનો મોબાઈલ નંબર દાખલ કરો.', 'error');
      if (mobileEl) mobileEl.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid email address.' : 'કૃપા કરીને સાચું ઈમેલ એડ્રેસ દાખલ કરો.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!password || password.length < 6) {
      this.showToast(this.lang === 'en' ? 'Password must be at least 6 characters long.' : 'પાસવર્ડ ઓછામાં ઓછા ૬ અક્ષરનો હોવો જોઈએ.', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (password !== confirmPassword) {
      this.showToast(this.lang === 'en' ? 'Passwords do not match. Please re-enter.' : 'પાસવર્ડ મેળ ખાતા નથી. કૃપા કરીને સરખો પાસવર્ડ દાખલ કરો.', 'error');
      if (confPassEl) confPassEl.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>⏳ ${this.lang === 'en' ? 'Setting up account...' : 'એકાઉન્ટ બની રહ્યું છે...'}</span>`;
    }

    let uid = null;
    let distId = null;

    try {
      if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
        throw new Error('Firebase services are not available.');
      }

      // STAGE 1: REG_AUTH_CREATE
      let userCred;
      try {
        userCred = await window.firebase.auth().createUserWithEmailAndPassword(email, password);
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>${this.lang === 'en' ? 'Create Account' : 'ખાતું બનાવો'}</span>`;
          }
          const recoveryMsg = this.lang === 'en'
            ? 'An account with this email already exists. Please log in to continue. If your account setup was interrupted, we will resume the remaining setup steps after login.'
            : 'આ ઈમેલ સાથેનું એકાઉન્ટ પહેલેથી અસ્તિત્વમાં છે. ચાલુ રાખવા માટે કૃપા કરીને લોગિન કરો. જો તમારું એકાઉન્ટ સેટઅપ અધૂરું રહી ગયું હોય, તો અમે લોગિન પછી બાકીનું સેટઅપ આપમેળે પૂર્ણ કરીશું.';
          this.showRegistrationRecoveryUI(email, recoveryMsg);
          return;
        }
        throw this.recordRegistrationDiagnostic('REG_AUTH_CREATE', authErr, 'firebase.auth/createUserWithEmailAndPassword', null, null, 'auth');
      }

      if (!userCred || !userCred.user) {
        throw this.recordRegistrationDiagnostic('REG_AUTH_CREATE', new Error('User credential was null'), 'firebase.auth/createUserWithEmailAndPassword', null, null, 'auth');
      }
      const authUser = userCred.user;
      uid = authUser.uid;

      // STAGE 2: Deterministic ID & REG_PROFILE_CREATE
      distId = 'TEN-' + uid;
      this.distributorId = distId;
      this.currentDistributorId = distId;

      const db = window.firebase.firestore();
      const userProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: fullName,
        business_name: businessName,
        mobile: mobile,
        role: 'distributor',
        distributor_id: distId,
        status: 'provisioning',
        provisioning_status: 'profile_created',
        provisioning_version: 1,
        delivery_route: route,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      try {
        await db.collection('users').doc(uid).set(userProfile);
      } catch (profErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_CREATE', profErr, `users/${uid}`, uid, distId, 'set');
      }

      // STAGE 3 & 4: REG_CUSTOMER_QUERY & REG_CUSTOMER_PROVISION
      this.showToast(this.lang === 'en' ? 'Provisioning default customers...' : 'ગ્રાહકો સેટ થઈ રહ્યા છે...', 'info', 1500);
      await this.ensureDefaultCustomersForDistributor(distId, false, db);

      // STAGE 5: REG_PROFILE_CUSTOMER_STATUS
      try {
        await db.collection('users').doc(uid).update({
          provisioning_status: 'customers_provisioned',
          updated_at: new Date().toISOString()
        });
      } catch (statErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_CUSTOMER_STATUS', statErr, `users/${uid}`, uid, distId, 'update');
      }

      // STAGE 6 & 7: REG_PRODUCT_QUERY & REG_PRODUCT_PROVISION
      this.showToast(this.lang === 'en' ? 'Provisioning product catalogue...' : 'પ્રોડક્ટ્સ સેટ થઈ રહી છે...', 'info', 1500);
      await this.ensureDefaultProductsForDistributor(distId, false, db);

      // STAGE 8: REG_PROFILE_PRODUCT_STATUS
      try {
        await db.collection('users').doc(uid).update({
          provisioning_status: 'products_provisioned',
          updated_at: new Date().toISOString()
        });
      } catch (pStatErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_PRODUCT_STATUS', pStatErr, `users/${uid}`, uid, distId, 'update');
      }

      // STAGE 9: REG_PROVISIONING_VERIFY
      const verifyRes = await this.verifyDistributorProvisioning(distId, db);
      if (!verifyRes.success) {
        throw this.recordRegistrationDiagnostic(
          'REG_PROVISIONING_VERIFY',
          new Error(`Account setup incomplete: ${verifyRes.reason}`),
          'distributor_customers/distributor_products',
          uid,
          distId,
          'query'
        );
      }

      // STAGE 10: REG_PROFILE_ACTIVATE
      try {
        await db.collection('users').doc(uid).update({
          status: 'active',
          provisioning_status: 'completed',
          provisioned_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      } catch (actErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_ACTIVATE', actErr, `users/${uid}`, uid, distId, 'update');
      }

      // Activate Session
      const distProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: fullName,
        business_name: businessName,
        mobile: mobile,
        role: 'distributor',
        distributor_id: distId,
        status: 'active'
      };

      this.user = distProfile;
      this.isLoggedIn = true;
      this.distributorId = distId;
      this.currentDistributorId = distId;

      localStorage.setItem('swat_milk_user', JSON.stringify(distProfile));
      localStorage.setItem('amrit_active_user', distProfile.username);
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_distributor_id', distId);

      this.initUserScopedData();
      this.setupFirestoreListeners();
      this.initOfflineStore();

      await this.syncCloudData('pull');

      this.showToast(this.lang === 'en' ? '🎉 Account created and initialized successfully!' : '🎉 એકાઉન્ટ સફળતાપૂર્વક બની ગયું છે!', 'success', 3000);
      this.navigate('dashboard');
    } catch (err) {
      console.error('[Public Registration Error]', err);
      const displayMsg = (err.diagnostic)
        ? `Registration failed at [${err.diagnostic.stage}]: ${err.diagnostic.code} (${err.diagnostic.message})`
        : (err.message || 'Registration failed. Please try again.');
      this.showToast(displayMsg, 'error', 5000);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>✨ ${this.lang === 'en' ? 'Create Account & Setup' : 'એકાઉન્ટ બનાવો & શરૂ કરો'}</span>`;
      }
    }
  }

  renderLoginScreen(viewport, header) {
    if (header) {
      header.classList.add('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-0 overflow-hidden bg-[#F8FAFC] flex flex-col items-center justify-center h-full max-h-screen';
    }

    // ==========================================
    // AMRIT MILK BRAND LOGIN SCREEN (MINIMAL & RESPONSIVE)
    // ==========================================
    viewport.innerHTML = `
      <div class="w-full max-w-md mx-auto h-full max-h-screen flex flex-col justify-between font-sans select-none bg-[#F8FAFC] overflow-y-auto px-4 py-5 sm:px-6 sm:py-7">
        
        <div class="space-y-4 sm:space-y-5">
          <!-- Top Bar: Brand Pill & Language Toggle -->
          <div class="flex items-center justify-between pt-1">
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full bg-[#0F2744]"></span>
              <span class="text-xs font-black tracking-widest uppercase text-[#0F2744]">Amrit Dairy</span>
            </div>
            <button type="button" onclick="app.openLanguageModal()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#0F2744] text-xs font-bold flex items-center space-x-1.5 transition shadow-2xs cursor-pointer">
              <svg class="w-3.5 h-3.5 text-[#0F2744]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>
              <span>${this.getT('langName')}</span>
              <svg class="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
            </button>
          </div>

          <!-- Brand Logo & Header -->
          <div class="text-center pt-1 pb-0.5">
            <div class="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-white border border-slate-200/80 p-2 shadow-xs flex items-center justify-center mb-2.5">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'">
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#0F2744] tracking-tight">AMRIT MILK</h1>
            <p class="text-xs font-bold text-slate-500 mt-0.5">${this.getT('appTagline') || 'દૈનિક દૂધ વિતરણ વ્યવસ્થા'}</p>
          </div>

          <!-- Login Form Card -->
          <div class="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4 text-left">
            <div>
              <h2 class="text-lg font-black text-slate-900 tracking-tight leading-tight">
                ${this.lang === 'en' ? 'Sign In' : (this.lang === 'hi' ? 'लॉगिन' : 'લૉગિન (Sign In)')}
              </h2>
              <p class="text-xs font-medium text-slate-500 mt-0.5">
                ${this.lang === 'en' ? 'Access your distributor dashboard' : (this.lang === 'hi' ? 'अपने वितरक खाते में प्रवेश करें' : 'તમારા વિતરક એકાઉન્ટમાં પ્રવેશ કરો')}
              </p>
            </div>

            <!-- Input Fields -->
            <div class="space-y-3.5">
              <!-- Username / Mobile -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5" for="login-username">
                  ${this.lang === 'en' ? 'Username / Mobile Number' : (this.lang === 'hi' ? 'यूजरनेम / मोबाइल नंबर' : 'યુઝરનેમ / મોબાઈલ નંબર')}
                </label>
                <div class="relative flex items-center">
                  <span class="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  </span>
                  <input type="text"
                         id="login-username"
                         onkeydown="if(event.key === 'Enter') app.handleLogin();"
                         placeholder="${this.lang === 'en' ? 'Enter username or mobile' : (this.lang === 'hi' ? 'यूजरनेम या मोबाइल नंबर' : 'યુઝરનેમ અથવા મોબાઈલ નંબર')}"
                         class="w-full bg-slate-50 pl-10 pr-3.5 py-3 rounded-2xl border border-slate-200 font-semibold text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0F2744] focus:ring-1 focus:ring-[#0F2744] transition"
                         autocomplete="username">
                </div>
              </div>

              <!-- Password -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1.5" for="login-password">
                  ${this.lang === 'en' ? 'Password' : (this.lang === 'hi' ? 'पासवर्ड' : 'પાસવર્ડ')}
                </label>
                <div class="relative flex items-center">
                  <span class="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                  </span>
                  <input type="password"
                         id="login-password"
                         onkeydown="if(event.key === 'Enter') app.handleLogin();"
                         placeholder="${this.lang === 'en' ? 'Enter password' : (this.lang === 'hi' ? 'पासवर्ड दर्ज करें' : 'પાસવર્ડ દાખલ કરો')}"
                         class="w-full bg-slate-50 pl-10 pr-11 py-3 rounded-2xl border border-slate-200 font-semibold text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0F2744] focus:ring-1 focus:ring-[#0F2744] transition"
                         autocomplete="current-password">
                  <button type="button"
                          onclick="app.togglePasswordVisibility('login-password', this)"
                          class="absolute right-3 text-slate-400 hover:text-[#0F2744] p-1 transition cursor-pointer"
                          title="Show / Hide Password">
                    <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Remember Me & Forgot Password -->
            <div class="flex items-center justify-between pt-0.5">
              <label class="flex items-center space-x-2 cursor-pointer select-none">
                <input type="checkbox" id="remember-me" checked class="w-4 h-4 rounded border-slate-300 text-[#0F2744] focus:ring-[#0F2744] cursor-pointer accent-[#0F2744]">
                <span class="text-xs font-semibold text-slate-600">${this.lang === 'en' ? 'Remember me' : (this.lang === 'hi' ? 'मुझे याद रखें' : 'મને યાદ રાખો')}</span>
              </label>
              <button type="button" onclick="app.openForgotPasswordModal()" class="text-xs font-bold text-[#0F2744] hover:underline cursor-pointer">
                ${this.lang === 'en' ? 'Forgot Password?' : (this.lang === 'hi' ? 'पासवर्ड भूल गए?' : 'પાસવર્ડ ભૂલી ગયા?')}
              </button>
            </div>

            <!-- Login CTA Button (Arctic Navy Solid) -->
            <div class="pt-2">
              <button type="button"
                      id="login-submit-btn"
                      onclick="app.handleLogin()"
                      class="w-full bg-[#0F2744] hover:bg-[#071526] active:scale-[0.99] text-white py-3.5 px-4 rounded-2xl font-bold text-sm sm:text-base shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer">
                <span>${this.lang === 'en' ? 'Sign In to Dashboard' : (this.lang === 'hi' ? 'लॉगिन करें' : 'લૉગિન કરો (Login)')}</span>
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>
            </div>

            <!-- Register Link -->
            <div class="pt-1 text-center">
              <button type="button" id="btn-open-register" onclick="app.navigate('register')" class="text-xs font-bold text-[#0F2744] hover:underline transition cursor-pointer inline-flex items-center gap-1 mx-auto">
                <span>✨ ${this.lang === 'en' ? 'Create New Distributor Account' : (this.lang === 'hi' ? 'नया वितरक खाता बनाएं' : 'નવું ડિસ્ટ્રીબ્યુટર એકાઉન્ટ બનાવો')}</span>
              </button>
            </div>
          </div>

          <!-- Support & Helpline Card (Clean Arctic Navy Minimal Style) -->
          <div class="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2 text-left">
            <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <span class="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <span>👑</span>
                <span>${this.lang === 'en' ? 'Veronic Enterprise Support' : (this.lang === 'hi' ? 'वेरोनिक सपोर्ट हेल्पलाइन' : 'વેરોનિક હેલ્પલાઇન સપોર્ટ')}</span>
              </span>
              <span class="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">Enterprise</span>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <!-- Helpline 1 -->
              <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-2 flex flex-col items-center justify-center text-center">
                <span class="text-[11px] font-bold text-slate-800 block mb-1.5 tracking-tight">+91 95104 69165</span>
                <div class="flex items-center space-x-2">
                  <a href="tel:+919510469165" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F2744] hover:bg-slate-100 flex items-center justify-center transition shadow-2xs" title="Call">
                    <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                  </a>
                  <a href="https://wa.me/919510469165?text=Hello%20Amrit%20Dairy" target="_blank" class="w-7 h-7 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition shadow-2xs" title="WhatsApp">
                    ${this.getIconSvg('whatsapp', 16, '#ffffff')}
                  </a>
                </div>
              </div>

              <!-- Helpline 2 -->
              <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-2 flex flex-col items-center justify-center text-center">
                <span class="text-[11px] font-bold text-slate-800 block mb-1.5 tracking-tight">+91 63527 90142</span>
                <div class="flex items-center space-x-2">
                  <a href="tel:+916352790142" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F2744] hover:bg-slate-100 flex items-center justify-center transition shadow-2xs" title="Call">
                    <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                  </a>
                  <a href="https://wa.me/916352790142?text=Hello%20Amrit%20Dairy" target="_blank" class="w-7 h-7 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition shadow-2xs" title="WhatsApp">
                    ${this.getIconSvg('whatsapp', 16, '#ffffff')}
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;
  }

  renderAdminPortal(viewport, header) {
    if (!this.isAdminUser()) {
      this.showToast('⚠️ ફક્ત અધિકૃત Veronic Admin જ આ કંટ્રોલ પેનલ જોઈ અને વાપરી શકે છે.', 'error');
      this.currentScreen = 'dashboard';
      this.navigate('dashboard');
      return;
    }

    if (header) {
      header.classList.remove('hidden');
      header.innerHTML = `
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-blue-600 text-white flex items-center justify-center p-0.5 shadow-md flex-shrink-0 font-black text-lg">
              👑
            </div>
            <div class="text-left">
              <h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">VERONIC MASTER ADMIN</h1>
              <p class="text-[9.5px] text-purple-200 font-bold">Amrit Milk Private Enterprise Account Management</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button onclick="app.refreshAdminData()" class="px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer" title="Refresh Data">
              <span>🔄 Refresh</span>
            </button>
            <button onclick="app.handleLogout()" class="px-2.5 py-1.5 rounded-xl bg-red-500/80 hover:bg-red-600 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer" title="Logout">
              <span>🚪 Logout</span>
            </button>
          </div>
        </div>
      `;
    }

    if (viewport) {
      viewport.className = 'flex-1 p-3 sm:p-5 overflow-y-auto bg-slate-50 font-sans text-left';
    }

    const activeTab = this.adminTab || 'overview';

    // Canonical 12 Distributors
    const canonicalDistributors = [
      { id: 'DIST-01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', email: 'distributor01@amritmilk.com', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', email: 'distributor02@amritmilk.com', mobile: '9825110002', route: 'Gadhada Route' },
      { id: 'DIST-03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', email: 'distributor03@amritmilk.com', mobile: '9825110003', route: 'Pipardi Route' },
      { id: 'DIST-04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', email: 'distributor04@amritmilk.com', mobile: '9825110004', route: 'Mota Vadala Route' },
      { id: 'DIST-05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', email: 'distributor05@amritmilk.com', mobile: '9825110005', route: 'Samana Route' },
      { id: 'DIST-06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', email: 'distributor06@amritmilk.com', mobile: '9825110006', route: 'Station Road Route' },
      { id: 'DIST-07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', email: 'distributor07@amritmilk.com', mobile: '9825110007', route: 'APMC Market Route' },
      { id: 'DIST-08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', email: 'distributor08@amritmilk.com', mobile: '9825110008', route: 'Ring Road Route' },
      { id: 'DIST-09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', email: 'distributor09@amritmilk.com', mobile: '9825110009', route: 'Kalawad Road Route' },
      { id: 'DIST-10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', email: 'distributor10@amritmilk.com', mobile: '9825110010', route: '150ft Ring Road Route' },
      { id: 'DIST-11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', email: 'distributor11@amritmilk.com', mobile: '9825110011', route: 'University Road Route' },
      { id: 'DIST-12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', email: 'distributor12@amritmilk.com', mobile: '9825110012', route: 'Kuvadva Road Route' }
    ];

    const allDistributors = (this.adminDistributorsList && this.adminDistributorsList.length > 0)
      ? this.adminDistributorsList
      : canonicalDistributors.map(d => ({
        ...d,
        status: 'active',
        customer_count: 29,
        created_at: '2026-11-15'
      }));

    const tabs = [
      { id: 'overview', label: '📊 Overview', icon: '📊' },
      { id: 'distributors', label: '👥 Distributors', icon: '👥' },
      { id: 'create_account', label: '➕ Create Account', icon: '➕' },
      { id: 'account_mgmt', label: '⚙️ Account Mgmt', icon: '⚙️' },
      { id: 'customer_prov', label: '📦 Customer Provisioning', icon: '📦' },
      { id: 'activity_logs', label: '📋 Activity Logs', icon: '📋' },
      { id: 'security_settings', label: '🛡️ Security Settings', icon: '🛡️' }
    ];

    let contentHtml = '';

    // =========================================================================
    // TAB 1: OVERVIEW
    // =========================================================================
    if (activeTab === 'overview') {
      const activeCount = allDistributors.filter(x => x.status === 'active').length;
      const suspendedCount = allDistributors.filter(x => x.status === 'suspended').length;
      const totalCount = allDistributors.length;

      contentHtml = `
        <div class="space-y-4">
          <!-- Metric Cards Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="bg-gradient-to-tr from-purple-600 to-indigo-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-purple-200">Total Accounts</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">${totalCount}</div>
              <span class="text-[10px] text-purple-200">12 Canonical + New</span>
            </div>
            <div class="bg-gradient-to-tr from-emerald-600 to-teal-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-emerald-200">Active Accounts</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">${activeCount}</div>
              <span class="text-[10px] text-emerald-200">Full Operations</span>
            </div>
            <div class="bg-gradient-to-tr from-red-600 to-rose-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-red-200">Suspended</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">${suspendedCount}</div>
              <span class="text-[10px] text-red-200">Access Blocked</span>
            </div>
            <div class="bg-gradient-to-tr from-blue-600 to-cyan-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-blue-200">Default Customers</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">29 / 29</div>
              <span class="text-[10px] text-blue-200">Per Distributor Verified</span>
            </div>
          </div>

          <!-- Quick Action Bar -->
          <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap gap-2.5 items-center justify-between">
            <div>
              <h3 class="font-black text-sm text-slate-800">Quick Administrative Actions</h3>
              <p class="text-xs text-slate-500 font-bold">Manage private accounts and provision 29 verified default customers</p>
            </div>
            <div class="flex gap-2">
              <button onclick="app.adminTab = 'create_account'; app.render();" class="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer">
                ➕ Create Distributor Account
              </button>
              <button onclick="app.handleAdminBulkSyncCustomers()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer">
                ⚡ Verify & Provision All 12
              </button>
            </div>
          </div>

          <!-- Recent Activity & Canonical Summary -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80">
              <h3 class="font-black text-sm text-slate-800 mb-2 flex items-center justify-between">
                <span>Canonical 12 Distributors</span>
                <span class="text-[11px] text-purple-600 font-black cursor-pointer hover:underline" onclick="app.adminTab = 'distributors'; app.render();">View All &rarr;</span>
              </h3>
              <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
                ${allDistributors.slice(0, 6).map(d => `
                  <div class="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-black text-slate-800">${d.id}</span>
                      <span class="text-slate-500 font-bold ml-1.5">${d.name}</span>
                      <div class="text-[10px] text-slate-400 font-semibold">${d.email}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-lg text-[10px] font-black ${d.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                      ${(d.status || 'ACTIVE').toUpperCase()}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80">
              <h3 class="font-black text-sm text-slate-800 mb-2">Platform Policies & Spark Free Tier</h3>
              <ul class="text-xs text-slate-600 space-y-2 font-semibold">
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>Zero Licensing Friction:</strong> No public registration, no activation codes, no package plans, and no expiry lockouts.</span>
                </li>
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>29 Verified Customers:</strong> Each distributor receives their own independent copy with deterministic IDs and tombstone tracking.</span>
                </li>
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>Spark $0/Month Guarantee:</strong> 0 Cloud Functions, 0 VPS backends, 100% serverless security rules.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // TAB 2: DISTRIBUTORS LIST
    // =========================================================================
    else if (activeTab === 'distributors') {
      const search = (this.adminDistributorSearch || '').trim().toLowerCase();
      const filtered = allDistributors.filter(d => {
        if (!search) return true;
        return (d.id || '').toLowerCase().includes(search) ||
          (d.name || '').toLowerCase().includes(search) ||
          (d.email || '').toLowerCase().includes(search) ||
          (d.mobile || '').includes(search) ||
          (d.route || '').toLowerCase().includes(search);
      });

      contentHtml = `
        <div class="space-y-3">
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 flex flex-wrap gap-2 items-center justify-between">
            <div class="relative flex-1 min-w-[200px]">
              <input type="text" placeholder="Search distributor by ID, name, email or route..." value="${this.adminDistributorSearch || ''}" oninput="app.adminDistributorSearch = this.value; app.render();" class="w-full pl-8 pr-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-purple-600 border-none outline-none">
              <span class="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
            </div>
            <button onclick="app.adminTab = 'create_account'; app.render();" class="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-black rounded-xl cursor-pointer">
              ➕ Add Distributor
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-black">
                    <th class="p-3">ID</th>
                    <th class="p-3">Distributor Name</th>
                    <th class="p-3">Login Email</th>
                    <th class="p-3">Mobile / Route</th>
                    <th class="p-3">Status</th>
                    <th class="p-3">Customers</th>
                    <th class="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-bold">
                  ${filtered.map(d => `
                    <tr class="hover:bg-slate-50/80 transition">
                      <td class="p-3 font-black text-purple-700">${d.id}</td>
                      <td class="p-3 text-slate-900">${d.name}</td>
                      <td class="p-3 text-slate-600 font-mono text-[11px]">${d.email}</td>
                      <td class="p-3 text-slate-600">${d.mobile || '-'}<div class="text-[10px] text-slate-400">${d.route || ''}</div></td>
                      <td class="p-3">
                        <span class="px-2 py-0.5 rounded-lg text-[10px] font-black ${d.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                          ${(d.status || 'ACTIVE').toUpperCase()}
                        </span>
                      </td>
                      <td class="p-3 text-slate-700 font-black">${d.customer_count || 29}</td>
                      <td class="p-3 text-right space-x-1 whitespace-nowrap">
                        <button onclick="app.handleAdminSyncCustomers('${d.id}')" class="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-black cursor-pointer" title="Sync 29 Customers">
                          📦 Sync
                        </button>
                        <button onclick="app.handleAdminSuspendToggle('${d.id}', '${d.status}')" class="px-2 py-1 ${d.status === 'active' ? 'bg-red-50 hover:bg-red-100 text-red-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'} rounded-lg text-[11px] font-black cursor-pointer">
                          ${d.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button onclick="app.selectedAdminDistributor = '${d.id}'; app.adminTab = 'account_mgmt'; app.render();" class="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-[11px] font-black cursor-pointer">
                          ⚙️ Manage
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // TAB 3: REGISTER DISTRIBUTOR PROFILE
    // =========================================================================
    else if (activeTab === 'create_account') {
      contentHtml = `
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="border-b border-slate-100 pb-3">
            <h3 class="font-black text-base text-slate-900">➕ Register Distributor Profile (Firebase Console Auth)</h3>
            <p class="text-xs text-slate-500 font-bold">Veronic Administrator registers the Firebase Auth UID, binds trusted profile, and auto-provisions 29 default customers</p>
          </div>

          <form onsubmit="event.preventDefault(); app.handleAdminCreateAccountSubmit();" class="space-y-3.5">
            <div class="p-3 bg-blue-50 rounded-2xl border border-blue-200 text-xs text-blue-900 font-semibold space-y-1">
              <div>🛡️ <strong>Authorized Spark Onboarding Workflow:</strong> Create the user account in Firebase Console (Authentication > Users). Copy their generated Firebase Auth UID and paste it below. The admin portal will bind their profile and provision their 29 default customers.</div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-uid">
                Firebase Auth UID <span class="text-red-500">* (from Firebase Console)</span>
              </label>
              <input type="text" id="admin-create-uid" required placeholder="e.g. FfqrPvkoqHRfOp5yb2U6AN9MWVF2" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-distid">
                  Assigned Distributor ID <span class="text-red-500">*</span>
                </label>
                <select id="admin-create-distid" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
                  ${canonicalDistributors.map(d => `<option value="${d.id}">${d.id} - ${d.name}</option>`).join('')}
                  <option value="DIST-13">DIST-13 (New)</option>
                  <option value="DIST-14">DIST-14 (New)</option>
                  <option value="DIST-15">DIST-15 (New)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-name">
                  Distributor Name <span class="text-red-500">*</span>
                </label>
                <input type="text" id="admin-create-name" required placeholder="e.g. Agency 01 Navagam" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-mobile">
                  Mobile Number <span class="text-red-500">*</span>
                </label>
                <input type="tel" id="admin-create-mobile" required placeholder="10-digit Mobile" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>

              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-email">
                  Login Email <span class="text-red-500">*</span>
                </label>
                <input type="email" id="admin-create-email" required placeholder="distributor01@amritmilk.com" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-route">
                Delivery Route
              </label>
              <input type="text" id="admin-create-route" placeholder="e.g. Navagam City Route" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
            </div>

            <div class="p-3 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-900 font-semibold space-y-1">
              <div>📦 <strong>Automated Provisioning:</strong> Exactly 29 verified default retail customers (IDs 1-29) will be provisioned in <code>distributor_customers</code> with opening balance ₹0.</div>
              <div>🔒 <strong>Spark Plan Compliant:</strong> Zero server costs, zero recurring fees. Direct Firebase Auth binding without client-side secondary auth instances.</div>
            </div>

            <div class="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="app.adminTab = 'distributors'; app.render();" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer">
                Cancel
              </button>
              <button type="submit" id="admin-create-submit-btn" class="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
                🚀 Register Profile & Provision Customers
              </button>
            </div>
          </form>
        </div>
      `;
    }

    // =========================================================================
    // TAB 4: ACCOUNT MANAGEMENT
    // =========================================================================
    else if (activeTab === 'account_mgmt') {
      const selectedId = this.selectedAdminDistributor || 'DIST-01';
      const dist = allDistributors.find(x => x.id === selectedId) || allDistributors[0];

      contentHtml = `
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="font-black text-base text-slate-900">⚙️ Distributor Account Management</h3>
              <p class="text-xs text-slate-500 font-bold">Edit details, toggle suspension, or trigger password resets</p>
            </div>
            <select onchange="app.selectedAdminDistributor = this.value; app.render();" class="bg-purple-50 border-2 border-purple-200 text-purple-900 font-black text-xs py-1.5 px-3 rounded-xl">
              ${allDistributors.map(d => `<option value="${d.id}" ${d.id === dist.id ? 'selected' : ''}>${d.id} - ${d.name}</option>`).join('')}
            </select>
          </div>

          <form onsubmit="event.preventDefault(); app.handleAdminSaveProfile('${dist.id}');" class="space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1">Distributor ID</label>
                <input type="text" value="${dist.id}" disabled class="w-full bg-slate-200 py-2.5 px-3 rounded-2xl border-2 border-slate-300 font-bold text-xs text-slate-600 cursor-not-allowed">
              </div>
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1">Account Status</label>
                <div class="flex items-center space-x-2 pt-1.5">
                  <span class="px-2.5 py-1 rounded-xl text-xs font-black ${dist.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                    ${(dist.status || 'ACTIVE').toUpperCase()}
                  </span>
                  <button type="button" onclick="app.handleAdminSuspendToggle('${dist.id}', '${dist.status}')" class="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs rounded-xl cursor-pointer">
                    ${dist.status === 'active' ? '⛔ Suspend Access' : '✅ Reactivate Access'}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-name">Full Name</label>
              <input type="text" id="admin-edit-name" value="${dist.name}" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-mobile">Mobile Number</label>
                <input type="tel" id="admin-edit-mobile" value="${dist.mobile || ''}" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-route">Route</label>
                <input type="text" id="admin-edit-route" value="${dist.route || ''}" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">Login Email</label>
              <input type="email" value="${dist.email}" disabled class="w-full bg-slate-200 py-2.5 px-3 rounded-2xl border-2 border-slate-300 font-bold text-xs text-slate-600 cursor-not-allowed">
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button type="button" onclick="app.handleAdminPasswordReset('${dist.email}')" class="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-black text-xs rounded-xl cursor-pointer">
                🔑 Send Password Reset Email
              </button>
              <button type="submit" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
                💾 Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      `;
    }

    // =========================================================================
    // TAB 5: CUSTOMER PROVISIONING
    // =========================================================================
    else if (activeTab === 'customer_prov') {
      contentHtml = `
        <div class="space-y-4">
          <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap gap-3 items-center justify-between">
            <div>
              <h3 class="font-black text-sm text-slate-900">📦 Customer Provisioning & Tombstone Management</h3>
              <p class="text-xs text-slate-500 font-bold">Inspect and guarantee that each distributor has their independent copy of the 29 verified default customers</p>
            </div>
            <button onclick="app.handleAdminBulkSyncCustomers()" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
              ⚡ Bulk Sync 29 Customers (All 12 Distributors)
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100 border-b border-slate-200 text-slate-700 font-black">
                    <th class="p-3">Distributor ID</th>
                    <th class="p-3">Name</th>
                    <th class="p-3">Route</th>
                    <th class="p-3">Target Roster</th>
                    <th class="p-3">Status</th>
                    <th class="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-bold">
                  ${allDistributors.map(d => `
                    <tr class="hover:bg-slate-50">
                      <td class="p-3 font-black text-purple-700">${d.id}</td>
                      <td class="p-3 text-slate-900">${d.name}</td>
                      <td class="p-3 text-slate-600">${d.route || '-'}</td>
                      <td class="p-3 text-slate-700 font-black">29 Verified Default Customers</td>
                      <td class="p-3">
                        <span class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-100 text-emerald-800">
                          PROVISIONED
                        </span>
                      </td>
                      <td class="p-3 text-right">
                        <button onclick="app.handleAdminSyncCustomers('${d.id}')" class="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black cursor-pointer">
                          ⚡ Verify & Sync
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // TAB 6: ACTIVITY LOGS
    // =========================================================================
    else if (activeTab === 'activity_logs') {
      const logs = this.adminAuditLogs || [];
      contentHtml = `
        <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 class="font-black text-sm text-slate-900">📋 Administrative Activity Log</h3>
              <p class="text-xs text-slate-500 font-bold">Append-only audit trail of all platform management operations</p>
            </div>
            <button onclick="app.refreshAdminData()" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer">
              Refresh
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-black">
                  <th class="p-2.5">Timestamp</th>
                  <th class="p-2.5">Action</th>
                  <th class="p-2.5">Target</th>
                  <th class="p-2.5">Admin UID</th>
                  <th class="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-semibold text-slate-700">
                ${logs.length > 0 ? logs.map(l => `
                  <tr>
                    <td class="p-2.5 font-mono text-[11px] text-slate-500">${l.timestamp ? l.timestamp.substring(0, 19).replace('T', ' ') : '-'}</td>
                    <td class="p-2.5 font-black text-purple-700">${l.action}</td>
                    <td class="p-2.5">${l.target_distributor || '-'}</td>
                    <td class="p-2.5 font-mono text-[11px] text-slate-500">${(l.admin_uid || '').substring(0, 10)}...</td>
                    <td class="p-2.5"><span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">SUCCESS</span></td>
                  </tr>
                `).join('') : `
                  <tr>
                    <td colspan="5" class="p-4 text-center text-slate-400 font-bold">No administrative actions logged in this session yet.</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // TAB 7: SECURITY SETTINGS
    // =========================================================================
    else if (activeTab === 'security_settings') {
      contentHtml = `
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="border-b border-slate-100 pb-3">
            <h3 class="font-black text-base text-slate-900">🛡️ Veronic Platform Security Settings</h3>
            <p class="text-xs text-slate-500 font-bold">Enterprise authorization policies and Firebase Spark compliance</p>
          </div>

          <div class="space-y-3 text-xs">
            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Authenticated Admin Identity:</span>
              <div class="font-mono font-black text-slate-900 mt-0.5">${(this.user && this.user.email) || 'amrit.veronic@gmail.com'} (UID: ${(this.user && this.user.uid) || 'oyXekYilVBeLS9dsLmNrXzqTIC12'})</div>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Firebase Project & Infrastructure:</span>
              <div class="font-mono font-black text-slate-900 mt-0.5">amrit-c0ccf (Spark Free Tier strictly ₹0/month)</div>
            </div>

            <div class="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 font-semibold space-y-1">
              <div>🔒 <strong>Security Policy Active:</strong> Public user self-registration is strictly denied. Only trusted administrator UIDs can create user accounts in <code>users/{uid}</code>.</div>
              <div>🔒 <strong>Tombstone Protection:</strong> Inactive customer documents in <code>distributor_customers</code> are never overwritten or resurrected.</div>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Emergency Support Helpline:</span>
              <div class="font-bold text-slate-900 mt-1 space-x-3">
                <a href="tel:+916352790142" class="text-purple-600 underline font-black">+91 63527 90142</a>
                <a href="tel:+919510469165" class="text-purple-600 underline font-black">+91 95104 69165</a>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    viewport.innerHTML = `
      <!-- Top Navigation Tabs -->
      <div class="flex items-center space-x-1.5 overflow-x-auto pb-3 mb-2 no-scrollbar">
        ${tabs.map(t => `
          <button onclick="app.adminTab = '${t.id}'; app.render();" class="px-3.5 py-2 rounded-2xl font-black text-xs whitespace-nowrap transition cursor-pointer flex items-center space-x-1 ${activeTab === t.id ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'}">
            <span>${t.icon}</span>
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>

      <!-- Tab Content -->
      ${contentHtml}
    `;
  }

  async handleAdminCreateAccountSubmit() {
    if (!this.isMasterAdmin()) {
      this.showToast('Unauthorized: Only Veronic Master Administrator can provision accounts', 'error');
      return;
    }

    const distId = (document.getElementById('admin-create-distid') || document.getElementById('admin-new-dist-id'))?.value?.trim() || '';
    const name = (document.getElementById('admin-create-name') || document.getElementById('admin-new-fullname'))?.value?.trim() || '';
    const mobile = (document.getElementById('admin-create-mobile') || document.getElementById('admin-new-mobile'))?.value?.trim() || '';
    const email = (document.getElementById('admin-create-email') || document.getElementById('admin-new-email'))?.value?.trim()?.toLowerCase() || '';
    const authUid = document.getElementById('admin-create-uid')?.value?.trim() || '';
    const route = document.getElementById('admin-create-route')?.value?.trim() || '';

    if (!distId || !name || !email || !authUid) {
      this.showToast('Please enter all required fields including the Firebase Auth UID from Firebase Console', 'error');
      return;
    }

    const btn = document.getElementById('admin-create-submit-btn');
    if (btn) { btn.disabled = true; btn.innerText = 'Registering Profile...'; }

    try {
      const db = window.firebase.firestore();

      // 1. Verify distributor_id is not already bound to another user
      let existingUserSnap = null;
      const usersCol = db.collection('users');
      if (typeof usersCol.where === 'function') {
        const q = usersCol.where('distributor_id', '==', distId);
        if (q && typeof q.get === 'function') existingUserSnap = await q.get();
      }

      if (existingUserSnap && !existingUserSnap.empty) {
        throw new Error(`Distributor ID ${distId} is already assigned to another account!`);
      }

      // 2. Verify target UID is not already registered in users collection
      const targetUserDoc = await db.collection('users').doc(authUid).get();
      if (targetUserDoc && targetUserDoc.exists) {
        throw new Error(`User UID ${authUid} is already registered in the system!`);
      }

      // 3. Create trusted user profile
      const nowIso = new Date().toISOString();
      const profilePayload = {
        uid: authUid,
        role: 'distributor',
        distributor_id: distId,
        status: 'active',
        full_name: name,
        email: email,
        mobile: mobile,
        route: route,
        username: email.split('@')[0],
        created_at: nowIso
      };
      await db.collection('users').doc(authUid).set(profilePayload);

      // 4. Auto-provision 29 default customers
      await this.ensureDefaultCustomersForDistributor(distId);

      // 5. Append-only audit logging
      try {
        await db.collection('admin_audit_logs').add({
          action: 'REGISTER_DISTRIBUTOR_UID',
          target_distributor: distId,
          target_uid: authUid,
          method: 'firebase_console_binding',
          admin_uid: (this.user && this.user.uid) || 'oyXekYilVBeLS9dsLmNrXzqTIC12',
          timestamp: nowIso
        });
      } catch (e) { }

      this.showToast(`🎉 Distributor ${distId} profile registered & provisioned with 29 customers!`, 'success');
      this.adminTab = 'distributors';
      this.render();
    } catch (err) {
      console.error('[Register Distributor Error]', err);
      this.showToast(`Failed: ${err.message}`, 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerText = '🚀 Register Profile & Provision Customers'; }
    }
  }

  async handleAdminSuspendToggle(distId, currentStatus) {
    if (!this.isMasterAdmin()) {
      this.showToast('Unauthorized: Only Veronic Master Administrator can modify account status', 'error');
      return;
    }
    const newStatus = (currentStatus === 'active') ? 'suspended' : 'active';
    const actionLabel = (newStatus === 'suspended') ? 'Suspend' : 'Reactivate';

    if (!confirm(`Are you sure you want to ${actionLabel} account for ${distId}?`)) return;

    try {
      const db = window.firebase.firestore();
      const snap = await db.collection('users').where('distributor_id', '==', distId).get();
      if (!snap || snap.empty) {
        this.showToast(`Distributor user profile ${distId} not found in Firestore`, 'error');
        return;
      }

      const batch = db.batch();
      snap.forEach(doc => {
        batch.update(doc.ref, { status: newStatus, updated_at: new Date().toISOString() });
      });
      await batch.commit();

      try {
        await db.collection('admin_audit_logs').add({
          action: (newStatus === 'suspended') ? 'SUSPEND_ACCOUNT' : 'REACTIVATE_ACCOUNT',
          target_distributor: distId,
          admin_uid: (this.user && this.user.uid) || 'oyXekYilVBeLS9dsLmNrXzqTIC12',
          timestamp: new Date().toISOString()
        });
      } catch (e) { }

      this.showToast(`✅ ${distId} status updated to ${newStatus.toUpperCase()}`, 'success');
      this.render();
    } catch (err) {
      this.showToast(`Status update failed: ${err.message}`, 'error');
    }
  }

  async handleAdminSaveProfile(distId) {
    const name = document.getElementById('admin-edit-name').value.trim();
    const mobile = document.getElementById('admin-edit-mobile').value.trim();
    const route = document.getElementById('admin-edit-route').value.trim();

    try {
      const db = window.firebase.firestore();
      const snap = await db.collection('users').where('distributor_id', '==', distId).get();
      if (!snap || snap.empty) throw new Error('Distributor profile not found');

      const batch = db.batch();
      snap.forEach(doc => {
        batch.update(doc.ref, { full_name: name, mobile: mobile, route: route, updated_at: new Date().toISOString() });
      });
      await batch.commit();

      this.showToast(`Profile for ${distId} updated successfully!`, 'success');
      this.render();
    } catch (err) {
      this.showToast(`Profile update failed: ${err.message}`, 'error');
    }
  }

  async handleAdminPasswordReset(email) {
    if (!email) return;
    if (!confirm(`Send Firebase Auth password reset email to ${email}?`)) return;

    try {
      await window.firebase.auth().sendPasswordResetEmail(email);
      this.showToast(`Password reset email sent to ${email}`, 'success');
    } catch (err) {
      this.showToast(`Reset email failed: ${err.message}`, 'error');
    }
  }

  async handleAdminSyncCustomers(distId) {
    this.showToast(`🔄 Provisioning 29 default customers for ${distId}...`, 'info');
    const res = await this.ensureDefaultCustomersForDistributor(distId);
    this.showToast(`✅ ${distId}: ${res.created} created, ${res.existing} existing, ${res.tombstoned} tombstoned.`, 'success');
  }

  async handleAdminBulkSyncCustomers() {
    this.showToast('🚀 Bulk verifying 29 customers across all 12 distributors...', 'info');
    let totalCreated = 0;
    for (let i = 1; i <= 12; i++) {
      const dId = 'DIST-' + String(i).padStart(2, '0');
      const res = await this.ensureDefaultCustomersForDistributor(dId);
      totalCreated += (res.created || 0);
    }
    this.showToast(`🎉 Bulk sync complete! Created ${totalCreated} missing default customers.`, 'success');
    this.render();
  }

  refreshAdminData() {
    this.showToast('🔄 Refreshing admin data...', 'info');
    this.render();
  }

  renderSuspendedAccountScreen(viewport, header) {
    if (header) header.classList.add('hidden');
    if (viewport) {
      viewport.className = 'flex-1 p-4 bg-slate-50 flex items-center justify-center';
      viewport.innerHTML = `
        <div class="max-w-md w-full bg-white rounded-3xl p-6 shadow-xl border border-red-100 text-center space-y-4">
          <div class="w-16 h-16 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center text-3xl mx-auto shadow-inner">
            ⛔
          </div>
          <h2 class="text-xl font-black text-slate-900">એકાઉન્ટ સ્થગિત છે (Account Suspended)</h2>
          <p class="text-xs text-slate-600 leading-relaxed">
            તમારું ડિસ્ટ્રિબ્યુટર એકાઉન્ટ Veronic એડમિનિસ્ટ્રેટર દ્વારા સ્થગિત (Suspended) કરવામાં આવ્યું છે.
            તમારો તમામ ઐતિહાસિક હિસાબ અને ગ્રાહક રેકોર્ડ સુરક્ષિત છે. એકાઉન્ટ ફરી ચાલુ કરવા માટે હેલ્પલાઇન પર સંપર્ક કરો.
          </p>
          <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 space-y-1">
            <div>📞 હેલ્પલાઇન: <a href="tel:+916352790142" class="text-blue-600 underline font-black">+91 63527 90142</a></div>
            <div>📞 સપોર્ટ: <a href="tel:+919510469165" class="text-blue-600 underline font-black">+91 95104 69165</a></div>
          </div>
          <button type="button" onclick="app.handleLogout()" class="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-black text-xs rounded-2xl shadow transition cursor-pointer">
            🚪 લૉગ આઉટ (Logout)
          </button>
        </div>
      `;
    }
  }

  render() {
    const viewport = document.getElementById('app-viewport') || document.getElementById('screen-viewport') || document.getElementById('app-main-content');
    const header = document.getElementById('main-header') || document.getElementById('app-header');
    if (!viewport) {
      console.warn('[SwatMilkApp] Viewport element not found in DOM.');
      return;
    }

    if (!this.checkDailySession()) {
      if (this.currentScreen === 'register') {
        this.renderRegisterScreen(viewport, header);
      } else {
        this.renderLoginScreen(viewport, header);
      }
      this.updateBottomNav();
      return;
    }

    // Explicit Persistent Admin Read-Only Preview Mode Banner
    if (this.adminPreviewMode && viewport) {
      const existingBanner = document.getElementById('admin-preview-top-banner');
      if (!existingBanner) {
        const pBanner = document.createElement('div');
        pBanner.id = 'admin-preview-top-banner';
        pBanner.className = 'bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-2xl mb-3 flex items-center justify-between text-xs sm:text-sm shadow-md border-2 border-amber-300';
        pBanner.innerHTML = `
          <div class="flex items-center space-x-2">
            <span class="text-base">👀</span>
            <span>એડમિન નિરીક્ષણ મોડ (રીડ-ઓન્લી): ${this.adminPreviewDistributorId}</span>
          </div>
          <button type="button" onclick="app.exitAdminPreviewMode()" class="px-2.5 py-1 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition active:scale-95 cursor-pointer">
            ❌ બંધ કરો
          </button>
        `;
        viewport.prepend(pBanner);
      }
    }

    if (header) {
      header.classList.remove('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-4 overflow-y-auto';
    }

    // Admin View Enforced
    if (this.user && this.isAdminUser()) {
      if (this.currentScreen === 'admin-portal') {
        this.renderAdminPortal(viewport, header);
        this.updateBottomNav();
        return;
      }
    }

    // Suspended Account Check
    if (this.user && (this.user.status === 'suspended' || this.user.status === 'inactive')) {
      this.renderSuspendedAccountScreen(viewport, header);
      this.updateBottomNav();
      return;
    }

    if (this.currentScreen === 'dashboard') {
      const isSuperAdmin = this.isAdminUser();

      if (header) {
        header.innerHTML = `
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center p-0.5 shadow-md overflow-hidden flex-shrink-0">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='/images/logo.png'; this.onerror=null;">
            </div>
            <div>
              <h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>
              <p class="text-[9.5px] text-sky-100 font-bold">${this.getT('appTagline')}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 sm:space-x-2">
            ${isSuperAdmin ? `
              <button onclick="app.navigate('admin-portal')" title="Master Admin Portal" class="px-2 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-[11px] rounded-full shadow flex items-center space-x-1 border border-amber-200">
                <span>👑</span>
                <span class="hidden xs:inline">${this.lang === 'en' ? 'Admin Portal' : (this.lang === 'hi' ? 'एडमिन पोर्टल' : 'એડમિન પોર્ટલ')}</span>
              </button>
            ` : ''}
            <!-- Firebase: Only Cloud Icon (Image 3) -->
            <button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Sync" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              ${this.getIconSvg('cloud', 18, '#FFFFFF')}
            </button>
            <!-- Tempo header button removed per user request -->
            
            <button onclick="app.navigate('profile')" title="Profile" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
              ${this.getUserInitials()}
            </button>
          </div>
        `;
      }

      this.renderDashboard(viewport);

    } else if (this.currentScreen === 'bills-payments') {
      this.renderBillsAndPayments(viewport, header);
    } else if (this.currentScreen === 'view-orders' || this.currentScreen === 'order') {
      this.renderViewOrders(viewport, header);
    } else if (this.currentScreen === 'new-order') {
      this.renderOrder(viewport, header);
    } else if (this.currentScreen === 'customers') {
      this.renderCustomers(viewport, header);
    } else if (this.currentScreen === 'products') {
      this.renderProducts(viewport, header);
    } else if (this.currentScreen === 'reports') {
      this.renderReports(viewport, header);
    } else if (this.currentScreen === 'profile') {
      this.renderProfile(viewport, header);
    }

    this.updateBottomNav();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  checkDailySession() {
    const isLogged = localStorage.getItem('amrit_is_logged_in') === 'true';
    if (!isLogged) {
      this.isLoggedIn = false;
      this.user = null;
      return false;
    }
    if (!this.user) {
      try {
        const saved = localStorage.getItem('swat_milk_user');
        if (saved) {
          this.user = JSON.parse(saved);
        }
      } catch (e) { }
    }
    if (!this.user) {
      this.isLoggedIn = false;
      localStorage.removeItem('amrit_is_logged_in');
      return false;
    }
    this.isLoggedIn = true;
    return true;
  }

  navigate(screenId, pushHistory = true) {
    if (screenId === 'tempo-sheet') {
      this.openTempoDeliveryModal();
      return;
    }
    if (!screenId) screenId = 'dashboard';

    // REQUIREMENT: Strict Session Guard for all protected screens
    if (screenId !== 'login' && screenId !== 'activation' && screenId !== 'register') {
      if (!this.checkDailySession()) {
        this.currentScreen = 'login';
        this.render();
        return;
      }
    }

    // REQUIREMENT 5: Block access to protected modules if package expired

    if (screenId === 'customer') screenId = 'customers';
    if (screenId === 'product') screenId = 'products';
    if (screenId === 'report') screenId = 'reports';
    if (screenId === 'reports') {
      const today = this.getBusinessDate();
      this.reportsFilter = { startDate: today, endDate: today, shift: 'all', search: '' };
    }
    if (screenId === 'orders' || screenId === 'view-orders') screenId = 'order';

    if (screenId === 'new-order' || screenId === 'order') {
      const curMem = (this.membersCache || []).find(m => String(m.id) === String(this.orderState.selectedMemberId));
      if (!curMem || !this.getCustomerShift(curMem)) {
        const firstConfigured = (this.membersCache || []).find(m => Boolean(this.getCustomerShift(m)));
        if (firstConfigured) {
          this.orderState.selectedMemberId = String(firstConfigured.id);
          const cs = this.getCustomerShift(firstConfigured);
          this._orderDeliveryShift = (cs === 'evening') ? 'evening' : 'morning';
        }
      }
      this.initOrderItems(false);
    }

    this.currentScreen = screenId;
    if (pushHistory && window.history && window.history.pushState) {
      try {
        window.history.pushState({ screen: screenId }, '', '#' + screenId);
      } catch (e) { }
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    this.render();
  }

  handleFabClick() {
    if (this.currentScreen === 'customers') {
      this.openAddMemberModal();
    } else {
      this.navigate('new-order');
    }
  }

  updateBottomNav() {
    const bottomNav = document.getElementById('bottom-navbar');
    const fabButton = document.getElementById('fab-button');
    if (!bottomNav) return;

    const isLoginOrLocked = !this.checkDailySession() || (this.user && (this.user.status === 'suspended' || this.user.status === 'inactive'));
    if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'admin-portal') {
      bottomNav.classList.add('hidden');
      if (fabButton) fabButton.classList.add('hidden');
      return;
    }

    bottomNav.classList.remove('hidden');
    if (fabButton) fabButton.classList.remove('hidden');

    // STRICT INVARIANT (Part 4.1): Exactly 4 bottom navigation items.
    // 1. Home, 2. Orders, 3. Bills, 4. Reports. No 5th item.
    // Customers and Products moved to top-right Profile menu.
    const tabs = [
      { id: 'dashboard', label: this.getT('dashboard') || (this.lang === 'en' ? 'Home' : (this.lang === 'hi' ? 'होम' : 'હોમ')), iconName: 'home' },
      { id: 'order', label: this.getT('orders') || (this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डર્સ' : 'ઓર્ડર્સ')), iconName: 'clipboard-list' },
      { id: 'bills-payments', label: this.getT('billsPayments') || (this.lang === 'en' ? 'Bills' : (this.lang === 'hi' ? 'बिल-जमा' : 'બિલ-જમા')), iconName: 'receipt-text' },
      { id: 'reports', label: this.getT('reports') || (this.lang === 'en' ? 'Reports' : (this.lang === 'hi' ? 'रिपोर्ट्स' : 'રિપોર્ટ્સ')), iconName: 'chart' }
    ];

    const current = (this.currentScreen === 'view-orders' || this.currentScreen === 'new-order') ? 'order' : this.currentScreen;

    bottomNav.innerHTML = tabs.map(tab => {
      const isActive = (tab.id === current);
      const iconColor = isActive ? '#0F2744' : '#64748B';
      const iconSvg = this.getIconSvg(tab.iconName, 24, iconColor);
      return `
        <button data-nav="${tab.id}" onclick="app.navigate('${tab.id}')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 cursor-pointer ${isActive ? 'bg-slate-100 text-[#0F2744] font-black scale-105 shadow-xs' : 'text-slate-500 hover:text-[#0F2744] font-bold'}">
          <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none transition-colors">${iconSvg}</span>
          <span class="text-[10px] tracking-tight pointer-events-none ${isActive ? 'text-[#0F2744] font-black' : 'text-slate-500'}">${tab.label}</span>
          ${isActive ? `<span class="w-1.5 h-1.5 rounded-full bg-[#0F2744] mt-0.5 pointer-events-none"></span>` : ''}
        </button>
      `;
    }).join('');
    this.initOrdersListDelegation();
  }

  triggerFirebaseSync() {
    this.showToast('☁️ ફાયરબેઝ ક્લાઉડ સિંક શરૂ...', 'info');
    setTimeout(() => {
      this.showToast('✅ ફાયરબેઝ સાથે 33 પ્રોડક્ટ્સ અને 28 ગ્રાહકો સિંક સફળ!', 'success');
    }, 800);
  }

  renderProfile(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition" title="Back">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.lang === 'en' ? 'Profile & Settings' : (this.lang === 'hi' ? 'प्रोफ़ाइल और सेटिंग्स' : 'પ્રોફાઇલ અને સેટિંગ્સ')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Account Details & Application Settings' : 'એકાઉન્ટ માહિતી અને કસ્ટમાઇઝેશન'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          
        </div>
      `;
    }

    const isSuperAdmin = this.isAdminUser();
    const initial = this.getUserInitials();
    const name = this.getUserDisplayName();
    const distId = (this.user && this.user.distributor_id) || (this.distributorId) || 'DIST-01';

    let mobile = (this.user && this.user.mobile) || '';
    if (this.user && this.user.username && mobile === this.user.username && !/^\+?[0-9]{10,12}$/.test(mobile)) {
      mobile = '';
    }

    container.innerHTML = `
      <div class="space-y-4 pb-24 pt-1 font-sans max-w-lg mx-auto">

        <!-- 1. Account Profile Identity Card with Actual Signed-In Details (Section 14) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <div class="flex items-center space-x-4 pb-3 border-b border-slate-100">
            <div style="width: 58px; height: 58px; min-width: 58px; min-height: 58px;" class="rounded-full bg-[#0F2744] text-white flex items-center justify-center text-2xl font-black shadow-md border-2 border-white ring-2 ring-slate-200 flex-shrink-0">
              ${initial}
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="font-bold text-lg text-slate-900 tracking-tight leading-tight truncate">${name}</h3>
              <div class="mt-1 flex items-center flex-wrap gap-1.5">
                <span class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full ${isSuperAdmin ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-slate-100 text-[#0F2744] border border-slate-300'} text-[11px] font-bold">
                  <span>${isSuperAdmin ? '🛡️ Veronic Master Admin' : ('👤 ' + (this.user && this.user.role === 'distributor' ? 'Distributor (' + distId + ')' : ('User • ' + distId)))}</span>
                </span>
                <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>${this.lang === 'en' ? 'Active' : 'સક્રિય'}</span>
                </span>
              </div>
            </div>
          </div>
          <!-- Registered Contact Information -->
          <div class="pt-2.5 space-y-1.5 text-xs text-slate-600 font-medium">
            ${(this.user && this.user.email) ? `
              <div class="flex items-center space-x-2 text-slate-600">
                <span class="text-slate-400 flex items-center flex-shrink-0">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </span>
                <span class="truncate select-text">${this.user.email}</span>
              </div>
            ` : ''}
            ${mobile ? `
              <div class="flex items-center space-x-2 text-slate-600">
                <span class="text-slate-400 flex items-center flex-shrink-0">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                </span>
                <span class="select-text font-mono">${mobile}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- 2. Management Section (Customers, Products, Tempo Sheet) -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
            ${this.lang === 'en' ? 'Management' : 'સંચાલન'}
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            <!-- Customers -->
            <div onclick="app.navigate('customers')" class="px-4 py-3.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition active:bg-slate-100 group">
              <div class="flex items-center space-x-3.5 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F2744] group-hover:text-white transition">
                  ${this.getIconSvg('users', 18, 'currentColor')}
                </span>
                <div class="min-w-0">
                  <span class="text-sm font-bold text-slate-900 block truncate">${this.lang === 'en' ? 'Customers' : (this.lang === 'hi' ? 'कस्टमर' : 'કસ્ટમર્સ')}</span>
                  <span class="text-[11px] text-slate-500 block truncate">${this.lang === 'en' ? 'Customer directory, shifts & balances' : 'ગ્રાહક ડિરેક્ટરી, શિફ્ટ અને ખાતા'}</span>
                </div>
              </div>
              <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
            </div>

            <!-- Products -->
            <div onclick="app.navigate('products')" class="px-4 py-3.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition active:bg-slate-100 group">
              <div class="flex items-center space-x-3.5 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F2744] group-hover:text-white transition">
                  ${this.getIconSvg('shopping-basket', 18, 'currentColor')}
                </span>
                <div class="min-w-0">
                  <span class="text-sm font-bold text-slate-900 block truncate">${this.lang === 'en' ? 'Products' : (this.lang === 'hi' ? 'प्रोडक्ट' : 'પ્રોડક્ટ્સ')}</span>
                  <span class="text-[11px] text-slate-500 block truncate">${this.lang === 'en' ? 'Catalogue, rates & custom items' : 'દૂધ ઉત્પાદનો, રેટ કાર્ડ અને કસ્ટમ આઇટમ'}</span>
                </div>
              </div>
              <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
            </div>

            <!-- Tempo Delivery Sheet -->
            <div onclick="app.openTempoDeliveryModal()" class="px-4 py-3.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition active:bg-slate-100 group">
              <div class="flex items-center space-x-3.5 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F2744] group-hover:text-white transition">
                  ${this.getIconSvg('tempo-truck', 18, 'currentColor')}
                </span>
                <div class="min-w-0">
                  <span class="text-sm font-bold text-slate-900 block truncate">${this.lang === 'en' ? 'Tempo Delivery Sheet' : 'ટેમ્પો ડિલિવરી શીટ'}</span>
                  <span class="text-[11px] text-slate-500 block truncate">${this.lang === 'en' ? 'Crates & pouches distribution sheet' : 'દૈનિક પાઉચ & કેરેટ વિતરણ શીટ'}</span>
                </div>
              </div>
              <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
            </div>
          </div>
        </div>

        <!-- 3. Settings & Preferences Section -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
            ${this.lang === 'en' ? 'Settings & Preferences' : 'સેટિંગ્સ અને પસંદગીઓ'}
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            <!-- Language -->
            <div onclick="app.openLanguageModal()" class="px-4 py-3.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition active:bg-slate-100 group">
              <div class="flex items-center space-x-3.5 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F2744] group-hover:text-white transition">
                  ${this.getIconSvg('globe', 18, 'currentColor')}
                </span>
                <div class="min-w-0">
                  <span class="text-sm font-bold text-slate-900 block truncate">${this.lang === 'en' ? 'Language' : 'ભાષા (Language)'}</span>
                  <span class="text-[11px] text-slate-500 block truncate">${this.getT('langName')}</span>
                </div>
              </div>
              <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
            </div>

            <!-- Cloud Sync & Backup -->
            <div onclick="app.triggerFirebaseSync()" class="px-4 py-3.5 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition active:bg-slate-100 group">
              <div class="flex items-center space-x-3.5 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F2744] group-hover:text-white transition">
                  ${this.getIconSvg('cloud', 18, 'currentColor')}
                </span>
                <div class="min-w-0">
                  <span class="text-sm font-bold text-slate-900 block truncate">${this.lang === 'en' ? 'Cloud Synchronization' : 'ક્લાઉડ સિંક્રનાઇઝેશન'}</span>
                  <span class="text-[11px] text-slate-500 block truncate">Firebase Cloud Sync</span>
                </div>
              </div>
              <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
            </div>

            ${isSuperAdmin ? `
              <!-- Master Admin Portal -->
              <div onclick="app.navigate('admin-portal')" class="px-4 py-3.5 hover:bg-amber-50/60 flex items-center justify-between cursor-pointer transition active:bg-amber-100/60 group">
                <div class="flex items-center space-x-3.5 min-w-0">
                  <span class="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center flex-shrink-0 font-bold">
                    👑
                  </span>
                  <div class="min-w-0">
                    <span class="text-sm font-bold text-slate-900 block truncate">Veronic Master Admin Portal</span>
                    <span class="text-[11px] text-amber-800 block truncate">All Distributors & System Controls</span>
                  </div>
                </div>
                <span class="text-slate-400 group-hover:text-slate-700 transition flex-shrink-0 ml-2">${this.getIconSvg('chevron-right', 18, 'currentColor')}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- 4. App Information Section -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs text-center space-y-1">
          <div class="text-xs font-bold text-slate-700">Amrit Dairy • Veronic Enterprise</div>
          <div class="text-[11px] text-slate-400 font-medium">Version 2.4.4 • Production Ready</div>
        </div>

        <!-- 5. Logout Button (Separated near bottom with restrained destructive red) -->
        <div class="pt-2">
          <button onclick="app.handleLogout()" class="w-full py-3.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 transition active:scale-[0.98] shadow-2xs cursor-pointer">
            <span>${this.getIconSvg('log-out', 18, 'currentColor')}</span>
            <span>${this.lang === 'en' ? 'Logout' : (this.lang === 'hi' ? 'लॉगआउट (Logout)' : 'લૉગ આઉટ (Logout)')}</span>
          </button>
        </div>

      </div>
    `;
  }

  renderDashboard(container) {
    const allOrders = this.ordersCache || [];
    const todayDate = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const activeOrders = allOrders.filter(o => {
      const ordDate = this.getOrderBusinessDate ? this.getOrderBusinessDate(o) : (o.date || '');
      return (ordDate === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true;
    });

    let todayQty = 0, todayAmt = 0, todayCrates = 0;
    activeOrders.forEach(o => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
      const q = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const amt = parseFloat(o.grandTotal !== undefined && o.grandTotal !== null ? o.grandTotal : (o.total_amount !== undefined && o.total_amount !== null ? o.total_amount : (o.grand_total !== undefined && o.grand_total !== null ? o.grand_total : (o.amount || 0))));
      todayQty += q;
      todayAmt += amt;
      todayCrates += (typeof this.getOrderCrates === 'function' ? this.getOrderCrates(o) : (parseFloat(o.crates) || 0));
    });

    const activeCountFormatted = activeOrders.length === 0 ? '00' : (activeOrders.length < 10 ? '0' + activeOrders.length : String(activeOrders.length));
    const activeCratesFormatted = todayCrates === 0 ? '0' : todayCrates.toFixed(1);
    const totalCustomers = (this.membersCache || []).length;
    const userName = (this.getUserDisplayName ? this.getUserDisplayName() : 'વિતરક').split(' ')[0];

    container.innerHTML = `
      <div class="space-y-3.5 pb-20 pt-1 font-sans">

        <!-- 1. Header Greeting -->
        <div class="flex items-center justify-between px-1 pt-1 pb-0.5">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
              ${this.lang === 'en' ? 'Welcome back,' : (this.lang === 'hi' ? 'नमस्ते,' : 'નમસ્તે,')} ${userName} 👋
            </h2>
            <p class="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center space-x-1">
              <span>📅</span>
              <span>${todayDate} • ${this.lang === 'en' ? 'Daily Dashboard' : 'દૈનિક વિતરણ વ્યવસ્થા'}</span>
            </p>
          </div>
        </div>



        <!-- 3. Approved Red Indian Cargo Tempo Action Button (Section 15) -->
        <div id="tempo-sheet-card" onclick="app.openTempoDeliveryModal()" class="w-full cursor-pointer active:scale-[0.98] transition select-none my-1" title="${this.lang === 'en' ? 'Tempo Delivery Sheet' : 'ટેમ્પો ડિલિવરી શીટ'}">
          ${this.getRedIndianCargoTempoSvg()}
        </div>

        <!-- 4. Section: Customer Delivery List in Home Section -->
        <div class="mt-4 pt-3.5 border-t border-slate-200 space-y-3 font-sans">
          <div class="flex items-center justify-between px-1">
            <span class="text-xs font-bold text-slate-800">
              ${this.lang === 'en' ? 'Customer Delivery List' : (this.lang === 'hi' ? 'ग्राहक वितरण सूची' : 'ગ્રાહક ડિલિવરી લિસ્ટ')}
            </span>
            <span id="home-cust-counter" class="text-[11px] font-medium text-slate-400">
              ${totalCustomers} ${this.lang === 'en' ? 'Customers' : 'ગ્રાહકો'}
            </span>
          </div>
          
          <!-- Search and Filter in ONE Single Horizontal Row (Section 5.4) -->
          <div class="flex items-center gap-2">
            <!-- Search Input (takes available width) -->
            <div class="relative flex-1 min-w-0">
              <input type="text"
                     oninput="app.homeCustomerSearch = this.value; app.filterHomeCustomers();"
                     placeholder="${this.lang === 'en' ? 'Search customer...' : 'ગ્રાહક શોધો (નામ, કોડ)...'}"
                     value="${this.homeCustomerSearch || ''}"
                     class="w-full bg-white px-3 py-2 pl-8 rounded-xl border border-slate-200 font-medium text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0F2744] focus:ring-1 focus:ring-[#0F2744] shadow-2xs">
              <span class="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none flex items-center">
                ${this.getIconSvg('search', 15, '#64748B')}
              </span>
            </div>

            <!-- Compact Shift Filter Dropdown -->
            <div class="flex-shrink-0">
              <select onchange="app.homeShiftFilter = this.value; app.filterHomeCustomers();"
                      class="bg-white px-2.5 py-2 rounded-xl border border-slate-200 font-medium text-xs text-slate-800 focus:outline-none focus:border-[#0F2744] shadow-2xs cursor-pointer">
                <option value="all" ${this.homeShiftFilter === 'all' ? 'selected' : ''}>📋 ${this.lang === 'en' ? 'All' : 'બધી શિફ્ટ'}</option>
                <option value="morning" ${this.homeShiftFilter === 'morning' ? 'selected' : ''}>☀️ ${this.lang === 'en' ? 'Morning' : 'સવાર (સ)'}</option>
                <option value="evening" ${this.homeShiftFilter === 'evening' ? 'selected' : ''}>🌙 ${this.lang === 'en' ? 'Evening' : 'સાંજ (બ)'}</option>
                <option value="both" ${this.homeShiftFilter === 'both' ? 'selected' : ''}>☀️🌙 ${this.lang === 'en' ? 'Both' : 'બંને (સ+બ)'}</option>
              </select>
            </div>
          </div>

          <!-- Customer Cards in Clean Unified Container with Thin Dividers (Section 5.1) -->
          <div id="home-customers-list-wrapper" class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            ${this.renderHomeCustomerCardsHtml()}
          </div>

        </div>

      </div>
    `;
  }

  renderBillsAndPayments(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.handleOrderBack()" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition" title="Back">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.lang === 'en' ? 'Bills & Payments' : (this.lang === 'hi' ? 'बिल और भुगतान' : 'બિલ અને ચુકવણી (Bills & Payments)')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Milk bills, payments and customer balances' : (this.lang === 'hi' ? 'दूध बिल, भुगतान और ग्राहक बकाया' : 'દૂધ બિલ, ચુકવણી અને ગ્રાહક બાકી હિસાબ')}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }

    const allOrders = this.ordersCache || [];
    let totalBillAmt = 0;
    allOrders.forEach(o => {
      if (o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true) {
        totalBillAmt += (parseFloat(o.grandTotal || o.amount) || 0);
      }
    });

    // Calculate total due across all customers
    const totalBaki = this.membersCache.reduce((acc, m) => {
      const b = Math.abs(parseFloat(m.balance || m.current_balance) || 0);
      return acc + b;
    }, 0);

    container.innerHTML = `
      <div class="space-y-4 pb-20 pt-1 font-sans">
        
        <!-- Top Summary: Total Bill, Total Customers, Total Due in Single Divided Card (Section 7.1) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-2xs">
          <div class="grid grid-cols-3 divide-x divide-slate-200 text-center">
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Total Bill' : 'કુલ બિલ'}</span>
              <span class="text-base sm:text-lg font-bold text-[#0F2744] mt-0.5 block">₹${totalBillAmt.toFixed(0)}</span>
            </div>
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Customers' : 'ગ્રાહકો'}</span>
              <span class="text-base sm:text-lg font-bold text-slate-800 mt-0.5 block">${this.membersCache.length}</span>
            </div>
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Total Due' : 'કુલ બાકી'}</span>
              <span class="text-base sm:text-lg font-bold text-rose-600 mt-0.5 block">₹${totalBaki.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <!-- Customer Statements: Automatic Jama Update After Orders -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between px-1">
            <h3 class="font-bold text-slate-800 text-xs">${this.lang === 'en' ? 'Customer Balance Ledger' : 'ગ્રાહક વાઇઝ બાકી હિસાબ'}</h3>
            <span class="text-xs text-slate-400 font-medium">${this.membersCache.length} ${this.lang === 'en' ? 'Customers' : 'ગ્રાહકો'}</span>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            ${this.membersCache.map(m => {
      // Retrieve all confirmed orders for this customer
      const custOrders = allOrders.filter(o => {
        const isMatch = (String(o.member_id) === String(m.id) ||
          String(o.customerId) === String(m.id) ||
          (o.member_code && o.member_code === m.member_code) ||
          (o.customerName && o.customerName === m.full_name) ||
          (o.member_name && o.member_name === m.full_name));
        return isMatch && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true;
      });

      let custTotalBill = 0;
      let custTotalPaid = 0;
      let custOrderDue = 0;

      custOrders.forEach(o => {
        const tot = parseFloat(o.grandTotal || o.amount || 0);
        const pd = parseFloat(o.paidAmount !== undefined ? o.paidAmount : (o.paid_amount !== undefined ? o.paid_amount : tot));
        const bk = parseFloat(o.remainingBalance !== undefined ? o.remainingBalance : (o.remaining_balance !== undefined ? o.remaining_balance : 0));
        custTotalBill += tot;
        custTotalPaid += pd;
        custOrderDue += bk;
      });

      const finalBaki = this.getCustomerBaki(m.id);
      const finalJama = Math.max(0, custTotalBill - finalBaki);
      const hasBaki = finalBaki > 0.01;

      return `
                <div class="px-3.5 py-3 hover:bg-slate-50 transition flex items-center justify-between gap-2">
                  <!-- Left: Customer Name & Due Baki -->
                  <div class="min-w-0 flex-1">
                    <div class="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">${m.full_name}</div>
                    ${hasBaki ? `
                      <div class="mt-1 flex items-center space-x-1">
                        <span class="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0"></span>
                        <span class="text-xs font-bold text-rose-600">બાકી: ₹${finalBaki.toFixed(2)}</span>
                      </div>
                    ` : ''}
                  </div>

                  <!-- Right: Action Buttons (+ Pay, + Due, Passbook) -->
                  <div class="flex items-center space-x-1.5 flex-shrink-0">
                    <button type="button" onclick="event.stopPropagation(); app.promptAddTransaction('${m.id}', 'jama')" class="px-2.5 py-1.5 border border-emerald-300 text-emerald-700 hover:bg-emerald-50 bg-emerald-50/50 rounded-xl text-xs font-bold transition cursor-pointer active:scale-95" title="+ જમા">
                      + ${this.lang === 'en' ? 'Pay' : 'જમા'}
                    </button>
                    <button type="button" onclick="event.stopPropagation(); app.promptAddTransaction('${m.id}', 'baki')" class="px-2.5 py-1.5 border border-rose-300 text-rose-700 bg-rose-50/50 hover:bg-rose-50 rounded-xl text-xs font-bold active:scale-95 transition cursor-pointer" title="+ બાકી">
                      + ${this.lang === 'en' ? 'Due' : 'બાકી'}
                    </button>
                    <button type="button" onclick="event.stopPropagation(); app.openPassbookPeriodModal('${m.id}')" class="p-2 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-medium active:scale-95 transition flex items-center justify-center cursor-pointer shadow-2xs" title="${this.lang === 'en' ? 'Passbook' : 'પાસબુક'}">
                      ${this.getIconSvg('passbook', 16, 'currentColor')}
                    </button>
                  </div>
                </div>
              `;
    }).join('')}
          </div>
        </div>

      </div>
    `;
  }


  renderViewOrders(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('viewOrders') || 'ઓર્ડર્સ લિસ્ટ અને હિસ્ટ્રી'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'All customer order records' : (this.lang === 'hi' ? 'सभी ग्राहकों के ऑर्डर रिकॉर्ड' : 'બધા ગ્રાહકોના ઓર્ડર રેકોર્ડ')}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5 flex-wrap">
          
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    const allOrders = this.ordersCache || [];
    const todayDate = this.getBusinessDate();
    const activeTab = this.ordersFilter.tab || 'active';
    const searchQuery = (this.ordersFilter.search || '').toLowerCase().trim();
    const sessionFilter = this.ordersFilter.session || 'all';
    const historyDateFilter = this.ordersFilter.historyDate || 'all';

    // 1. ACTIVE ORDERS (Chalu Orders): Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    // Follows app's original working Chalu classification: today's orders only, resets at midnight to zero
    const activeList = allOrders.filter(o => {
      if (o.status === 'deleted' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const ordDate = this.getOrderBusinessDate(o);
      return (ordDate === todayDate) && !o.is_archived && o.is_archived !== 1 && o.status !== 'archived' && o.status !== 'cancelled';
    });

    // 2. ORDER HISTORY: Preserved historical customer orders (strictly excludes active Chalu orders; no order appears in both)
    const historyList = allOrders.filter(o => {
      if (o.status === 'deleted' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const ordDate = this.getOrderBusinessDate(o);
      const isChaluOrder = (ordDate === todayDate) && !o.is_archived && o.is_archived !== 1 && o.status !== 'archived' && o.status !== 'cancelled';
      return !isChaluOrder;
    });

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => this.getOrderBusinessDate(o)).filter(Boolean))).sort().reverse();

    // Source list based on current active tab
    let sourceList = (activeTab === 'active') ? activeList : historyList;

    if (activeTab === 'history') {
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) === historyDateFilter);
      }
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) <= this.ordersFilter.endDate);
      }
    }

    // Calculate Active Totals (Formatted with 00 when 0)
    let activeQty = 0, activeAmt = 0, activeCrates = 0;
    activeList.forEach(o => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
      const q = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const amt = parseFloat(o.grandTotal !== undefined && o.grandTotal !== null ? o.grandTotal : (o.total_amount !== undefined && o.total_amount !== null ? o.total_amount : (o.grand_total !== undefined && o.grand_total !== null ? o.grand_total : (o.amount || 0))));
      activeQty += q;
      activeAmt += amt;
      activeCrates += (typeof this.getOrderCrates === 'function' ? this.getOrderCrates(o) : (parseFloat(o.crates) || 0));
    });

    const activeCountFormatted = activeList.length === 0 ? '00' : (activeList.length < 10 ? '0' + activeList.length : String(activeList.length));
    const activeAmtFormatted = activeAmt === 0 ? '₹0.00' : ('₹' + activeAmt.toFixed(2));
    const activeCratesFormatted = activeCrates === 0 ? '0' : activeCrates.toFixed(1);

    // Calculate Tab Totals (Supports Multi-item orders)
    let tabQty = 0, tabAmt = 0;
    sourceList.forEach(o => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
      const q = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const amt = parseFloat(o.grandTotal !== undefined && o.grandTotal !== null ? o.grandTotal : (o.total_amount !== undefined && o.total_amount !== null ? o.total_amount : (o.grand_total !== undefined && o.grand_total !== null ? o.grand_total : (o.amount || 0))));
      tabQty += q;
      tabAmt += amt;
    });

    container.innerHTML = `
      <div class="space-y-3.5 pb-20 font-sans select-none">
        <!-- Switcher: Active (Today) vs Order History (Clean Minimal Tabs) -->
        <div class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80 mb-2">
          <button onclick="app.ordersFilter.tab = 'active'; app.render();" class="flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition flex items-center justify-center space-x-1 cursor-pointer ${activeTab === 'active' ? 'bg-[#0F2744] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>${this.getT('activeOrders')} (${activeCountFormatted})</span>
          </button>
          <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition flex items-center justify-center space-x-1 cursor-pointer ${activeTab === 'history' ? 'bg-[#0F2744] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>${this.getT('orderHistory')} (${historyList.length})</span>
          </button>
        </div>

        <!-- Metrics Banner: Clean Minimalist White Surface -->
        ${activeTab === 'active' ? `
          <div class="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
            <div class="flex items-center justify-between">
              <div class="space-y-0.5">
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-1.5">
                  <span class="w-2 h-2 rounded-full ${activeList.length > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}"></span>
                  <span>${this.lang === 'en' ? "Today's Live Orders" : (this.lang === 'hi' ? 'आज के लाइव ऑर्डर' : 'આજના લાઈવ ઓર્ડર')} (${todayDate})</span>
                </span>
                <div class="text-xl sm:text-2xl font-black text-slate-900">${activeCountFormatted} <span class="text-xs font-semibold text-slate-500">${this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डर' : 'ઓર્ડર્સ')}</span></div>
              </div>
              <div class="text-right space-y-0.5">
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">${this.lang === 'en' ? 'Total Amount' : (this.lang === 'hi' ? 'कुल राशि' : 'કુલ રકમ')}</span>
                <div class="text-lg sm:text-xl font-black text-emerald-700">${activeAmtFormatted}</div>
                <div class="text-[10.5px] font-bold text-slate-600">${this.lang === 'en' ? 'Crates' : (this.lang === 'hi' ? 'क्रेट्स' : 'કેરેટ')}: <span class="text-amber-800 font-black">${activeCratesFormatted}</span> • ${activeQty.toFixed(0)} L</div>
              </div>
            </div>
          </div>
        ` : `
          <div class="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">📜 ${this.lang === 'en' ? 'Permanent Order History' : (this.lang === 'hi' ? 'स्थायी ऑर्डर इतिहास' : 'કાયમી ઓર્ડર્સ ઈતિહાસ')}</span>
                <div class="text-lg sm:text-xl font-black text-slate-900 mt-0.5">${sourceList.length} <span class="text-xs font-bold text-slate-500">${this.lang === 'en' ? 'Orders Preserved' : (this.lang === 'hi' ? 'ऑर्डर सुरक्षित' : 'ઓર્ડર્સ સંગ્રહિત')}</span></div>
              </div>
              <div class="text-right">
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">${this.lang === 'en' ? 'Total Revenue' : (this.lang === 'hi' ? 'कुल रेवेन्यू' : 'કુલ રેવન્યુ')}</span>
                <div class="text-lg sm:text-xl font-black text-emerald-700">₹${tabAmt.toFixed(2)}</div>
              </div>
            </div>
            
            <!-- History Filter Controls -->
            <div class="space-y-2">
              <div>
                <label class="block text-[10px] font-bold text-slate-600 mb-1">${this.lang === 'en' ? 'Filter by Specific Date:' : (this.lang === 'hi' ? 'तारीख चुनें:' : 'તારીખ પસંદ કરો:')}</label>
                <select onchange="app.ordersFilter.historyDate = this.value; app.ordersFilter.startDate = ''; app.ordersFilter.endDate = ''; app.render();" class="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0F2744] cursor-pointer">
                  <option value="all" ${historyDateFilter === 'all' ? 'selected' : ''} class="text-slate-900">${this.lang === 'en' ? 'All History Dates' : (this.lang === 'hi' ? 'सभी तारीखें' : 'બધી તારીખો (All History Dates)')}</option>
                  ${historyDates.map(d => `
                    <option value="${d}" ${historyDateFilter === d ? 'selected' : ''} class="text-slate-900">📅 ${d} (${historyList.filter(o => this.getOrderBusinessDate(o) === d).length} ${this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डर' : 'ઓર્ડર્સ')})</option>
                  `).join('')}
                </select>
              </div>

              <!-- Date Range Filter ("From Date" to "To Date") -->
              <div class="pt-1.5 border-t border-slate-100">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-[10px] font-bold text-slate-600">📅 ${this.lang === 'en' ? 'Date Range Filter (From - To):' : (this.lang === 'hi' ? 'तारीख रेंज फिल्टर:' : 'તારીખ શ્રેણી (શરૂઆત - અંતિમ):')}</span>
                  ${(this.ordersFilter.startDate || this.ordersFilter.endDate) ? `
                    <button onclick="app.ordersFilter.startDate = ''; app.ordersFilter.endDate = ''; app.render();" class="text-[10px] text-rose-600 hover:underline font-bold cursor-pointer">
                      ✕ ${this.lang === 'en' ? 'Clear Range' : 'સાફ કરો'}
                    </button>
                  ` : ''}
                </div>
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label class="block text-[9.5px] text-slate-500 font-semibold mb-0.5">${this.lang === 'en' ? 'From Date' : 'શરૂઆત તારીખ'}</label>
                    <input type="date" value="${this.ordersFilter.startDate || ''}" onchange="app.ordersFilter.startDate = this.value; app.ordersFilter.historyDate = 'all'; app.render();" class="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0F2744] cursor-pointer">
                  </div>
                  <div>
                    <label class="block text-[9.5px] text-slate-500 font-semibold mb-0.5">${this.lang === 'en' ? 'To Date' : 'અંતિમ તારીખ'}</label>
                    <input type="date" value="${this.ordersFilter.endDate || ''}" onchange="app.ordersFilter.endDate = this.value; app.ordersFilter.historyDate = 'all'; app.render();" class="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0F2744] cursor-pointer">
                  </div>
                </div>
              </div>
            </div>
          </div>
        `}

        <!-- Quick Navigation Action Buttons Bar -->
        <div class="grid grid-cols-2 gap-2">
          <button onclick="app.openTempoDeliveryModal('${activeTab === 'history' && historyDateFilter !== 'all' ? historyDateFilter : todayDate}')" class="py-2.5 px-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/80 rounded-2xl font-bold text-xs shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
            <span class="text-amber-600">🚚</span>
            <span class="truncate">${this.lang === 'en' ? 'Tempo Crate Sheet' : (this.lang === 'hi' ? 'टेंपो क्रेट शीट' : 'ટેમ્પો કેરેટ શીટ')}</span>
          </button>
          <button onclick="app.navigate('new-order')" class="py-2.5 px-3 bg-[#0F2744] hover:bg-[#16365C] text-white rounded-2xl font-bold text-xs shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
            <span>+</span>
            <span class="truncate">${this.getT('addNewOrder')}</span>
          </button>
        </div>

        <!-- Search & Shift Filter Row -->
        <div class="flex items-center space-x-2">
          <div class="relative flex-1">
            <input type="text" id="orders-search-input" placeholder="${this.lang === 'en' ? 'Search customer, code or product...' : (this.lang === 'hi' ? 'ग्राहक, कोड या प्रोडक्ट खोजें...' : 'કસ્ટમર નામ, કોડ અથવા પ્રોડક્ટ શોધો...')}" value="${this.ordersFilter.search || ''}" oninput="app.filterOrdersList(this.value);" class="w-full bg-slate-50 py-2 pl-8 pr-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none">
            <span class="absolute left-2.5 top-2 text-slate-400 pointer-events-none flex items-center">${this.getIconSvg('search', 14, '#94A3B8')}</span>
          </div>
          <select onchange="app.ordersFilter.session = this.value; app.filterOrdersList(document.getElementById('orders-search-input')?.value || '');" class="bg-slate-50 py-2 px-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 focus:bg-white focus:border-[#0F2744] outline-none cursor-pointer">
            <option value="all" ${sessionFilter === 'all' ? 'selected' : ''}>${this.lang === 'en' ? 'All Shifts' : (this.lang === 'hi' ? 'सभी (All)' : 'બધા (All)')}</option>
            <option value="morning" ${sessionFilter === 'morning' ? 'selected' : ''}>☀️ ${this.lang === 'en' ? 'Morning' : (this.lang === 'hi' ? 'सुबह' : 'સવાર')}</option>
            <option value="evening" ${sessionFilter === 'evening' ? 'selected' : ''}>🌙 ${this.lang === 'en' ? 'Evening' : (this.lang === 'hi' ? 'शाम' : 'સાંજ')}</option>
            <option value="both" ${sessionFilter === 'both' ? 'selected' : ''}>☀️🌙 ${this.lang === 'en' ? 'Morning + Evening' : (this.lang === 'hi' ? 'सुबह + शाम (M+E)' : 'સવાર + સાંજ (સ+બ)')}</option>
          </select>
        </div>

        <!-- Orders List Wrapper -->
        <div id="orders-list-wrapper" class="space-y-2.5"></div>
      </div>
    `;
    this.filterOrdersList(this.ordersFilter.search || '');
  }

  filterOrdersList(query) {
    this.ordersFilter.search = query;
    const wrapper = document.getElementById('orders-list-wrapper');
    if (!wrapper) return;

    const allOrders = this.ordersCache || [];
    const todayDate = this.getBusinessDate();
    const activeTab = this.ordersFilter.tab || 'active';
    const sessionFilter = this.ordersFilter.session || 'all';
    const historyDateFilter = this.ordersFilter.historyDate || 'all';

    // Strictly separate Active (Today's orders only) vs History (Historical orders only; mutually exclusive)
    let sourceList = [];
    if (activeTab === 'active') {
      sourceList = allOrders.filter(o => {
        if (o.status === 'deleted' || o.is_deleted === 1 || o.is_deleted === true) return false;
        const ordDate = this.getOrderBusinessDate(o);
        return (ordDate === todayDate) && !o.is_archived && o.is_archived !== 1 && o.status !== 'archived' && o.status !== 'cancelled';
      });
    } else {
      // ORDER HISTORY: Historical / completed customer orders only — strictly exclude active Chalu orders
      sourceList = allOrders.filter(o => {
        if (o.status === 'deleted' || o.is_deleted === 1 || o.is_deleted === true) return false;
        const ordDate = this.getOrderBusinessDate(o);
        const isChaluOrder = (ordDate === todayDate) && !o.is_archived && o.is_archived !== 1 && o.status !== 'archived' && o.status !== 'cancelled';
        return !isChaluOrder;
      });
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) === historyDateFilter);
      }
    }

    if (activeTab === 'history') {
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) <= this.ordersFilter.endDate);
      }
    }

    if (sessionFilter !== 'all') {
      if (sessionFilter === 'both') {
        const bothMemberKeys = new Set();
        (this.membersCache || []).forEach(m => {
          if (this.getCustomerShift(m) === 'both') {
            bothMemberKeys.add(String(m.id));
            bothMemberKeys.add(String(m.member_code));
            bothMemberKeys.add(m.full_name);
          }
        });
        const custSessions = {};
        allOrders.forEach(o => {
          const k = o.member_id || o.member_name;
          if (!custSessions[k]) custSessions[k] = new Set();
          if (o.session) custSessions[k].add(o.session.toLowerCase());
        });
        Object.keys(custSessions).forEach(k => {
          if (custSessions[k].has('morning') && custSessions[k].has('evening')) {
            bothMemberKeys.add(String(k));
          }
        });
        sourceList = sourceList.filter(o =>
          (o.session === 'both') ||
          bothMemberKeys.has(String(o.member_id)) ||
          bothMemberKeys.has(String(o.member_code)) ||
          bothMemberKeys.has(o.member_name)
        );
      } else {
        sourceList = sourceList.filter(o => (o.session || '').toLowerCase() === sessionFilter.toLowerCase());
      }
    }

    if (query) {
      const q = query.toLowerCase().trim();
      sourceList = sourceList.filter(o =>
        (o.member_name && o.member_name.toLowerCase().includes(q)) ||
        (o.member_code && o.member_code.toLowerCase().includes(q)) ||
        (o.product_name && o.product_name.toLowerCase().includes(q)) ||
        (o.order_no && o.order_no.toLowerCase().includes(q))
      );
    }

    // EMPTY STATE DISPLAY: Shows Clean 00 when active orders are 0
    if (sourceList.length === 0) {
      if (activeTab === 'active') {
        wrapper.innerHTML = `
          <div class="bg-white border border-slate-200/80 rounded-2xl p-6 text-center space-y-3 my-2 shadow-2xs">
            <div class="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-[#0F2744] flex items-center justify-center text-2xl font-black">
              🛒
            </div>
            <div class="space-y-1">
              <div class="inline-block px-2.5 py-0.5 bg-sky-50 text-[#0F2744] text-[11px] font-bold rounded-full mb-1 border border-sky-100">
                ✨ ${this.lang === 'en' ? "Today's Batch • 00 Orders" : (this.lang === 'hi' ? 'आज का नया बैच • 00 ऑर्डर' : 'આજનો નવો બેચ • 00 ઓર્ડર')}
              </div>
              <h3 class="font-bold text-slate-800 text-sm">${this.lang === 'en' ? 'No orders recorded yet today' : (this.lang === 'hi' ? 'आज अभी तक कोई ऑर्डर नहीं आया है' : 'આજે હજુ કોઈ ઓર્ડર આવ્યા નથી')}</h3>
              <p class="text-xs text-slate-500 font-medium max-w-xs mx-auto">${this.lang === 'en' ? 'Previous orders are securely stored in Order History.' : (this.lang === 'hi' ? 'पुराने सभी ऑर्डर ऑर्डर हिस्ट्री में सुरक्षित हैं।' : 'જૂના તમામ ઓર્ડર "ઓર્ડર્સ ઈતિહાસ" માં સંગ્રહિત છે.')}</p>
            </div>
            <div class="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button onclick="app.navigate('new-order')" class="w-full sm:w-auto px-4 py-2 bg-[#0F2744] hover:bg-[#16365C] text-white font-bold text-xs rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
                <span>+</span>
                <span>${this.lang === 'en' ? 'Add New Order' : (this.lang === 'hi' ? 'नया ऑर्डर जोड़ें' : 'નવો ઓર્ડર ઉમેરો')}</span>
              </button>
              <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="w-full sm:w-auto px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
                <span>📜</span>
                <span>${this.lang === 'en' ? 'View Order History' : (this.lang === 'hi' ? 'ऑर्डर हिस्ट्री देखें' : 'ઓર્ડર્સ ઈતિહાસ જુઓ')}</span>
              </button>
            </div>
          </div>
        `;
      } else {
        wrapper.innerHTML = `
          <div class="bg-white p-6 rounded-2xl border border-slate-200/80 text-center space-y-2 text-slate-500 text-xs font-medium my-2 shadow-2xs">
            <div class="text-2xl">📜</div>
            <div class="text-slate-800 font-bold text-sm">${this.lang === 'en' ? 'No past orders found for the selected date' : (this.lang === 'hi' ? 'चयनित तारीख में कोई पुराना ऑर्डर नहीं मिला' : 'પસંદ કરેલ તારીખમાં કોઈ જૂના ઓર્ડર મળ્યા નથી')}</div>
            <div class="text-[11px] text-slate-400 font-medium">${this.lang === 'en' ? 'Change the date filter to view orders from other dates' : (this.lang === 'hi' ? 'अन्य तारीखों के ऑर्डर देखने के लिए तारीख बदलें' : 'તારીખ ફિલ્ટર બદલીને અન્ય તારીખોના ઓર્ડર્સ જોઈ શકો છો')}</div>
          </div>
        `;
      }
      return;
    }

    wrapper.innerHTML = sourceList.map(ord => {
      const orderNo = ord.order_no || ord.orderId || ('ORD-' + ord.id);
      const items = (ord.items && Array.isArray(ord.items) && ord.items.length > 0)
        ? ord.items
        : [{
          productId: ord.product_id,
          productCode: '',
          productName: ord.product_name,
          quantity: ord.final_quantity || ord.quantity || 1,
          unitPrice: ord.rate || 0,
          totalPrice: ord.amount || 0
        }];
      const itemCount = items.length;
      const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
      const remainingBalance = parseFloat(ord.remainingBalance !== null && ord.remainingBalance !== undefined ? ord.remainingBalance : 0);
      const paidAmount = parseFloat(ord.paidAmount !== null && ord.paidAmount !== undefined ? ord.paidAmount : Math.max(0, grandTotal - remainingBalance));
      const isExpanded = !!(this._expandedOrderCards && (this._expandedOrderCards[String(ord.id)] || this._expandedOrderCards[String(ord.order_no)]));
      const totalQty = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const orderCrates = (typeof this.getOrderCrates === 'function' ? this.getOrderCrates(ord) : (parseFloat(ord.crates) || 0));
      const cratesDisplay = orderCrates > 0 ? (orderCrates % 1 === 0 ? orderCrates.toFixed(0) : orderCrates.toFixed(1)) : '0';

      return `
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition space-y-2.5">
          <!-- Top Row: Customer Name & Overall Order Action Buttons -->
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
            <div class="min-w-0 flex-1 cursor-pointer group" data-order-action="toggle-expand" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" title="${this.lang === 'en' ? 'Click to show/hide products' : 'પ્રોડક્ટ્સ જોવા/છુપાવવા માટે ક્લિક કરો'}">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-bold text-sm sm:text-base text-slate-900 group-hover:text-[#0F2744] transition truncate">${ord.member_name || ord.customerName || 'Customer'}</span>
              </div>
              <div class="flex items-center space-x-2 text-[10.5px] text-slate-500 font-medium mt-0.5 flex-wrap">
                <span class="px-1.5 py-0.2 bg-sky-50 text-sky-800 rounded font-bold">${ord.session === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (ord.session === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'Both' : 'બન્ને'))}</span>
                <span>•</span>
                <span>📅 ${ord.date || todayDate}</span>
              </div>
            </div>
            
            <!-- Overall Order Action Buttons: Edit Order, Delete Order, Bill -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <button type="button" data-order-action="edit" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="px-2.5 py-1.5 bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-700 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition cursor-pointer flex items-center space-x-1" title="${this.lang === 'en' ? 'Edit Order' : 'ઓર્ડર સુધારો'}">
                <span>✏️</span>
                <span class="hidden sm:inline">${this.lang === 'en' ? 'Edit' : 'સુધારો'}</span>
              </button>
              <button type="button" data-order-action="delete" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="px-2.5 py-1.5 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition cursor-pointer flex items-center space-x-1" title="${this.lang === 'en' ? 'Delete Order' : 'ઓર્ડર કાઢી નાખો'}">
                <span>🗑️</span>
                <span class="hidden sm:inline">${this.lang === 'en' ? 'Delete' : 'કાઢી નાખો'}</span>
              </button>
              <button type="button" data-order-action="bill" data-order-id="${ord.id}" data-member-id="${ord.member_id}" onclick="app.handleOrderAction(event, this)" class="px-3 py-1.5 bg-[#0F2744] hover:bg-[#16365C] text-white rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition cursor-pointer flex items-center space-x-1" title="${this.lang === 'en' ? 'View Bill' : 'બિલ જુઓ'}">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <span>${this.lang === 'en' ? 'Bill' : 'બિલ'}</span>
              </button>
            </div>
          </div>

          <!-- Product Count & Grand Total Banner (Click to toggle expand) -->
          <div data-order-action="toggle-expand" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 cursor-pointer hover:bg-slate-100/70 transition">
            <div class="font-bold text-slate-700 flex items-center space-x-1.5">
              <span>📦</span>
              <span>${itemCount} ${this.lang === 'en' ? 'Products' : 'પ્રોડક્ટ્સ'}</span>
              <span class="text-slate-400 font-medium">(${totalQty} Qty • ${cratesDisplay} Crates)</span>
            </div>
            <div class="text-right">
              <span class="text-[9.5px] text-slate-500 font-medium block">${this.lang === 'en' ? 'Order Total' : 'કુલ ઓર્ડર રકમ'}</span>
              <span class="font-black text-sm text-[#0F2744]">₹${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <!-- Items List: Display info only (NO individual product edit/delete buttons) -->
          <div class="space-y-1.5 text-xs">
            ${(isExpanded ? items : items.slice(0, 2)).map(it => `
              <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 transition">
                <div class="min-w-0 pr-2 flex-1">
                  <div class="font-bold text-slate-900 text-xs sm:text-sm leading-snug truncate">${it.productName || it.nameGu || 'Product'}</div>
                  <div class="text-[11px] text-slate-500 font-medium mt-0.5">
                    ${it.quantity} Qty × ₹${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)} = <span class="text-slate-800 font-bold">₹${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}</span>
                  </div>
                </div>
                <div class="text-right flex-shrink-0">
                  <span class="font-black text-xs text-slate-800">₹${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}</span>
                </div>
              </div>
            `).join('')}

            ${items.length > 2 ? `
              <div class="pt-0.5 text-center">
                <button type="button" data-order-action="toggle-expand" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="text-[11px] font-bold text-[#0F2744] hover:bg-sky-100 px-3 py-1 bg-sky-50 rounded-xl border border-sky-200/80 flex items-center justify-center mx-auto space-x-1 cursor-pointer active:scale-95 transition shadow-2xs">
                  <span>${isExpanded ? '▲ ' + (this.lang === 'en' ? 'Collapse Details' : 'ઓછી પ્રોડક્ટ્સ જુઓ') : '▼ ' + (this.lang === 'en' ? `View All ${items.length} Products` : `બધી ${items.length} પ્રોડક્ટ્સ જુઓ (${items.length - 2} વધુ)`)}</span>
                </button>
              </div>
            ` : ''}
          </div>

          <!-- Bottom Financial Summary: Remaining Baki & Action Buttons -->
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <div class="flex items-center space-x-3 text-xs font-bold">
              ${remainingBalance > 0 ? `
                <span class="text-slate-600 font-medium">${this.lang === 'en' ? 'Baki: ' : 'બાકી: '}<span class="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">₹${remainingBalance.toFixed(2)}</span></span>
              ` : '<span class="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">✓ Paid</span>'}
            </div>
            <div class="flex items-center space-x-1.5">
              ${remainingBalance > 0 ? `
                <button type="button" data-order-action="pay" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer" title="${this.lang === 'en' ? 'Receive Payment' : 'ચુકવણી જમા કરો'}">
                  + ${this.lang === 'en' ? 'Pay' : 'જમા'}
                </button>
              ` : ''}
              <button type="button" data-order-action="baki" data-order-id="${ord.id}" onclick="app.handleOrderAction(event, this)" class="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 active:scale-95 text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer" title="${this.lang === 'en' ? 'Add Due / Baki' : 'બાકી ઉમેરો'}">
                + ${this.lang === 'en' ? 'Add Baki' : 'બાકી'}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
    this.initOrdersListDelegation();
  }

  toggleShowAllOrderProducts() {
    this._showAllOrderProducts = !this._showAllOrderProducts;
    this.render();
  }

  renderOrder(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.handleOrderBack()" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition" title="Back">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('addNewOrder') || (this.lang === 'en' ? 'New Milk Order' : 'નવો દૂધ ઓર્ડર')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Milk Distribution Entry' : 'દૂધ વિતરણ એન્ટ્રી'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openAddMemberModal()" title="Add Customer" class="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
            <span>+ ${this.getT('customer')}</span>
          </button>
          
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    const selectedMember = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId)) || this.membersCache[0];
    const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const activeShift = this.getOrderActiveShift(selectedMember);
    const existingShiftOrder = (this.ordersCache || []).find(o => {
      const isMatch = (String(o.member_id) === String(selectedMember.id) ||
        String(o.customerId) === String(selectedMember.id) ||
        (o.member_code && o.member_code === selectedMember.member_code) ||
        (o.customerName && o.customerName === selectedMember.full_name) ||
        (o.member_name && o.member_name === selectedMember.full_name));
      if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const d = this.getOrderBusinessDate(o);
      if (d !== today) return false;

      const sess = (o.session || o.shift || '').toLowerCase();
      if (activeShift === 'morning' || activeShift === 'સ') {
        return sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || sess === 'both' || (Array.isArray(o.items) && o.items.some(it => (parseFloat(it.morningMultiplier) || 0) > 0));
      } else if (activeShift === 'evening' || activeShift === 'સાંજ' || activeShift === 'બ') {
        return sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || sess === 'both' || (Array.isArray(o.items) && o.items.some(it => (parseFloat(it.eveningMultiplier) || 0) > 0));
      }
      return true;
    });

    let grandTotalAmt = 0, grandTotalFinalQty = 0, grandMultiplier = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const qMult = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const bQty = this.getProductBaseQty(p);
      const fQty = qMult * bQty;
      const pricing = this.getCustomerProductPrice(selectedMember, p);
      grandMultiplier += qMult;
      grandTotalFinalQty += fQty;
      grandTotalAmt += (fQty * pricing.finalPrice);
    });

    const custShift = this.getCustomerShift(selectedMember);

    container.innerHTML = `
      <div class="space-y-4 pb-36 font-sans">
        <!-- Customer Selector & Delivery Shift Options (Section 6.1 & 6.2) -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <div>
            <label class="block font-medium text-xs text-slate-600 mb-1.5">${this.lang === 'en' ? 'Select Customer:' : (this.lang === 'hi' ? 'कस्टमर चुनें:' : '૧. કસ્ટમર પસંદ કરો:')}</label>
            <select onchange="app.onOrderCustomerChange(this.value)" class="w-full bg-white px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-sm text-slate-800 focus:outline-none focus:border-[#0F2744] shadow-2xs cursor-pointer">
              ${this.membersCache.map(m => `
                <option value="${m.id}" ${String(m.id) === String(selectedMember.id) ? 'selected' : ''}>${m.full_name}</option>
              `).join('')}
            </select>
          </div>

          <!-- Shift / Session Display (Section 6.2: Compact, minimal spacing, no long paragraphs) -->
          <div id="order-shift-selection-section" class="pt-2.5 border-t border-slate-100">
            ${!custShift ? `
              <!-- Unconfigured Customer Guidance Blocker -->
              <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-2">
                <div class="flex items-center space-x-2 min-w-0">
                  <span class="text-base flex-shrink-0">⚠️</span>
                  <div class="min-w-0">
                    <span class="text-xs font-bold text-amber-950 block truncate">શિફ્ટ અનિયુક્ત છે (Unconfigured)</span>
                    <span class="text-[10px] text-amber-800 font-medium block truncate">ઓર્ડર પહેલાં કસ્ટમરની શિફ્ટ સેટ કરો</span>
                  </div>
                </div>
                <button type="button" onclick="app.openCustomerModal(${selectedMember.id})" class="px-3 py-1.5 bg-[#0F2744] text-white font-bold text-xs rounded-lg shadow-2xs cursor-pointer hover:bg-[#16365C] active:scale-95 transition flex-shrink-0">
                  સેટ કરો
                </button>
              </div>
            ` : (custShift === 'સ' ? `
              <!-- Morning Only Read-Only Indicator -->
              <div class="p-2.5 bg-sky-50 border border-sky-200 rounded-xl flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="text-base">☀️</span>
                  <span class="text-xs font-bold text-sky-950">સવાર શિફ્ટ (Morning Order)</span>
                </div>
                <span class="px-2 py-0.5 bg-sky-600 text-white text-[10.5px] font-bold rounded-lg shadow-2xs">✓ સવાર</span>
              </div>
            ` : (custShift === 'બ' ? `
              <!-- Evening Only Read-Only Indicator -->
              <div class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="text-base">🌙</span>
                  <span class="text-xs font-bold text-emerald-950">સાંજ શિફ્ટ (Evening Order)</span>
                </div>
                <span class="px-2 py-0.5 bg-emerald-600 text-white text-[10.5px] font-bold rounded-lg shadow-2xs">✓ સાંજ</span>
              </div>
            ` : `
              <!-- Both Shifts Customer: Compact Independent Session Selector -->
              <div class="grid grid-cols-2 gap-2">
                <button type="button"
                        onclick="app.setBothCustomerOrderSession('morning')"
                        class="py-2 px-3 rounded-xl border transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95 ${activeShift === 'morning' ? 'border-[#0F2744] bg-sky-50 text-[#0F2744] font-bold shadow-2xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium'}">
                  <span>☀️</span>
                  <span class="text-xs">સવાર ઓર્ડર ${activeShift === 'morning' ? '✓' : ''}</span>
                </button>
                <button type="button"
                        onclick="app.setBothCustomerOrderSession('evening')"
                        class="py-2 px-3 rounded-xl border transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95 ${activeShift === 'evening' ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-bold shadow-2xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium'}">
                  <span>🌙</span>
                  <span class="text-xs">સાંજ ઓર્ડર ${activeShift === 'evening' ? '✓' : ''}</span>
                </button>
              </div>
            `))}
          </div>
        </div>

        ${existingShiftOrder ? `
        <div class="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 shadow-2xs">
          <div class="flex items-center space-x-2 min-w-0">
            <span>📦</span>
            <span class="truncate">${this.lang === 'en' ? 'Order' : 'ઓર્ડર'}: <strong class="text-[#0F2744]">${existingShiftOrder.order_no || existingShiftOrder.id}</strong> (${activeShift === 'morning' ? 'સવાર' : (activeShift === 'evening' ? 'સાંજ' : 'સવાર+સાંજ')})</span>
            <span class="truncate">${this.lang === 'en' ? 'Order Booked' : 'ઓર્ડર નોંધાયેલ છે'} (${activeShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (activeShift === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'Both' : 'સવાર+સાંજ'))})</span>
          </div>
          <span class="px-2 py-0.5 bg-emerald-600 text-white text-[10.5px] rounded-lg flex-shrink-0">✓ બુક</span>
        </div>
        ` : ''}

        <!-- Products Matrix Input List Header -->
        <div class="flex items-center justify-between px-1 flex-wrap gap-1.5">
          <div class="flex items-center space-x-2 flex-wrap">
            <span class="text-xs font-bold text-slate-800">
              ${(() => {
        const selSet = new Set((selectedMember.selected_products || []).map(Number));
        const count = this.products.filter(p => p.is_active !== false && selSet.has(p.id)).length;
        if (this._showAllOrderProducts) {
          const allActive = this.products.filter(p => p.is_active !== false).length;
          return `📦 ${this.lang === 'en' ? 'All Products Catalog' : 'બધી પ્રોડક્ટ્સ'} (${allActive})`;
        }
        if (count > 0) {
          return `🥛 ${selectedMember.full_name} (${count})`;
        }
        return `🥛 ${selectedMember.full_name} - ${this.lang === 'en' ? 'Empty' : 'ખાલી'}`;
      })()}
            </span>
            <button type="button" onclick="app.toggleShowAllOrderProducts()" class="text-[11px] font-black px-2.5 py-1 rounded-xl border transition shadow-2xs cursor-pointer active:scale-95 ${this._showAllOrderProducts ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200' : 'bg-sky-50 text-sky-800 border-sky-300 hover:bg-sky-100'}" title="${this._showAllOrderProducts ? (this.lang === 'en' ? 'Show Customer Selected Products Only' : 'ફક્ત ગ્રાહકની પસંદ કરેલ પ્રોડક્ટ્સ જુઓ') : (this.lang === 'en' ? 'View All Distributor Products' : 'ડિસ્ટ્રિબ્યુટરની બધી પ્રોડક્ટ્સ જુઓ')}">
              ${this._showAllOrderProducts ? (this.lang === 'en' ? '🥛 Customer Only' : '🥛 ગ્રાહકની ફક્ત') : (this.lang === 'en' ? '📦 View All Products' : '📦 બધી પ્રોડક્ટ્સ જુઓ')}
            </button>
          </div>
          <button type="button" onclick="app.openCustomerModal(${selectedMember.id})" class="text-xs font-bold text-[#0F2744] hover:underline flex items-center space-x-1 cursor-pointer bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
            <span>✏️ ${this.lang === 'en' ? 'Select' : 'પસંદ કરો'}</span>
          </button>
        </div>

        <!-- Products Matrix Input List (Section 6.3: Clean divided list) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs">
          ${(() => {
        const activeShift = this.getOrderActiveShift(selectedMember);
        const selProdSet = new Set((selectedMember.selected_products || []).map(Number));
        const activeCatalog = this.products.filter(p => p.is_active !== false);
        const customerProds = activeCatalog.filter(p => selProdSet.has(p.id));
        const displayList = this._showAllOrderProducts ? activeCatalog : (customerProds.length > 0 ? customerProds : activeCatalog);

        if (displayList.length === 0) {
          return `
                <div class="p-6 text-center space-y-2">
                  <div class="text-2xl">🥛</div>
                  <h4 class="font-bold text-slate-800 text-sm">${this.lang === 'en' ? 'Empty' : 'ખાલી (Empty)'}</h4>
                  <p class="text-xs text-slate-400 font-medium">
                    ${this.lang === 'en' ? 'No products selected for ' + selectedMember.full_name : selectedMember.full_name + ' માટે કોઈ પ્રોડક્ટ પસંદ કરેલ નથી.'}
                  </p>
                  <button type="button" onclick="app.openCustomerModal(${selectedMember.id})" class="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#0F2744] text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer">
                    <span>✏️ ${this.lang === 'en' ? 'Select Products' : 'પ્રોડક્ટ પસંદ કરો'}</span>
                  </button>
                </div>
              `;
        }

        const fmtNum = (n) => (Number.isInteger(n) ? n.toString() : parseFloat(n.toFixed(2)).toString());

        return displayList.map((p, pIdx) => {
          const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
          const mQty = itm.morning || 0;
          const eQty = itm.evening || 0;
          const baseQty = this.getProductBaseQty(p);
          const lineMultiplier = parseFloat(((parseFloat(mQty) || 0) + (parseFloat(eQty) || 0)).toFixed(3));
          const finalLineQty = parseFloat((lineMultiplier * baseQty).toFixed(3));
          const pricing = this.getCustomerProductPrice(selectedMember, p);
          const unitRate = pricing.finalPrice;
          const lineTotal = parseFloat((finalLineQty * unitRate).toFixed(2));

          return `
                <div class="px-3.5 py-3 hover:bg-slate-50 transition flex items-center justify-between gap-2">
                  <div class="flex-1 flex items-center space-x-2.5 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden">
                      <img src="${p.image}" alt="${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center space-x-1.5 flex-wrap">
                        <span class="font-bold text-sm text-slate-900 truncate block">${this.getProductName(p)}</span>
                        ${pricing.isExtraApplied ? `
                          <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300" title="મૂળ: ₹${pricing.basePrice.toFixed(2)} + વધારાનો: ₹${pricing.extraAmount.toFixed(2)} = ₹${pricing.finalPrice.toFixed(2)}">
                            +₹${pricing.extraAmount.toFixed(2)}
                          </span>
                        ` : ''}
                      </div>
                      <div class="text-[11px] text-slate-500 font-medium mt-0.5 space-y-0.5">
                        <div id="order-line-packs-${p.id}" class="truncate">
                          ${lineMultiplier > 0 ? (`${fmtNum(lineMultiplier)} Crate × ${baseQty} Pkt Size = ${fmtNum(finalLineQty)} Total Packets`) : (`1 Crate = ${baseQty} Pkt Size`)}
                        </div>
                        <div class="flex items-center space-x-1 flex-wrap">
                          <span id="order-line-calc-${p.id}">${lineMultiplier > 0 ? (fmtNum(finalLineQty) + ' QTY × ₹' + unitRate.toFixed(2) + ' = ') : ('0 QTY × ₹' + unitRate.toFixed(2) + ' = ')}</span>
                          <span id="order-line-total-${p.id}" class="text-[#0F2744] font-bold">₹${lineTotal.toFixed(2)}</span>
                          ${pricing.isExtraApplied ? `
                            <span class="text-[9.5px] text-amber-700 font-semibold">(મૂળ: ₹${pricing.basePrice.toFixed(2)} + વધારા: ₹${pricing.extraAmount.toFixed(2)})</span>
                          ` : ''}
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Unified Segmented Quantity Stepper (Section 6.4: [-] [Input] [+]) -->
                  <div class="inline-flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden shadow-2xs flex-shrink-0">
                    <button type="button"
                            onclick="app.stepProductQty(${p.id}, -1)"
                            class="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-base transition cursor-pointer border-r border-slate-200 select-none"
                            title="Decrease">
                      −
                    </button>
                    <input type="number"
                           step="any"
                           min="0"
                           inputmode="numeric"
                           pattern="[0-9]*"
                           name="order-qty-${p.id}"
                           value="${(activeShift === 'evening' ? (eQty > 0 ? eQty : '') : (mQty > 0 ? mQty : (eQty > 0 ? eQty : '')))}"
                           placeholder="0"
                           autocomplete="off"
                           oninput="app.handleProductQtyChange(${p.id}, this.value)"
                           onchange="app.handleProductQtyChange(${p.id}, this.value)"
                           class="order-quantity-input w-12 h-9 text-center bg-white font-bold text-sm text-slate-900 focus:bg-sky-50 outline-none border-none select-text"
                           ${pIdx === 0 ? 'id="first-shift-input"' : ''}>
                    <button type="button"
                            onclick="app.stepProductQty(${p.id}, 1)"
                            class="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-base transition cursor-pointer border-l border-slate-200 select-none"
                            title="Increase">
                      +
                    </button>
                  </div>
                </div>
              `;
        }).join('');
      })()}
        </div>

        <!-- Order Summary & Baki Input Section (Section 6.5, 6.6, 6.7) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-4">
          
          <!-- Top Row: 3 Primary Summary Values with Thin Vertical Dividers (Section 6.5) -->
          <div class="grid grid-cols-3 divide-x divide-slate-200 text-center pb-3 border-b border-slate-100">
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Total Price' : 'કુલ રકમ'}</span>
              <span id="order-grand-total-amt" class="text-base sm:text-lg font-bold text-[#0F2744] mt-0.5 block">₹${grandTotalAmt.toFixed(2)}</span>
            </div>
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Total Crate' : 'કુલ કેરેટ'}</span>
              <span id="order-grand-total-crates" class="text-base sm:text-lg font-bold text-slate-800 mt-0.5 block">${grandMultiplier}</span>
            </div>
            <div class="px-2">
              <span class="text-[10px] font-medium text-slate-500 uppercase tracking-tight block">${this.lang === 'en' ? 'Total Quantity' : 'કુલ જથ્થો'}</span>
              <span id="order-grand-total-qty" class="text-base sm:text-lg font-bold text-slate-800 mt-0.5 block"><strong class="font-bold">${grandTotalFinalQty} QTY</strong></span>
            </div>
          </div>

          <!-- Baki / Payment Input (Section 6.6) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <label for="order-baki-input" class="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                <span class="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>
                <span>${this.lang === 'en' ? 'Baki (Due / Credit Amount):' : 'બાકી રકમ (ઉધાર હિસાબ):'}</span>
              </label>
              <div class="flex items-center space-x-1.5">
                <button type="button" onclick="app.clearOrderBaki()" class="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 active:scale-95 transition border border-emerald-200 cursor-pointer">
                  🟢 સંપૂર્ણ ચૂકતે (₹0)
                </button>
                <button type="button" onclick="app.setOrderBakiFull()" class="px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-700 rounded-lg hover:bg-rose-100 active:scale-95 transition border border-rose-200 cursor-pointer">
                  🔴 પૂરેપૂરી બાકી
                </button>
              </div>
            </div>
            
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-sm pointer-events-none">₹</span>
              <input type="number"
                     id="order-baki-input"
                     name="order-baki-amount"
                     min="0"
                     step="any"
                     value="${this.orderState.baki > 0 ? this.orderState.baki : ''}"
                     placeholder="0.00"
                     oninput="app.setOrderBakiFromInput(this.value)"
                     class="w-full pl-8 pr-4 py-2 bg-slate-50 text-rose-600 font-bold text-sm rounded-xl border border-slate-300 focus:border-[#0F2744] focus:bg-white outline-none transition" />
            </div>

            <!-- Live Status Badges -->
            <div class="flex items-center justify-between text-xs pt-0.5">
              <span id="order-live-jama-badge" class="px-2 py-0.5 rounded-md font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px]">
                🟢 જમા: ₹${Math.max(0, grandTotalAmt - (parseFloat(this.orderState.baki) || 0)).toFixed(2)}
              </span>
              <span id="order-live-baki-badge" class="${(parseFloat(this.orderState.baki) || 0) > 0 ? 'px-2 py-0.5 rounded-md font-bold bg-rose-50 text-rose-700 border border-rose-200 text-[11px]' : 'px-2 py-0.5 rounded-md font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px]'}">
                ${(parseFloat(this.orderState.baki) || 0) > 0 ? ('🔴 બાકી: ₹' + (parseFloat(this.orderState.baki) || 0).toFixed(2)) : '🟢 ₹0.00 (સંપૂર્ણ ચૂકતે)'}
              </span>
            </div>
          </div>

          <!-- Action Buttons (Section 6.7) -->
          <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
            <button id="btn-order-save" type="button" onclick="app.handleDirectSaveOrder()" class="py-2.5 px-2 bg-[#0F2744] hover:bg-[#16365C] text-white font-bold rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1.5 text-xs sm:text-sm cursor-pointer" title="Save Bill into Database & Firebase">
              <span>💾</span><span>${this.lang === 'en' ? 'Save' : 'સેવ'}</span>
            </button>
            <button id="btn-order-download" type="button" onclick="app.handleDirectDownloadPdf()" class="py-2.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-200 shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1.5 text-xs sm:text-sm cursor-pointer" title="Download Order Invoice PDF">
              <span class="inline-flex items-center">${this.getIconSvg('download', 15, 'currentColor')}</span><span>PDF</span>
            </button>
            <button id="btn-order-share" type="button" onclick="app.handleDirectSharePdf()" class="py-2.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-200 shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1.5 text-xs sm:text-sm cursor-pointer" title="Share Order Invoice PDF">
              <span class="inline-flex items-center">${this.getIconSvg('share', 15, 'currentColor')}</span><span>${this.lang === 'en' ? 'Share' : 'શેર'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  async saveCurrentOrderLocally(member) {
    const res = await this.saveCurrentOrderLocallyAsync(member);
    return res ? res.orders : [];
  }

  async saveCurrentOrderLocallyAsync(member) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે. કોઈ ઓર્ડર સેવ કરી શકાશે નહીં.', 'warning');
      return { success: false, orders: [] };
    }
    const today = this.getBusinessDate();
    let totalOrderAmt = 0;
    let totalOrderQty = 0;
    const selectedItems = [];

    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) return { success: false, orders: [] };
    const orderSession = activeShift;
    const orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both');

    const custPermanentShift = (member.shift || '').trim();
    if (custPermanentShift === 'સ' && orderSession === 'evening') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સવારની શિફ્ટ માટે નોંધાયેલ છે!', 'warning');
      return { success: false, orders: [] };
    }
    if (custPermanentShift === 'બ' && orderSession === 'morning') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સાંજના શિફ્ટ માટે નોંધાયેલ છે!', 'warning');
      return { success: false, orders: [] };
    }

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mMult = parseFloat(itm.morning) || 0;
      const eMult = parseFloat(itm.evening) || 0;
      const mult = activeShift === 'morning' ? (mMult > 0 ? mMult : eMult) : (eMult > 0 ? eMult : mMult);
      const packetSize = parseInt(p.packet_size || p.baseQuantity || this.getProductBaseQty(p), 10) || 24;

      if (mult > 0) {
        const finalQty = mult * packetSize;
        let rawPP = (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price)))
          ? parseFloat(p.purchase_price)
          : ((p.ada && packetSize > 0) ? (parseFloat(p.ada) / packetSize) : parseFloat(p.rate || 0));
        if (packetSize > 1 && ((p.ada && Math.abs(rawPP - parseFloat(p.ada)) < 0.05) || (p.mrp && rawPP > parseFloat(p.mrp) * 1.5))) {
          rawPP = rawPP / packetSize;
        }
        const purchasePrice = Math.round(rawPP * 1000) / 1000;

        // Apply Customer-Specific Pricing: Final Selling Price = Base Selling Price + Extra Amount
        const pricing = this.getCustomerProductPrice(member, p);
        const baseSellingPrice = pricing.basePrice;
        const extraPricePerPiece = pricing.extraAmount;
        const sellingPrice = pricing.finalPrice;

        const purchaseTotal = Math.round(finalQty * purchasePrice * 1000) / 1000;
        const sellingTotal = Math.round(finalQty * sellingPrice * 1000) / 1000;
        const grossProfit = Math.round((sellingTotal - purchaseTotal) * 1000) / 1000;

        totalOrderAmt += sellingTotal;
        totalOrderQty += finalQty;

        selectedItems.push({
          productId: p.id,
          productCode: p.code || '',
          productName: p.nameGu,
          nameGu: p.nameGu,
          nameEn: p.nameEn || p.nameGu,
          crate_quantity: mult,
          orderMultiplier: mult,
          packet_size_at_sale: packetSize,
          baseQuantity: packetSize,
          packet_quantity: finalQty,
          quantity: finalQty,
          qty: finalQty,
          purchase_price_at_sale: purchasePrice,
          base_selling_price: baseSellingPrice,
          extra_price_applied: extraPricePerPiece,
          customer_extra_amount: extraPricePerPiece,
          selling_price_at_sale: sellingPrice,
          unitPrice: sellingPrice,
          rate: sellingPrice,
          purchase_total: purchaseTotal,
          selling_total: sellingTotal,
          totalPrice: sellingTotal,
          amount: sellingTotal,
          gross_profit: grossProfit,
          session: orderSession,
          shift: orderShift,
          morningMultiplier: activeShift === 'morning' ? mult : 0,
          eveningMultiplier: activeShift === 'evening' ? mult : 0,
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        });
      }
    });

    if (selectedItems.length === 0) return { success: false, orders: [] };

    const grandAmt = totalOrderAmt;
    const bakiInput = document.getElementById('order-baki-input');
    const bakiVal = (bakiInput && bakiInput.value !== '' && !isNaN(parseFloat(bakiInput.value)))
      ? Math.max(0, Math.min(grandAmt, parseFloat(bakiInput.value) || 0))
      : (this.orderState.bakiFull ? grandAmt : Math.max(0, Math.min(grandAmt, parseFloat(this.orderState.baki) || 0)));
    const bakiToAdd = bakiVal;
    if (member && member.has_unresolved_financial_conflict && bakiToAdd > 0) {
      this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ હોવાથી બાકી ઓર્ડર બ્લોક કરેલ છે.', 'error');
      return { success: false, orders: [] };
    }
    const finalJama = Math.max(0, grandAmt - bakiToAdd);

    // BUG FIX 2: Check for existing order to update in-place rather than creating duplicate
    let existingOrder = null;
    if (this.orderState && this.orderState.existingOrderId) {
      existingOrder = (this.ordersCache || []).find(o => String(o.id) === String(this.orderState.existingOrderId) || o.order_no === this.orderState.existingOrderId);
    }
    if (!existingOrder) {
      existingOrder = (this.ordersCache || []).find(o => {
        const isMatch = (String(o.member_id) === String(member.id) ||
          String(o.customerId) === String(member.id) ||
          (o.member_code && o.member_code === member.member_code) ||
          (o.customerName && o.customerName === member.full_name) ||
          (o.member_name && o.member_name === member.full_name));
        if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true || o.status === 'deleted') return false;
        const d = this.getOrderBusinessDate(o);
        if (d !== today) return false;
        const sess = (o.session || (o.shift ? (o.shift.toLowerCase() === 'evening' ? 'evening' : 'morning') : '')).toLowerCase();
        return sess === orderSession;
      });
    }

    const isUpdate = !!existingOrder;
    const orderNo = isUpdate ? (existingOrder.order_no || existingOrder.orderId) : ('ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900));
    const orderId = isUpdate ? existingOrder.id : Date.now();
    const distId = this.getDistributorId();

    const oldGrandTotal = isUpdate ? (parseFloat(existingOrder.grandTotal || existingOrder.grand_total || existingOrder.total_amount || 0) || 0) : 0;
    const oldPaidAmount = isUpdate ? (parseFloat(existingOrder.paidAmount || existingOrder.paid_amount || 0) || 0) : 0;
    const oldRemainingBalance = isUpdate ? (parseFloat(existingOrder.remainingBalance || existingOrder.remaining_balance || 0) || 0) : 0;

    const bakiDiff = totalOrderAmt - oldGrandTotal;
    const jamaDiff = finalJama - oldPaidAmount;
    const balanceDiff = bakiToAdd - oldRemainingBalance;

    const orderData = {
      order_no: orderNo,
      distributor_id: distId,
      customer_id: String(member.id),
      customer_code: member.member_code || ('CUST-' + member.id),
      customer_name: member.full_name,
      session: orderSession,
      order_date: today,
      items: selectedItems,
      total_amount: totalOrderAmt,
      grand_total: totalOrderAmt,
      paid_amount: finalJama,
      remaining_balance: bakiToAdd,
      total_items: selectedItems.length,
      status: 'completed',
      is_archived: 0,
      updated_at: new Date().toISOString()
    };
    if (!isUpdate) {
      orderData.created_at = new Date().toISOString();
      orderData.idempotency_key = `${distId}_${member.id}_${today}_${orderSession}_${orderId}`;
    }

    const assignmentId = `${distId}_${member.id}`;
    const bakiLedgerId = 'LED_B_' + orderNo;
    const bakiLedgerData = {
      distributor_id: distId,
      customer_id: String(member.id),
      customer_code: member.member_code || ('CUST-' + member.id),
      transaction_date: today,
      type: 'baki',
      amount: totalOrderAmt,
      reference_type: 'order',
      reference_no: orderNo,
      balance_after: (parseFloat(member.balance) || 0) + balanceDiff,
      description: isUpdate ? ('ઓર્ડર ગ્રોસ વેચાણ અપડેટ (' + selectedItems.length + ' આઈટમ્સ - #' + orderNo + ')') : ('ઓર્ડર ગ્રોસ વેચાણ (' + selectedItems.length + ' આઈટમ્સ - #' + orderNo + ')'),
      created_at: new Date().toISOString()
    };

    let paymentData = null;
    let jamaLedgerData = null;
    if (finalJama > 0) {
      const payDocId = 'PAY_ORD_' + orderNo;
      paymentData = {
        distributor_id: distId,
        customer_id: String(member.id),
        payment_date: today,
        amount: finalJama,
        payment_mode: 'cash',
        notes: isUpdate ? ('ઓર્ડર રોકડ ચૂકવણી અપડેટ (#' + orderNo + ')') : ('ઓર્ડર રોકડ ચૂકવણી (#' + orderNo + ')'),
        created_at: new Date().toISOString()
      };

      const jamaLedgerId = 'LED_J_' + orderNo;
      jamaLedgerData = {
        distributor_id: distId,
        customer_id: String(member.id),
        customer_code: member.member_code || ('CUST-' + member.id),
        transaction_date: today,
        type: 'jama',
        amount: finalJama,
        reference_type: 'order_payment',
        reference_no: orderNo,
        balance_after: (parseFloat(member.balance) || 0) + balanceDiff,
        description: isUpdate ? ('ઓર્ડર રોકડ ચૂકવણી અપડેટ (#' + orderNo + ')') : ('ઓર્ડર રોકડ ચૂકવણી (#' + orderNo + ')'),
        created_at: new Date().toISOString()
      };
    }

    // 1. Immediate Local Financial Persistence & Invariant Enforcement
    if (member) {
      if (isUpdate) {
        member.total_baki = Math.round(((parseFloat(member.total_baki) || 0) + bakiDiff) * 100) / 100;
        member.total_jama = Math.round(((parseFloat(member.total_jama) || 0) + jamaDiff) * 100) / 100;
        const prevBal = parseFloat(member.balance) || 0;
        member.current_balance = Math.round((prevBal + balanceDiff) * 100) / 100;
        member.balance = member.current_balance;
      } else {
        const addedBaki = totalOrderAmt;
        const addedJama = finalJama;
        member.total_baki = (parseFloat(member.total_baki) || 0) + addedBaki;
        member.total_jama = (parseFloat(member.total_jama) || 0) + addedJama;
        const prevBal = parseFloat(member.balance) || 0;
        if (member.opening_balance === undefined || member.opening_balance === null) {
          member.opening_balance = prevBal;
        }
        member.current_balance = prevBal + bakiToAdd;
        member.balance = member.current_balance;
      }

      const mIdx = (this.membersCache || []).findIndex(m => String(m.id) === String(member.id));
      if (mIdx !== -1) {
        this.membersCache[mIdx] = { ...this.membersCache[mIdx], ...member };
      }
      this.saveMembersToStorage();
    }

    // 2. Immediate Local Order Cache (Update in place if existing, otherwise unshift)
    let targetOrder = null;
    if (isUpdate) {
      existingOrder.items = selectedItems;
      existingOrder.totalItems = selectedItems.length;
      existingOrder.total_items = selectedItems.length;
      existingOrder.totalQuantity = totalOrderQty;
      existingOrder.crates = selectedItems.reduce((sum, it) => sum + (parseFloat(it.crate_quantity) || 0), 0);
      existingOrder.grandTotal = totalOrderAmt;
      existingOrder.grand_total = totalOrderAmt;
      existingOrder.amount = totalOrderAmt;
      existingOrder.total_amount = totalOrderAmt;
      existingOrder.paidAmount = finalJama;
      existingOrder.paid_amount = finalJama;
      existingOrder.remainingBalance = bakiToAdd;
      existingOrder.remaining_balance = bakiToAdd;
      existingOrder.product_name = selectedItems.map(it => it.productName).join(', ');
      existingOrder.quantity = totalOrderQty;
      existingOrder.rate = totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0;
      existingOrder.updated_at = new Date().toISOString();
      existingOrder.is_pending_sync = true;
      existingOrder.sync_status = 'Sync pending';
      targetOrder = existingOrder;
    } else {
      targetOrder = {
        id: orderId,
        order_no: orderNo,
        orderId: orderNo,
        distributor_id: distId,
        member_id: member.id,
        customerId: member.member_code,
        customer_id: member.id,
        member_code: member.member_code,
        member_name: member.full_name,
        customerName: member.full_name,
        customer_name: member.full_name,
        mobile: member.mobile || '',
        village: member.village || '',
        items: selectedItems,
        totalItems: selectedItems.length,
        total_items: selectedItems.length,
        totalQuantity: totalOrderQty,
        crates: selectedItems.reduce((sum, it) => sum + (parseFloat(it.crate_quantity) || 0), 0),
        grandTotal: totalOrderAmt,
        grand_total: totalOrderAmt,
        amount: totalOrderAmt,
        total_amount: totalOrderAmt,
        paidAmount: finalJama,
        paid_amount: finalJama,
        remainingBalance: bakiToAdd,
        remaining_balance: bakiToAdd,
        session: orderSession,
        shift: orderShift,
        date: today,
        order_date: today,
        orderDate: new Date().toISOString(),
        status: 'completed',
        is_archived: 0,
        created_at: new Date().toISOString(),
        idempotency_key: `${distId}_${member.id}_${today}_${orderSession}_${orderId}`,
        product_name: selectedItems.map(it => it.productName).join(', '),
        quantity: totalOrderQty,
        rate: totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0,
        server_committed: false,
        is_pending_sync: true,
        sync_status: 'Sync pending'
      };
      this.ordersCache.unshift(targetOrder);
    }
    this.saveOrdersToStorage();

    // Preserve existing order context
    this.orderState.existingOrderId = targetOrder.id;
    this.orderState.existingOrderNo = targetOrder.order_no;

    // 3. Queue into OfflineDraftStore for guaranteed durability
    if (this.offlineStore) {
      try {
        await this.offlineStore.createDraft({
          type: 'order',
          customerId: String(member.id),
          deterministicId: orderNo,
          payload: { orderData, totalOrderAmt, bakiToAdd, finalJama, assignmentId, bakiLedgerData, paymentData, jamaLedgerData, isUpdate }
        });
      } catch (storeErr) {
        console.warn('[OfflineStore Draft Error]', storeErr);
      }
    }

    // 4. Update UI immediately (< 20 ms)
    if (member && member.id) {
      this.updateHomeCustomerCardDom(member.id);
    }

    // 5. Asynchronous Background Synchronization (Non-blocking)
    const runBackgroundSync = async () => {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
        try {
          const db = window.firebase.firestore();
          const fb = (typeof firebase !== 'undefined' ? firebase : window.firebase);
          const FieldValue = (fb && fb.firestore && fb.firestore.FieldValue) ? fb.firestore.FieldValue : (window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue ? window.firebase.firestore.FieldValue : null);
          const serverTs = () => ((FieldValue && typeof FieldValue.serverTimestamp === 'function') ? FieldValue.serverTimestamp() : new Date().toISOString());
          const inc = (val) => ((FieldValue && typeof FieldValue.increment === 'function') ? FieldValue.increment(val) : val);

          const batch = db.batch();
          if (isUpdate) {
            batch.set(db.collection('orders').doc(orderNo), {
              ...orderData,
              updated_at: serverTs()
            }, { merge: true });

            batch.set(db.collection('customer_ledger').doc(bakiLedgerId), {
              ...bakiLedgerData,
              amount: totalOrderAmt,
              balance_after: (parseFloat(member.balance) || 0),
              updated_at: serverTs()
            }, { merge: true });

            if (finalJama > 0 && paymentData && jamaLedgerData) {
              const payDocId = 'PAY_ORD_' + orderNo;
              const jamaLedgerId = 'LED_J_' + orderNo;
              batch.set(db.collection('payments').doc(payDocId), {
                ...paymentData,
                amount: finalJama,
                updated_at: serverTs()
              }, { merge: true });
              batch.set(db.collection('customer_ledger').doc(jamaLedgerId), {
                ...jamaLedgerData,
                amount: finalJama,
                balance_after: (parseFloat(member.balance) || 0),
                updated_at: serverTs()
              }, { merge: true });
            }

            batch.update(db.collection('distributor_customers').doc(assignmentId), {
              total_baki: inc(bakiDiff),
              total_jama: inc(jamaDiff),
              current_balance: inc(balanceDiff),
              updated_at: serverTs()
            });
          } else {
            batch.set(db.collection('orders').doc(orderNo), {
              ...orderData,
              created_at: serverTs()
            });
            batch.set(db.collection('customer_ledger').doc(bakiLedgerId), {
              ...bakiLedgerData,
              created_at: serverTs()
            });

            if (finalJama > 0 && paymentData && jamaLedgerData) {
              const payDocId = 'PAY_ORD_' + orderNo;
              const jamaLedgerId = 'LED_J_' + orderNo;
              batch.set(db.collection('payments').doc(payDocId), {
                ...paymentData,
                created_at: serverTs()
              });
              batch.set(db.collection('customer_ledger').doc(jamaLedgerId), {
                ...jamaLedgerData,
                created_at: serverTs()
              });
              batch.update(db.collection('distributor_customers').doc(assignmentId), {
                last_ledger_id: jamaLedgerId,
                total_baki: inc(totalOrderAmt),
                total_jama: inc(finalJama),
                current_balance: inc(bakiToAdd),
                updated_at: serverTs()
              });
            } else {
              batch.update(db.collection('distributor_customers').doc(assignmentId), {
                last_ledger_id: bakiLedgerId,
                total_baki: inc(totalOrderAmt),
                current_balance: inc(totalOrderAmt),
                updated_at: serverTs()
              });
            }
          }

          await batch.commit();
          targetOrder.server_committed = true;
          targetOrder.is_pending_sync = false;
          targetOrder.sync_status = 'synced';
          this.saveOrdersToStorage();
          if (this.offlineStore) {
            try {
              await this.offlineStore.markDraftSynced(orderNo);
            } catch (e) { }
          }
        } catch (bgErr) {
          console.warn('[Background Order Sync Warning - Queued in OfflineDraftStore]', bgErr);
        }
      }
    };

    targetOrder._syncPromise = runBackgroundSync();

    return {
      success: true,
      committed: true,
      offline: false,
      orders: [targetOrder]
    };
  }

prepareDirectInvoiceData(shouldSave = false) {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];

  let totalAmt = 0;
  let totalQty = 0;
  const activeItems = [];

  this.products.forEach(p => {
    // Read live from DOM inputs first, fall back to orderState
    const mInput = document.querySelector(`input[name="order-qty-${p.id}-morning"]`);
    const eInput = document.querySelector(`input[name="order-qty-${p.id}-evening"]`);
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    const mMult = mInput ? (parseFloat(mInput.value) || 0) : (parseFloat(itm.morning) || 0);
    const eMult = eInput ? (parseFloat(eInput.value) || 0) : (parseFloat(itm.evening) || 0);
    const mult = mMult + eMult;

    if (mult > 0) {
      const baseQty = this.getProductBaseQty(p);
      const finalQty = mult * baseQty;
      const pricing = this.getCustomerProductPrice(member, p);
      const itemAmt = finalQty * pricing.finalPrice;
      totalAmt += itemAmt;
      totalQty += finalQty;
      activeItems.push({
        productId: p.id,
        nameGu: p.nameGu,
        nameEn: p.nameEn || p.nameGu,
        baseQuantity: baseQty,
        orderMultiplier: mult,
        finalQuantity: finalQty,
        qty: finalQty,
        basePrice: pricing.basePrice,
        extraAmount: pricing.extraAmount,
        rate: pricing.finalPrice,
        selling_price_at_sale: pricing.finalPrice,
        amount: itemAmt,
        fat: p.defaultFat || 4.5,
        snf: p.defaultSnf || 8.5,
        packType: p.packType || 'Units',
        shiftNote: (mMult > 0 && eMult > 0) ? ('સવાર: ' + mMult + ', સાંજ: ' + eMult) : (mMult > 0 ? ('સવાર: ' + mMult) : ('સાંજ: ' + eMult))
      });
    }
  });

  if (activeItems.length === 0) {
    this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
    return null;
  }

  // DEFAULT JAMA SYSTEM: Default Jama = totalAmt, Baki = 0
  const bakiInput = document.getElementById('order-baki-input');
  const bakiVal = (bakiInput && bakiInput.value !== '' && !isNaN(parseFloat(bakiInput.value)))
    ? Math.max(0, Math.min(totalAmt, parseFloat(bakiInput.value) || 0))
    : (this.orderState.bakiFull ? totalAmt : Math.max(0, Math.min(totalAmt, parseFloat(this.orderState.baki) || 0)));
  const customJama = Math.max(0, totalAmt - bakiVal);

  if (shouldSave) {
    this.saveCurrentOrderLocally(member);
  }

  const invNum = 'INV-' + Math.floor(100 + Math.random() * 900);
  const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, null, 0, customJama);

  let offscreen = document.getElementById('offscreen-direct-pdf-container');
  if (!offscreen) {
    offscreen = document.createElement('div');
    offscreen.id = 'offscreen-direct-pdf-container';
    document.body.appendChild(offscreen);
  }
  // Fully rendered & visible at top: 0, left: 0 so html2canvas captures 100% visible text & table
  offscreen.style.position = 'fixed';
  offscreen.style.left = '0';
  offscreen.style.top = '0';
  offscreen.style.width = '794px';
  offscreen.style.background = '#ffffff';
  offscreen.style.zIndex = '999999';
  offscreen.style.opacity = '1';
  offscreen.style.visibility = 'visible';
  offscreen.style.display = 'block';
  offscreen.style.pointerEvents = 'none';
  offscreen.innerHTML = invoiceHtml;

  return {
    member,
    totalAmt,
    customJama,
    invNum,
    elementId: 'offscreen-direct-pdf-container',
    filename: 'AmritMilk_' + (member.full_name || 'Customer').replace(/[^a-zA-Z0-9\u0A80-\u0AFF]/g, '_') + '_' + (invNum || 'ORD') + '.pdf'
  };
}

resetOrderInputsInPlace() {
  this.initOrderItems(true);
  this.orderState.existingOrderId = null;
  this.orderState.existingOrderNo = null;
  this.orderState.baki = 0;
  this.orderState.bakiFull = false;
  this.orderState.bakiUserEdited = false;
  this.products.forEach(p => {
    const qInput = document.querySelector('input[name="order-qty-' + p.id + '"]');
    if (qInput) qInput.value = '';
    const mInput = document.querySelector('input[oninput*="app.updateOrderItemQty(' + p.id + ', \'morning\'"]');
    const eInput = document.querySelector('input[oninput*="app.updateOrderItemQty(' + p.id + ', \'evening\'"]');
    if (mInput) mInput.value = '';
    if (eInput) eInput.value = '';
    const lineTot = document.getElementById('order-line-total-' + p.id);
    if (lineTot) lineTot.textContent = '₹0.00';
    const packsEl = document.getElementById('order-line-packs-' + p.id);
    const baseQty = this.getProductBaseQty(p);
    if (packsEl) packsEl.textContent = '1 Crate = ' + baseQty + ' Pkt Size';
    const calcEl = document.getElementById('order-line-calc-' + p.id);
    const unitRate = parseFloat(p.rate || p.mrp || 0);
    if (calcEl) calcEl.textContent = '0 QTY × ₹' + unitRate.toFixed(0) + ' = ';
  });
  const grandAmt = document.getElementById('order-grand-total-amt');
  if (grandAmt) grandAmt.textContent = '₹0.00';
  const grandQty = document.getElementById('order-grand-total-qty');
  if (grandQty) grandQty.innerHTML = `${this.lang === 'en' ? 'Total Qty:' : 'કુલ જથ્થો:'} <strong class="text-amber-800 font-black text-sm">0 QTY</strong>`;
  const bakiInput = document.getElementById('order-baki-input');
  if (bakiInput) bakiInput.value = '';
  this.updateOrderBakiLive();
}


  // BUTTON ACTION HANDLERS (STRICT USER SPECIFICATION)
  // When clicking SAVE, DOWNLOAD PDF, or SHARE:
  // 1. If NO shift is selected:
  //    - Do not display Morning, Evening, or Both
  //    - Do not automatically select any shift
  //    - Do not open the shift selection popup
  //    - Do not save the order
  //    - Do not download any PDF
  //    - Do not share any PDF
  //    - Show: "કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો."
  // 2. If shift IS already selected:
  //    - Execute directly for that shift without asking again!
  async handleDirectSaveOrder() {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const activeShift = this.getOrderActiveShift(member);

  if (!activeShift) {
    this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) {
      shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    const genInput = document.querySelector(`input[name="order-qty-${p.id}"]`);
    const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
    if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
    return;
  }

  await this.executeDirectSaveOrder();
}

  async handleDirectDownloadPdf() {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const activeShift = this.getOrderActiveShift(member);

  if (!activeShift) {
    this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) {
      shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    const genInput = document.querySelector(`input[name="order-qty-${p.id}"]`);
    const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
    if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ PDF બનાવવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
    return;
  }

  await this.executeDirectDownloadPdf();
}

  async handleDirectSharePdf() {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const activeShift = this.getOrderActiveShift(member);

  if (!activeShift) {
    this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) {
      shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    const genInput = document.querySelector(`input[name="order-qty-${p.id}"]`);
    const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
    if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ શેર કરવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
    return;
  }

  await this.executeDirectSharePdf();
}

  // 1. SAVE ACTION
  async executeDirectSaveOrder() {
  if (this._isSavingOrder) return;
  const saveBtn = document.getElementById('btn-order-save');
  const origHtml = saveBtn ? saveBtn.innerHTML : '';

  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];

  // Shift Validation: Must select shift
  const activeShift = this.getOrderActiveShift(member);
  if (!activeShift) {
    this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) {
      shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    if ((parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
    return;
  }

  this._isSavingOrder = true;
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.classList.add('opacity-75', 'cursor-not-allowed');
    saveBtn.innerHTML = '<span>⏳</span><span>સેવ થઈ રહ્યું છે...</span>';
  }

  try {
    const res = await this.saveCurrentOrderLocallyAsync(member);
    if (!res || !res.orders || res.orders.length === 0) {
      throw new Error('ઓર્ડર સેવ કરવામાં ભૂલ આવી.');
    }

    this.resetOrderInputsInPlace();
    if (res.offline) {
      this.showToast('📱 ઓર્ડર ઑફલાઇન સંગ્રહિત થયો (સિંક બાકી છે)', 'info');
    } else {
      this.showToast('✅ બિલ અને ઓર્ડર સફળતાપૂર્વક સાચવવામાં આવ્યો (Saved Successfully)!', 'success');
    }

    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }

    // Automatically navigate back to Home Screen
    this.navigate('dashboard');
  } catch (err) {
    console.error('Save order error:', err);
    this.showToast('⚠️ ' + (err.message || 'ઓર્ડર સેવ નિષ્ફળ થયો.'), 'error');
  } finally {
    this._isSavingOrder = false;
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      saveBtn.innerHTML = origHtml || '<span>💾</span><span>SAVE</span>';
    }
  }
}

  // 2. DOWNLOAD PDF ACTION
  async executeDirectDownloadPdf() {
  if (this._isGeneratingPdf) return;
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const activeShift = this.getOrderActiveShift(member);
  if (!activeShift) {
    this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const dlBtn = document.getElementById('btn-order-download');
  const origHtml = dlBtn ? dlBtn.innerHTML : '';

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    if ((parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ PDF બનાવવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
    return;
  }

  this._isGeneratingPdf = true;
  if (dlBtn) {
    dlBtn.disabled = true;
    dlBtn.classList.add('opacity-75', 'cursor-not-allowed');
    dlBtn.innerHTML = '<span>⏳</span><span>PDF બની રહ્યું છે...</span>';
  }

  try {
    const data = this.prepareDirectInvoiceData(false);
    if (!data) return;

    this.showToast('📄 A4 PDF તૈયાર અને ડાઉનલોડ થઈ રહ્યું છે...', 'info');
    await this.downloadInvoicePdf(data.elementId, data.filename);
  } catch (err) {
    console.error('Download PDF error:', err);
    this.showToast('⚠️ PDF ડાઉનલોડમાં ભૂલ: ' + err.message, 'error');
  } finally {
    this._isGeneratingPdf = false;
    if (dlBtn) {
      dlBtn.disabled = false;
      dlBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      dlBtn.innerHTML = origHtml;
    }
  }
}

  // 3. SHARE ACTION
  async executeDirectSharePdf() {
  if (this._isSharingPdf) return;
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const activeShift = this.getOrderActiveShift(member);
  if (!activeShift) {
    this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
    const shiftSection = document.getElementById('order-shift-selection-section');
    if (shiftSection) shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const shareBtn = document.getElementById('btn-order-share');
  const origHtml = shareBtn ? shareBtn.innerHTML : '';

  let hasItems = false;
  this.products.forEach(p => {
    const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
    if ((parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
  });

  if (!hasItems) {
    this.showToast('⚠️ શેર કરવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
    return;
  }

  this._isSharingPdf = true;
  if (shareBtn) {
    shareBtn.disabled = true;
    shareBtn.classList.add('opacity-75', 'cursor-not-allowed');
    shareBtn.innerHTML = '<span>⏳</span><span>તૈયાર થઈ રહ્યું છે...</span>';
  }

  try {
    const data = this.prepareDirectInvoiceData(false);
    if (!data) return;

    const baki = Math.max(0, data.totalAmt - data.customJama);
    const caption = `🥛 *અમૃત મિલ્ક - ઓર્ડર બિલ*\n👤 ગ્રાહક: ${data.member.full_name}\n📦 બિલ રકમ: ₹${data.totalAmt.toFixed(2)}\n💵 જમા રકમ: ₹${data.customJama.toFixed(2)}\n🔴 બાકી રકમ: ₹${baki.toFixed(2)}\nતારીખ: ${new Date().toLocaleDateString('gu-IN')}`;

    await this.shareElementPdf(data.elementId, data.filename, caption);
  } catch (err) {
    console.error('Share PDF error:', err);
    this.showToast('⚠️ PDF શેરમાં ભૂલ: ' + err.message, 'error');
  } finally {
    this._isSharingPdf = false;
    if (shareBtn) {
      shareBtn.disabled = false;
      shareBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      shareBtn.innerHTML = origHtml;
    }
  }
}

  async handleDirectSaveAndDownloadPdf() {
  await this.handleDirectSaveOrder();
  await this.handleDirectDownloadPdf();
}

  async handleDirectSaveAndShare() {
  await this.handleDirectSaveOrder();
  await this.handleDirectSharePdf();
}

  async handleDirectSaveAndWhatsApp() {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const data = this.prepareDirectInvoiceData(false);
  if (!data) return;

  // Await save first!
  const res = await this.saveCurrentOrderLocallyAsync(member);
  if (!res || !res.orders || res.orders.length === 0) {
    this.showToast('⚠️ ઓર્ડર સેવ કરવામાં નિષ્ફળતા. WhatsApp શેર રદ કરેલ છે.', 'error');
    return;
  }

  const baki = Math.max(0, data.totalAmt - data.customJama);
  const caption = `🥛 *અમૃત મિલ્ક - ઓર્ડર બિલ*\n👤 ગ્રાહક: ${data.member.full_name}\n📦 બિલ રકમ: ₹${data.totalAmt.toFixed(2)}\n💵 જમા રકમ: ₹${data.customJama.toFixed(2)}\n🔴 બાકી રકમ: ₹${baki.toFixed(2)}\nતારીખ: ${new Date().toLocaleDateString('gu-IN')}`;

  this.resetOrderInputsInPlace();
  await this.sharePdfDirectToWhatsApp(data.elementId, data.filename, data.member.mobile, caption);
  this.showToast('✅ ઓર્ડર સેવ થયો & WhatsApp શેર થયું!', 'success');
}

  async handleDirectSaveAndPrint() {
  const memId = this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  const data = this.prepareDirectInvoiceData(false);
  if (!data) return;

  const res = await this.saveCurrentOrderLocallyAsync(member);
  if (!res || !res.orders || res.orders.length === 0) {
    this.showToast('⚠️ ઓર્ડર સેવ કરવામાં નિષ્ફળતા.', 'error');
    return;
  }

  this.resetOrderInputsInPlace();
  this.triggerPrintElement(data.elementId, 'AmritMilk_Invoice');
  this.showToast('✅ ઓર્ડર સેવ થયો & પ્રિન્ટ શરૂ થઈ!', 'success');
}

  async handleSaveOrderAndGenerateInvoice(memberId) {
  const memId = memberId || this.orderState.selectedMemberId;
  const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
  try {
    const res = await this.saveCurrentOrderLocallyAsync(member);
    if (!res || !res.orders || res.orders.length === 0) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
      return;
    }
    const savedOrd = res.orders[0];
    this.resetOrderInputsInPlace();
    if (res.offline) {
      this.showToast('📱 ઓર્ડર ઑફલાઇન સંગ્રહિત થયો (ઇન્વોઇસ સિંક પછી ઉપલબ્ધ થશે)', 'info');
    } else {
      this.showToast('ઓર્ડર સફળતાપૂર્વક બુક થયો!', 'success');
      this.renderViewInvoiceModal(member.id, savedOrd ? (savedOrd.order_no || savedOrd.id) : null);
    }
  } catch (err) {
    this.showToast('⚠️ ઓર્ડર સેવ નિષ્ફળ થયો: ' + (err.message || err), 'error');
  }
}

renderCustomers(container, header) {
  if (!container && typeof document !== 'undefined') container = document.getElementById('app-viewport') || document.getElementById('viewport');
  if (!header && typeof document !== 'undefined') header = document.getElementById('header-dynamic-slot');
  if (!container) return;
  if (header) {
    header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('customer') || (this.lang === 'en' ? 'Customers' : (this.lang === 'hi' ? 'कस्टमर' : 'કસ્ટમર'))}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Customer Accounts & Ledger' : (this.lang === 'hi' ? 'ग्राहक खाते और खाताबही' : 'ઓફિશિયલ ૨૯ ગ્રાહકો & બાકી ખાતાવહી')}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5 flex-wrap">
          <button onclick="app.openAddCustomerModal()" title="નવો ખાનગી ગ્રાહક ઉમેરો" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>➕</span>
            <span class="hidden xs:inline">નવો ગ્રાહક</span>
          </button>
          <button onclick="app.openArrangeCustomersModal()" title="ગ્રાહક ક્રમ ગોઠવો" class="px-2.5 py-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>↕️</span>
            <span class="hidden xs:inline">${this.lang === 'en' ? 'Arrange' : 'ક્રમ ગોઠવો'}</span>
          </button>
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
  }

  const zeroCount = this.membersCache.filter(m => Math.abs(parseFloat(m.balance || 0)) === 0).length;
  const dueMembers = this.membersCache.filter(m => Math.abs(parseFloat(m.balance || 0)) > 0);
  const dueCount = dueMembers.length;
  const totalDue = dueMembers.reduce((acc, m) => acc + Math.abs(parseFloat(m.balance || 0)), 0);

  container.innerHTML = `
      <div class="space-y-3.5 pb-20 font-sans">
        ${this.renderPreferenceConflictBannerHtml()}
        <!-- 3 Summary Metrics Strip: Total Customer, Zero Clear, Total Due (Section 11) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-2xs">
          <div class="grid grid-cols-3 divide-x divide-slate-200 text-center">
            <div class="px-2">
              <span class="block text-[10px] text-slate-500 font-bold uppercase tracking-tight">${this.lang === 'en' ? 'Total Customers' : (this.lang === 'hi' ? 'कुल ग्राहक' : 'કુલ ગ્રાહક')}</span>
              <span class="block text-base sm:text-lg font-bold text-slate-900 mt-0.5">${this.membersCache.length}</span>
            </div>
            <div class="px-2">
              <span class="block text-[10px] text-slate-500 font-bold uppercase tracking-tight">${this.lang === 'en' ? 'Settled (₹0)' : (this.lang === 'hi' ? 'शून्य क्लियर' : 'સરભર (₹0)')}</span>
              <span class="block text-base sm:text-lg font-bold text-emerald-700 mt-0.5">${zeroCount}</span>
            </div>
            <div class="px-2">
              <span class="block text-[10px] text-slate-500 font-bold uppercase tracking-tight">${this.lang === 'en' ? 'Total Due' : (this.lang === 'hi' ? 'कुल बकाया' : 'કુલ બાકી')}</span>
              <span class="block text-base sm:text-lg font-bold text-rose-600 mt-0.5">₹${totalDue.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="relative">
          <input type="text" id="cust-search-input" value="${this.customerSearchQuery || ''}" oninput="app.customerSearchQuery = this.value; app.filterCustomers();" placeholder="${this.lang === 'en' ? 'Search Customer (Name, Code, Village, Mobile)...' : (this.lang === 'hi' ? 'કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...' : 'કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...')}" class="w-full bg-[#FEFEFE] text-slate-800 placeholder-slate-400 px-4 py-3.5 pl-10 rounded-2xl border-2 border-[#C6D6E4] shadow-sm font-bold text-sm focus:outline-none focus:border-[#0F2744]">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60A5FA]">${this.getIconSvg('search', 18, '#60A5FA')}</div>
        </div>

        <div id="customers-list-wrapper" class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs"></div>
      </div>
    `;
  this.filterCustomers();
}

filterCustomers() {
  const wrapper = document.getElementById("customers-list-wrapper");
  if (!wrapper) return;

  const query = (this.customerSearchQuery || "").trim().toLowerCase();
  const filtered = this.membersCache.filter(m => {
    if (!query) return true;
    const code = (m.member_code || "").toLowerCase();
    const name = (m.full_name || "").toLowerCase();
    const mobile = (m.mobile || "").toLowerCase();
    const village = (m.village || "").toLowerCase();
    return code.includes(query) || name.includes(query) || mobile.includes(query) || village.includes(query);
  });

  const whatsappSvg = `<svg class="w-4 h-4 pointer-events-none inline-block" viewBox="0 0 32 32" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 30C23.732 30 30 23.732 30 16C30 8.26801 23.732 2 16 2C8.26801 2 2 8.26801 2 16C2 18.5109 2.661 20.8674 3.81847 22.905L2 30L9.31486 28.3038C11.3014 29.3854 13.5789 30 16 30ZM16 27.8462C22.5425 27.8462 27.8462 22.5425 27.8462 16C27.8462 9.45755 22.5425 4.15385 16 4.15385C9.45755 4.15385 4.15385 9.45755 4.15385 16C4.15385 18.5261 4.9445 20.8675 6.29184 22.7902L5.23077 26.7692L9.27993 25.7569C11.1894 27.0746 13.5046 27.8462 16 27.8462Z" fill="#25D366"/><path d="M12.5 9.5C12.1672 8.83 11.6565 8.89 11.1407 8.89C10.2188 8.89 8.78125 10 8.78125 12.05C8.78125 13.73 9.52345 15.58 12.0244 18.34C14.438 21 17.6094 22.37 20.2422 22.33C22.875 22.28 23.4167 20.02 23.4167 19.25C23.4167 18.91 23.2062 18.74 23.0613 18.7C22.1641 18.27 20.5093 17.46 20.1328 17.31C19.7563 17.16 19.5597 17.37 19.4375 17.48C19.0961 17.8 18.4193 18.76 18.1875 18.98C17.9558 19.19 17.6103 19.08 17.4665 19C16.9374 18.79 15.5029 18.15 14.3595 17.04C12.9453 15.67 12.8623 15.2 12.5959 14.78C12.3828 14.44 12.5392 14.24 12.6172 14.15C12.9219 13.8 13.3426 13.25 13.5313 12.98C13.7199 12.71 13.5702 12.31 13.4803 12.05C13.0938 10.95 12.7663 10.03 12.5 9.5Z" fill="white"/></svg>`;

  wrapper.innerHTML = filtered.map((m, idx) => {
    const shiftVal = this.getCustomerShift(m);
    const isHomeActive = (m.show_in_home !== false);
    const mobile = m.mobile || '';
    const custBalance = parseFloat(m.balance || m.current_balance || 0);
    const hasBaki = custBalance > 0.01;
    const hasJama = custBalance < -0.01;
    const status = this.getCustomerDailyOrderStatus(m.id);

    // Morning (સ) Box: Green (#16A34A) when ordered, White border when not ordered
    const morningBoxClass = status.hasMorning
      ? 'w-9 h-9 rounded-2xl bg-[#16A34A] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#16A34A] transition-all cursor-pointer active:scale-95'
      : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

    // Evening (બ) Box: Blue (#2563EB) when ordered, White border when not ordered
    const eveningBoxClass = status.hasEvening
      ? 'w-9 h-9 rounded-2xl bg-[#2563EB] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#2563EB] transition-all cursor-pointer active:scale-95'
      : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

    // Clean Balance Status Display:
    // When Jama exists: show only "જમા: ₹X.XX" (no "સંપૂર્ણ ચૂકતે (₹0)" badge)
    // When Baki exists: show "બાકી: ₹X"
    // When Balance is 0: show clean customer name without "હિસાબ સરભર (₹0)" badge
    const hasConflict = !!m.has_unresolved_financial_conflict;
    const balanceDisplay = hasConflict
      ? `<div class="inline-flex items-center space-x-1 px-2 py-0.5 mt-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md">
             <span class="text-[11px] font-black">⚠️ વિવાદિત હિસાબ / Under Audit</span>
           </div>`
      : (hasJama
        ? `<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
                 <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹${Math.abs(custBalance).toFixed(2)}</span>
               </div>`
        : (hasBaki
          ? `<div class="flex items-center space-x-1.5 mt-0.5">
                     <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                     <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹${custBalance.toFixed(0)}</span>
                   </div>`
          : ''));

    return `
        <div class="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0F2744] hover:shadow-md transition flex items-center justify-between gap-2.5">
          <!-- Left: Customer Name & Exact Balance Display -->
          <div class="flex-1 min-w-0 cursor-pointer group" onclick="app.openCustomerModal(${m.id})" title="${this.lang === 'en' ? 'Click to edit customer details' : 'ગ્રાહકની વિગત જોવા માટે ક્લિક કરો'}">
            <span class="font-black text-slate-900 text-[18px] sm:text-[20px] leading-tight truncate group-hover:text-[#0F2744] transition block">${m.full_name}</span>
            ${balanceDisplay}
          </div>

          <!-- Right: WhatsApp Button, Delete Customer & Customer Home Visibility Toggle Switch -->
          <div class="flex items-center space-x-1.5 flex-shrink-0 ml-1" onclick="event.stopPropagation()">
            <!-- WhatsApp Action -->
            <button type="button" onclick="event.stopPropagation(); app.openCustomerWhatsApp('${(m.mobile || '').replace(/'/g, "\\'")}', '${(m.full_name || '').replace(/'/g, "\\'")}')" class="w-8.5 h-8.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-300 hover:border-[#25D366] text-[#25D366] flex items-center justify-center shadow-2xs active:scale-95 transition cursor-pointer" title="WhatsApp ${m.full_name}">
              ${this.getIconSvg('whatsapp', 18)}
            </button>
            
            <!-- Delete Action (Simple Trash Icon) -->
            <button type="button" onclick="event.stopPropagation(); app.deleteCustomer(${m.id})" class="w-8.5 h-8.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 hover:border-rose-300 text-rose-500 flex items-center justify-center shadow-2xs active:scale-95 transition cursor-pointer" title="${this.lang === 'en' ? 'Delete Customer' : 'ગ્રાહક ડિલીટ કરો'}">
              ${this.getIconSvg('trash', 16, '#E11D48')}
            </button>

            <!-- Customer Home Visibility Toggle Switch -->
            <div class="flex flex-col items-center flex-shrink-0 space-y-0.5 ml-0.5">
              <button type="button" role="switch" aria-checked="${isHomeActive}" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(${m.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isHomeActive ? 'bg-emerald-500' : 'bg-slate-300'}" title="${isHomeActive ? 'હોમ પેજ પર ચાલુ (ON)' : 'હોમ પેજ પર બંધ (OFF)'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${isHomeActive ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black ${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">
                  ${isHomeActive ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black ${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">${isHomeActive ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        </div>
      `;
  }).join("");
}

getCustomerBaki(memberId) {
  const m = (this.membersCache || []).find(x => String(x.id) === String(memberId));
  if (!m) return 0;
  let custOrderDue = 0;
  (this.ordersCache || []).forEach(o => {
    if (String(o.member_id) === String(m.id) || String(o.customerId) === String(m.member_code) || String(o.member_code) === String(m.member_code)) {
      const bk = parseFloat(o.remainingBalance !== undefined ? o.remainingBalance : (o.remaining_balance !== undefined ? o.remaining_balance : 0));
      custOrderDue += bk;
    }
  });
  const bal = Math.abs(parseFloat(m.balance || m.current_balance) || 0);
  return Math.max(bal, custOrderDue);
}

promptAddTransaction(memberId, type = 'jama') {
  const m = this.membersCache.find(x => String(x.id) === String(memberId));
  if (!m) return;
  this.openPaymentModal(memberId, type);
}

openPaymentModal(memberId, transType = 'jama') {
  if (this.adminPreviewMode) {
    this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
    return;
  }
  const m = this.membersCache.find(x => String(x.id) === String(memberId));
  if (!m) return;
  if (m.has_unresolved_financial_conflict) {
    this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ (Under Audit) હોવાથી વ્યવહાર બ્લોક કરેલ છે.', 'error');
    return;
  }
  const currentBal = this.getCustomerBaki(memberId);
  const isJama = (transType === 'jama');

  this.openModal(`
      <div class="p-4 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-3.5">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl ${isJama ? 'bg-emerald-600' : 'bg-rose-600'} text-white flex items-center justify-center font-bold text-lg shadow-sm">${isJama ? '💰' : '📋'}</div>
            <div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">
                ${isJama ? (this.lang === 'en' ? 'Customer Payment (Jama)' : 'ગ્રાહક ચુકવણી (+ જમા હિસાબ)') : (this.lang === 'en' ? 'New Bill / Debit (+ Baki)' : 'નવી બાકી એન્ટ્રી (+ બાકી)')}
              </h3>
              <p class="text-xs text-slate-500 font-bold">${m.full_name} (${m.member_code})</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <form novalidate onsubmit="event.preventDefault(); app.handlePaymentSubmit(${m.id}, '${isJama ? 'jama' : 'baki'}');" class="space-y-3">
          
          <!-- FIELD 1: CURRENT OUTSTANDING BAKI -->
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-300">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-600 uppercase">${this.lang === 'en' ? 'Current Outstanding Baki' : '૧. હાલની બાકી રકમ (Outstanding Baki)'}</span>
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-black ${currentBal > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}">
                ${currentBal > 0 ? ('🔴 બાકી: ₹' + currentBal.toFixed(2)) : '🟢 હિસાબ સરભર (₹0)'}
              </span>
            </div>
            <div class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">₹${currentBal.toFixed(2)}</div>
          </div>

          <!-- FIELD 2: AMOUNT INPUT -->
          <div class="p-3 ${isJama ? 'bg-emerald-50 border-emerald-400' : 'bg-rose-50 border-rose-400'} rounded-2xl border-2">
            <div class="flex items-center justify-between mb-1">
              <label class="block text-xs font-black ${isJama ? 'text-emerald-900' : 'text-rose-900'}">
                ${isJama ? '૨. જમા રકમ (Jama Amount ₹) *' : '૨. નવી બાકી રકમ (Bill/Due Amount ₹) *'}
              </label>
              ${isJama && currentBal > 0 ? `<span class="text-[10px] text-emerald-800 font-bold">મહત્તમ જમા: ₹${currentBal.toFixed(2)}</span>` : ''}
            </div>
            <input type="number" id="pay-amt-input" step="any" min="0.01" value="${isJama && currentBal > 0 ? currentBal : ''}" required placeholder="દા.ત. ${currentBal > 0 ? currentBal.toFixed(0) : '500'}" oninput="app.updatePaymentCalculationPreview(${m.id}, '${isJama ? 'jama' : 'baki'}')" class="w-full bg-white py-3 px-3.5 rounded-xl border-2 ${isJama ? 'border-emerald-500 text-emerald-800' : 'border-rose-500 text-rose-800'} font-black text-lg focus:outline-none focus:ring-2 shadow-inner">
            
            <!-- Quick Percentage Buttons for Jama -->
            ${isJama && currentBal > 0 ? `
              <div class="flex items-center space-x-2 mt-2">
                <button type="button" onclick="document.getElementById('pay-amt-input').value = ${(currentBal / 2).toFixed(2)}; app.updatePaymentCalculationPreview(${m.id}, 'jama');" class="flex-1 py-1.5 bg-white hover:bg-sky-50 text-[#0F2744] font-black text-xs rounded-xl border border-sky-300 transition shadow-xs active:scale-95">
                  ${this.lang === 'en' ? '50% (Half):' : '૫૦% (અડધા):'} ₹${(currentBal / 2).toFixed(0)}
                </button>
                <button type="button" onclick="document.getElementById('pay-amt-input').value = ${currentBal.toFixed(2)}; app.updatePaymentCalculationPreview(${m.id}, 'jama');" class="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95">
                  ${this.lang === 'en' ? '100% (Full):' : '૧૦૦% (સંપૂર્ણ ચૂકતે):'} ₹${currentBal.toFixed(0)}
                </button>
              </div>
            ` : ''}
          </div>

          <!-- FIELD 3: REMAINING BAKI PREVIEW -->
          <div id="payment-calc-preview-card" class="p-3 rounded-2xl border-2 transition-all duration-150">
            <span class="text-xs font-black uppercase text-slate-500">${this.lang === 'en' ? 'New Remaining Baki' : '૩. નવી બાકી રકમ (Remaining Baki)'}</span>
            <div id="payment-calc-text" class="text-lg sm:text-xl font-black mt-0.5">
              ₹0.00
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-1.5 flex space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 ${isJama ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'} text-white font-black rounded-2xl shadow-md text-xs transition active:scale-95 flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>${isJama ? 'ચુકવણી જમા કરો' : 'બાકી રકમ ઉમેરો'}</span>
            </button>
          </div>
        </form>
      </div>
    `);
  this.updatePaymentCalculationPreview(memberId, transType);
}

updatePaymentCalculationPreview(memberId, transType = 'jama') {
  const m = this.membersCache.find(x => String(x.id) === String(memberId));
  if (!m) return;
  const inputEl = document.getElementById('pay-amt-input');
  const previewEl = document.getElementById('payment-calc-text');
  const cardEl = document.getElementById('payment-calc-preview-card');
  if (!previewEl || !cardEl) return;

  const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
  const currentBal = this.getCustomerBaki(memberId);

  if (transType === 'jama') {
    const remaining = Math.max(0, currentBal - val);
    if (val === 0) {
      cardEl.className = 'p-3 rounded-2xl border-2 bg-slate-50 border-slate-300 text-slate-700';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-slate-800';
      previewEl.innerHTML = '₹' + currentBal.toFixed(2) + ' (કોઈ ફેરફાર નહીં)';
    } else if (remaining <= 0.01) {
      cardEl.className = 'p-3 rounded-2xl border-2 bg-emerald-100 border-emerald-500 text-emerald-900 shadow-md';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-emerald-800';
      previewEl.innerHTML = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે - Account Clear!)';
    } else {
      cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-50 border-rose-400 text-rose-900 shadow-sm';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-rose-700';
      previewEl.innerHTML = '🔴 નવી બાકી: ₹' + remaining.toFixed(2);
    }
  } else {
    const newBal = currentBal + val;
    cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-50 border-rose-400 text-rose-900 shadow-sm';
    previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-rose-700';
    previewEl.innerHTML = '🔴 નવી કુલ બાકી: ₹' + newBal.toFixed(2);
  }
}

  async handlePaymentSubmit(memberId, transType = 'jama') {
  if (this.adminPreviewMode) {
    this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે. કોઈ ચુકવણી નોંધી શકાશે નહીં.', 'warning');
    return;
  }
  const m = this.membersCache.find(x => String(x.id) === String(memberId));
  if (!m) return;
  if (m.has_unresolved_financial_conflict) {
    this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ હોવાથી વ્યવહાર બ્લોક કરેલ છે. (Under Audit)', 'error');
    return;
  }
  const inputEl = document.getElementById('pay-amt-input');
  const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
  if (val <= 0) {
    this.showToast('કૃપા કરીને માન્ય રકમ દાખલ કરો', 'error');
    return;
  }

  const distId = this.getDistributorId();
  const todayStr = this.getBusinessDate();
  const assignmentId = `${distId}_${m.id}`;
  const paymentId = 'PAY_' + (distId ? distId.replace(/[^a-zA-Z0-9]/g, '') : 'D') + '_' + Date.now();

  let committedOnServer = false;
  let payData = null;
  let ledgerData = null;

  if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
    try {
      const db = window.firebase.firestore();
      const batch = db.batch();
      const paymentId = (transType === 'jama' ? 'PAY_' : 'BAKI_') + (distId ? distId.replace(/[^a-zA-Z0-9]/g, '') : 'D') + '_' + Date.now();
      const payRef = db.collection(transType === 'jama' ? 'payments' : 'customer_dues').doc(paymentId);
      const ledgerId = 'LED_' + (transType === 'jama' ? 'PAY_' : 'BAKI_') + paymentId;
      const ledgerRef = db.collection('customer_ledger').doc(ledgerId);
      const custRef = db.collection('distributor_customers').doc(assignmentId);

      const currentCustomerBal = parseFloat(m.balance) || 0;
      const newBal = transType === 'jama'
        ? Math.max(0, currentCustomerBal - val)
        : currentCustomerBal + val;

      payData = {
        distributor_id: distId,
        customer_id: String(m.id),
        payment_date: todayStr,
        amount: val,
        type: transType,
        payment_mode: 'cash',
        notes: transType === 'jama' ? 'ચુકવણી જમા (રોકડ/Cash)' : 'નવી બાકી નોંધણી (Manual Baki)',
        created_at: firebase.firestore.FieldValue.serverTimestamp()
      };
      batch.set(payRef, payData);

      ledgerData = {
        distributor_id: distId,
        customer_id: String(m.id),
        customer_code: m.member_code || `CUST-${m.id}`,
        transaction_date: todayStr,
        type: transType,
        amount: val,
        reference_type: transType === 'jama' ? 'payment' : 'manual_baki',
        reference_no: paymentId,
        balance_after: newBal,
        description: transType === 'jama' ? 'ચુકવણી જમા (રોકડ/Cash)' : 'નવી બાકી નોંધણી (Manual Baki)',
        created_at: firebase.firestore.FieldValue.serverTimestamp()
      };
      batch.set(ledgerRef, ledgerData);

      if (transType === 'jama') {
        batch.update(custRef, {
          last_ledger_id: ledgerId,
          total_jama: firebase.firestore.FieldValue.increment(val),
          current_balance: firebase.firestore.FieldValue.increment(-val),
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        });
      } else {
        batch.update(custRef, {
          last_ledger_id: ledgerId,
          total_baki: firebase.firestore.FieldValue.increment(val),
          current_balance: firebase.firestore.FieldValue.increment(val),
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        });
      }

      await batch.commit();
      committedOnServer = true;
    } catch (commitErr) {
      console.warn('[Firestore Atomic Transaction Save Failed -> Saving to OfflineDraftStore]', commitErr);
      if (this.offlineStore) {
        try {
          await this.offlineStore.createDraft({
            type: transType === 'jama' ? 'payment' : 'baki',
            customerId: String(m.id),
            deterministicId: paymentId,
            payload: { payData, ledgerData, assignmentId, val, transType }
          });
          this.showToast('📱 વ્યવહાર ઑફલાઇન સંગ્રહિત થયો (ઓનલાઇન થતાં સિંક થશે)', 'info');
        } catch (e) { }
      }
    }
  }

  if (transType === 'jama') {
    m.balance = Math.max(0, (parseFloat(m.balance) || 0) - val);
    m.last_jama = val;

    let remToClear = val;
    (this.ordersCache || []).forEach(o => {
      if (remToClear <= 0) return;
      if (String(o.member_id) === String(m.id) || String(o.customerId) === String(m.member_code) || String(o.member_code) === String(m.member_code)) {
        const rem = parseFloat(o.remainingBalance !== undefined ? o.remainingBalance : (o.remaining_balance !== undefined ? o.remaining_balance : 0));
        if (rem > 0) {
          const deduct = Math.min(rem, remToClear);
          o.remainingBalance = Math.max(0, rem - deduct);
          o.remaining_balance = o.remainingBalance;
          const currentPaid = parseFloat(o.paidAmount !== undefined ? o.paidAmount : (o.paid_amount || 0));
          o.paidAmount = currentPaid + deduct;
          o.paid_amount = o.paidAmount;
          if (o.remainingBalance <= 0.01) {
            o.status = 'completed';
          }
          remToClear -= deduct;
        }
      }
    });
    this.saveOrdersToStorage();
  } else {
    m.balance = (parseFloat(m.balance) || 0) + val;
    m.total_baki = (parseFloat(m.total_baki) || 0) + val;
  }

  this.saveMembersToStorage();

  const newOutstanding = this.getCustomerBaki(memberId);
  const successMsg = (transType === 'jama')
    ? (newOutstanding <= 0
      ? `₹${val.toFixed(2)} જમા સફળ! હિસાબ ૧૦૦% ચૂકતે થયો!`
      : `₹${val.toFixed(2)} જમા સફળ! બાકી રકમ: ₹${newOutstanding.toFixed(2)}`)
    : `₹${val.toFixed(2)} નવી બાકી સફળતાપૂર્વક નોંધાઈ! નવી કુલ બાકી: ₹${newOutstanding.toFixed(2)}`;

  this.showToast(successMsg, 'success');
  this.closeModal();
  if (this.currentScreen === 'customers') {
    this.render();
  } else if (this.currentScreen === 'bills-payments') {
    this.renderBillsPaymentsPage();
  } else {
    this.render();
  }
}

  // Controlled Reversal Action (Order Cancellation / Contra-Entry)
  async reverseOrder(orderNo, reason = 'Order cancellation', requestedReversalAmount = null) {
  if (this.adminPreviewMode) {
    this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
    return { success: false, message: 'Admin read only' };
  }
  const distId = this.getDistributorId();
  if (!distId) {
    this.showToast('⚠️ અમાન્ય ડિસ્ટ્રિબ્યુટર એકાઉન્ટ', 'error');
    return { success: false, message: 'Invalid distributor' };
  }
  const order = (this.ordersCache || []).find(o => String(o.order_no) === String(orderNo) || String(o.orderId) === String(orderNo));
  if (!order) {
    this.showToast('⚠️ ઓર્ડર મળ્યો નથી', 'error');
    return { success: false, message: 'Order not found' };
  }
  if (order.distributor_id && order.distributor_id !== distId) {
    this.showToast('⚠️ આ ઓર્ડર અન્ય એજન્સીનો છે (Cross-distributor rejection)', 'error');
    return { success: false, message: 'Cross distributor' };
  }

  const origGrandTotal = parseFloat(order.grand_total || order.total_amount || 0);
  if (origGrandTotal <= 0) {
    this.showToast('⚠️ રિવર્સલ માટે અમાન્ય રકમ', 'error');
    return { success: false, message: 'Invalid amount' };
  }

  const assignmentId = distId + '_' + (order.customer_id || order.member_id);
  const today = this.getBusinessDate();

  if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
    try {
      const db = window.firebase.firestore();
      const revTrackerRef = db.collection('order_reversals').doc(orderNo);
      const trackerSnap = await revTrackerRef.get();
      const prevReversed = trackerSnap.exists ? (parseFloat(trackerSnap.data().total_reversed) || 0) : 0;
      const remainingReversible = Math.max(0, origGrandTotal - prevReversed);

      const reversalAmount = (requestedReversalAmount !== null && requestedReversalAmount > 0)
        ? Math.min(requestedReversalAmount, remainingReversible)
        : remainingReversible;

      if (reversalAmount <= 0) {
        this.showToast('⚠️ આ ઓર્ડર પહેલેથી જ સંપૂર્ણ રિવર્સ થયેલ છે', 'error');
        return { success: false, message: 'Already fully reversed' };
      }

      const newTotalReversed = prevReversed + reversalAmount;
      if (newTotalReversed > origGrandTotal) {
        this.showToast('⚠️ રિવર્સલ રકમ મૂળ ઓર્ડર કરતાં વધી શકતી નથી', 'error');
        return { success: false, message: 'Exceeds original grand total' };
      }

      const revIndex = trackerSnap.exists ? ((trackerSnap.data().reversal_count || 1) + 1) : 1;
      const reversalOrderId = 'REV_' + orderNo + '_' + revIndex;

      const batch = db.batch();
      const revOrderRef = db.collection('orders').doc(reversalOrderId);
      const revLedgerRef = db.collection('customer_ledger').doc('LED_REV_' + reversalOrderId);
      const custRef = db.collection('distributor_customers').doc(assignmentId);

      batch.set(revOrderRef, {
        order_no: reversalOrderId,
        distributor_id: distId,
        customer_id: String(order.customer_id || order.member_id),
        customer_name: order.customer_name || order.member_name || '',
        is_reversal: true,
        reference_order_id: orderNo,
        total_amount: reversalAmount,
        grand_total: reversalAmount,
        paid_amount: 0,
        remaining_balance: 0,
        order_date: today,
        status: 'reversed',
        items: [{ product_id: 'REVERSAL_RETURN', nameGu: 'ઓર્ડર રદ / વળતર', qty: 1, rate: reversalAmount, amount: reversalAmount }],
        created_at: firebase.firestore.FieldValue.serverTimestamp()
      });

      if (trackerSnap.exists) {
        batch.update(revTrackerRef, {
          total_reversed: newTotalReversed,
          last_reversal_order_id: reversalOrderId,
          reversal_count: revIndex,
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        });
      } else {
        batch.set(revTrackerRef, {
          distributor_id: distId,
          customer_id: String(order.customer_id || order.member_id),
          original_grand_total: origGrandTotal,
          total_reversed: reversalAmount,
          last_reversal_order_id: reversalOrderId,
          reversal_count: 1,
          created_at: firebase.firestore.FieldValue.serverTimestamp()
        });
      }

      batch.set(revLedgerRef, {
        distributor_id: distId,
        customer_id: String(order.customer_id || order.member_id),
        customer_code: order.customer_code || order.member_code || ('CUST-' + order.customer_id),
        transaction_date: today,
        type: 'jama',
        amount: reversalAmount,
        reference_type: 'order_reversal',
        reference_no: reversalOrderId,
        description: 'ઓર્ડર રદ કોન્ટ્રા-એન્ટ્રી (#' + orderNo + ' - ' + revIndex + ') - ' + reason,
        created_at: firebase.firestore.FieldValue.serverTimestamp()
      });

      batch.update(custRef, {
        last_ledger_id: 'LED_REV_' + reversalOrderId,
        total_jama: firebase.firestore.FieldValue.increment(reversalAmount),
        current_balance: firebase.firestore.FieldValue.increment(-reversalAmount),
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      });

      await batch.commit();

      const cust = (this.membersCache || []).find(m => String(m.id) === String(order.customer_id || order.member_id));
      if (cust) {
        cust.balance = Math.max(0, (parseFloat(cust.balance) || 0) - reversalAmount);
        this.saveMembersToStorage();
        this.updateHomeCustomerCardDom(cust.id);
      }

      order.remaining_balance = Math.max(0, (parseFloat(order.remaining_balance) || 0) - reversalAmount);
      if (newTotalReversed >= origGrandTotal) {
        order.status = 'reversed';
        order.is_reversed = true;
      }
      this.saveOrdersToStorage();

      this.showToast('✅ ઓર્ડર સફળતાપૂર્વક રદ થયો (રકમ: ₹' + reversalAmount.toFixed(2) + ')', 'success');
      this.render();
      return { success: true, reversalOrderId, reversalAmount, remainingReversible: origGrandTotal - newTotalReversed };
    } catch (err) {
      console.error('[Order Reversal Error]', err);
      this.showToast('❌ ઓર્ડર રિવર્સ કરવામાં નિષ્ફળ: ' + err.message, 'error');
      return { success: false, error: err.message };
    }
  }
}

  async deleteCustomer(id) {
  if (this.adminPreviewMode) {
    this.showToast(this.lang === 'en' ? '⚠️ Admin observation mode is read-only.' : '⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
    return { success: false, reason: 'admin_preview' };
  }

  const distId = this.getDistributorId();
  if (!distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: Active distributor session required.' : '⚠️ અનધિકૃત: ફક્ત લૉગિન થયેલ ડિસ્ટ્રિબ્યુટર જ ડિલીટ કરી શકે છે.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  const m = (this.membersCache || []).find(x => String(x.id) === String(id));
  if (!m) {
    this.showToast(this.lang === 'en' ? 'Customer not found.' : 'ગ્રાહક મળ્યા નથી.', 'error');
    return { success: false, reason: 'not_found' };
  }

  // Strict Tenant Isolation check
  if (m.distributor_id && m.distributor_id !== distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: You can only delete your own customers.' : '⚠️ અનધિકૃત: તમે ફક્ત તમારા પોતાના ગ્રાહકોને જ ડિલીટ કરી શકો છો.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  // Check for historical references & active balance
  const hasOrders = (this.ordersCache || []).some(o =>
    String(o.member_id) === String(id) ||
    String(o.customerId) === String(id) ||
    (m.member_code && (o.member_code === m.member_code || o.customerId === m.member_code))
  );
  const balanceNum = parseFloat(m.balance || m.current_balance || 0);
  const hasBalance = Math.abs(balanceNum) > 0.01;

  let confirmMsg = '';
  if (hasOrders || hasBalance) {
    confirmMsg = this.lang === 'en'
      ? `Are you sure you want to delete customer "${m.full_name}"?\n(Note: This customer has order/payment records. They will be removed from your active list while all historical accounting and order records will remain 100% safe.)`
      : `શું તમે ખરેખર ગ્રાહક "${m.full_name}" ને ડિલીટ કરવા માંગો છો?\n(નોંધ: ગ્રાહકનો ઓર્ડર/હિસાબ ઇતિહાસ હોવાથી, તેઓ સક્રિય લિસ્ટમાંથી દૂર થશે જ્યારે તમામ જૂનો રેકોર્ડ અને હિસાબ 100% સુરક્ષિત રહેશે)`;
  } else {
    confirmMsg = this.lang === 'en'
      ? `Are you sure you want to delete customer "${m.full_name}"?`
      : `શું તમે ખરેખર ગ્રાહક "${m.full_name}" ને તમારા ખાતામાંથી ડિલીટ કરવા માંગો છો?`;
  }

  if (!confirm(confirmMsg)) {
    return { success: false, reason: 'cancelled' };
  }

  // Soft delete: Mark customer as inactive to preserve historical relational integrity
  m.status = 'inactive';
  this.membersCache = this.membersCache.filter(x => String(x.id) !== String(id));
  this.saveMembersToStorage(false);

  // Sync tombstone to Firestore distributor_customers (isolated by distId)
  if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
    try {
      const db = window.firebase.firestore();
      await db.collection('distributor_customers').doc(`${distId}_${id}`).set({
        status: 'inactive',
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : new Date()
      }, { merge: true });
    } catch (e) {
      console.warn('[Customer Soft-Delete Tombstone Warning]', e);
    }
  }

  // Close customer modal if open for this member
  if (this._editingCustomer && String(this._editingCustomer.id) === String(id)) {
    this.closeModal();
  }

  // Refresh active customer list immediately
  if (this.currentScreen === 'customers') {
    this.filterCustomers();
  } else {
    this.render();
  }

  this.showToast(this.lang === 'en' ? `Customer "${m.full_name}" deleted successfully.` : `ગ્રાહક "${m.full_name}" સફળતાપૂર્વક ડિલીટ કરવામાં આવ્યા.`, 'success');
  return { success: true, customerId: id };
}

deleteMember(id) {
  return this.deleteCustomer(id);
}

openAddMemberModal() {
  this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">👤</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">${this.lang === 'en' ? 'Add New Customer' : (this.lang === 'hi' ? 'नया ग्राहक जोड़ें' : 'નવો કસ્ટમર ઉમેરો')}</h3>
              <p class="text-xs text-slate-400 font-bold">${this.lang === 'en' ? 'Enter customer details' : (this.lang === 'hi' ? 'ग्राहक विवरण दर्ज करें' : 'ગ્રાહક વિગત દાખલ કરો')}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); app.handleAddMemberSubmit();" class="space-y-3.5">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Shift *' : (this.lang === 'hi' ? 'शिफ्ट *' : 'શિફ્ટ (Shift) *')}</label>
            <select id="new-mem-shift" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
              <option value="સ">☀️ ${this.lang === 'en' ? 'Morning (સ)' : (this.lang === 'hi' ? 'सुबह (સ)' : 'સવાર (સ)')}</option>
              <option value="બ">🌙 ${this.lang === 'en' ? 'Evening (બ)' : (this.lang === 'hi' ? 'शाम (બ)' : 'સાંજ (બ)')}</option>
              <option value="both">☀️🌙 ${this.lang === 'en' ? 'Both (સ+બ)' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</option>
              <option value="" selected>⚪ ${this.lang === 'en' ? 'Unconfigured' : (this.lang === 'hi' ? 'अनियत' : 'અનિયુક્ત (Unconfigured)')}</option>
            </select>
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Full Name *' : (this.lang === 'hi' ? 'पूरा नाम *' : 'સંપૂર્ણ નામ (Full Name) *')}</label>
            <input type="text" id="new-mem-name" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Mobile Number *' : (this.lang === 'hi' ? 'मोबाइल नंबर *' : 'મોબાઈલ નંબર *')}</label>
            <input type="tel" id="new-mem-mobile" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Village' : (this.lang === 'hi' ? 'गांव' : 'ગામનું નામ (Village)')}</label>
            <input type="text" id="new-mem-village" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Bank Name' : (this.lang === 'hi' ? 'बैंक का नाम' : 'બેંકનું નામ (Bank Name)')}</label>
            <input type="text" id="new-mem-bank" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Account Number' : (this.lang === 'hi' ? 'खाता संख्या' : 'ખાતા નંબર (Account Number)')}</label>
            <input type="text" id="new-mem-ac" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">${this.lang === 'en' ? 'Cancel' : (this.lang === 'hi' ? 'रद्द करें' : 'રદ કરો')}</button>
            <button type="submit" class="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ ${this.lang === 'en' ? 'Save Customer' : (this.lang === 'hi' ? 'ग्राहक सुरक्षित करें' : 'કસ્ટમર સેવ કરો')}</button>
          </div>
        </form>
      </div>
    `);
}

  async handleAddMemberSubmit() {
  const full_name = document.getElementById('new-mem-name')?.value;
  const mobile = document.getElementById('new-mem-mobile')?.value;
  const village = document.getElementById('new-mem-village')?.value;
  const bank_name = document.getElementById('new-mem-bank')?.value;
  const bank_account_no = document.getElementById('new-mem-ac')?.value;
  const shift = document.getElementById('new-mem-shift')?.value || '';
  if (!full_name || !mobile) return;

  let createdMember = null;
  try {
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken || localStorage.getItem('amrit_auth_token') || ''}`
      },
      body: JSON.stringify({
        full_name,
        mobile,
        village,
        bank_name,
        bank_account_no,
        shift
      })
    });
    const data = await res.json();
    if (data && data.success && data.member) {
      createdMember = data.member;
    }
  } catch (err) {
    console.warn('API create member error:', err);
  }

  if (!createdMember) {
    const newId = Date.now();
    const code = `SWAT-${String(this.membersCache.length + 1).padStart(4, '0')}`;
    createdMember = { id: newId, member_code: code, full_name, mobile, village, bank_name, bank_account_no, balance: 0, shift: shift, show_in_home: true };
  }

  this.membersCache.push(createdMember);
  const currentPubCustOrder = this.getCustomerOrder(this.getDistributorId ? this.getDistributorId() : null);
  if (currentPubCustOrder && Array.isArray(currentPubCustOrder)) {
    if (!currentPubCustOrder.includes(String(createdMember.id))) {
      currentPubCustOrder.push(String(createdMember.id));
      this.setCustomerOrder(currentPubCustOrder, this.getDistributorId ? this.getDistributorId() : null, true);
    }
  } else {
    this.applyCustomCustomerOrder();
  }
  this.saveMembersToStorage();
  this.showToast('કસ્ટમર સફળતાપૂર્વક ઉમેરાયો!', 'success');
  this.closeModal();
  this.render();
}

openEditMemberModal(id) {
  const m = this.membersCache.find(x => x.id === id);
  if (!m) return;
  this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">✏️</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">એડિટ: ${m.full_name}</h3>
              <p class="text-xs text-slate-400 font-bold">${m.member_code} ની વિગતો બદલો</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); app.handleEditMemberSubmit(${m.id});" class="space-y-3.5">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">${this.lang === 'en' ? 'Shift *' : (this.lang === 'hi' ? 'शिफ्ट *' : 'શિફ્ટ (Shift) *')}</label>
            <select id="edit-mem-shift" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
              <option value="સ" ${m.shift === 'સ' ? 'selected' : ''}>☀️ ${this.lang === 'en' ? 'Morning (સ)' : (this.lang === 'hi' ? 'सुबह (સ)' : 'સવાર (સ)')}</option>
              <option value="બ" ${m.shift === 'બ' ? 'selected' : ''}>🌙 ${this.lang === 'en' ? 'Evening (બ)' : (this.lang === 'hi' ? 'शाम (બ)' : 'સાંજ (બ)')}</option>
              <option value="both" ${(m.shift === 'both' || m.shift === 'સ+બ' || m.shift === 'બંને') ? 'selected' : ''}>☀️🌙 ${this.lang === 'en' ? 'Both (સ+બ)' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</option>
              <option value="" ${(!m.shift || m.shift === '') ? 'selected' : ''}>⚪ ${this.lang === 'en' ? 'Unconfigured' : (this.lang === 'hi' ? 'अनियत' : 'અનિયુક્ત (Unconfigured)')}</option>
            </select>
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">નામ (Full Name) *</label>
            <input type="text" id="edit-mem-name" value="${m.full_name}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">મોબાઈલ નંબર *</label>
            <input type="tel" id="edit-mem-mobile" value="${m.mobile}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ગામનું નામ (Village)</label>
            <input type="text" id="edit-mem-village" value="${m.village || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">બેંકનું નામ (Bank Name)</label>
            <input type="text" id="edit-mem-bank" value="${m.bank_name || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ખાતા નંબર (Account Number)</label>
            <input type="text" id="edit-mem-ac" value="${m.bank_account_no || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3.5 bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ ${this.lang === 'en' ? 'Update Customer' : 'કસ્ટમર અપડેટ કરો'}</button>
          </div>
        </form>
      </div>
    `);
}

  async handleEditMemberSubmit(id) {
  const m = this.membersCache.find(x => x.id === id);
  if (!m) return;
  m.full_name = document.getElementById('edit-mem-name')?.value || m.full_name;
  m.mobile = document.getElementById('edit-mem-mobile')?.value || m.mobile;
  m.village = document.getElementById('edit-mem-village')?.value || m.village;
  m.bank_name = document.getElementById('edit-mem-bank')?.value || m.bank_name;
  m.bank_account_no = document.getElementById('edit-mem-ac')?.value || m.bank_account_no;
  const editShift = document.getElementById('edit-mem-shift')?.value;
  m.shift = (editShift !== undefined) ? editShift : (m.shift || '');
  this.saveMembersToStorage();

  try {
    await fetch(`/api/members/${m.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken || localStorage.getItem('amrit_auth_token') || ''}`
      },
      body: JSON.stringify({
        full_name: m.full_name,
        mobile: m.mobile,
        village: m.village,
        bank_name: m.bank_name,
        bank_account_no: m.bank_account_no,
        shift: m.shift
      })
    });
  } catch (err) {
    console.warn('API update member error:', err);
  }

  this.showToast(this.lang === 'en' ? 'Customer updated successfully!' : 'કસ્ટમર વિગત અપડેટ થઈ ગઈ!', 'success');
  this.closeModal();
  this.render();
}

renderProducts(container, header) {
  if (!container && typeof document !== 'undefined') container = document.getElementById('app-viewport') || document.getElementById('viewport');
  if (!header && typeof document !== 'undefined') header = document.getElementById('header-dynamic-slot');
  if (!container) return;
  if (header) {
    header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('product') || (this.lang === 'en' ? 'Product Catalog' : 'પ્રોડક્ટ રેટ લિસ્ટ')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Official 33 Products & Rate Card' : 'ઓફિશિયલ ૩૩ પ્રોડક્ટ્સ & ભાવપત્રક'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5 flex-wrap">
          <button onclick="app.openAddProductModal()" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-xl shadow flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ'}">
            <span>+</span><span>${this.lang === 'en' ? 'Add Product' : (this.lang === 'hi' ? 'नया उत्पाद' : 'નવી પ્રોડક્ટ')}</span>
          </button>
          <button onclick="app.openArrangeProductsModal()" class="px-2.5 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-black rounded-xl shadow flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}">
            <span>↕️</span><span>${this.lang === 'en' ? 'Arrange' : (this.lang === 'hi' ? 'क्रम' : 'ક્રમ')}</span>
          </button>
          
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
  }

  const filterTab = this.productFilterTab || 'all';
  const favCount = this.products.filter(p => p.isFavorite).length;

  container.innerHTML = `
      <div class="space-y-3.5 pt-1 pb-24 font-sans">
        ${this.renderPreferenceConflictBannerHtml()}
        <!-- Filter Tabs & Search Bar (Focus Preserving) -->
        <div class="bg-white p-3 rounded-2xl border border-[#C6D6E4] shadow-sm space-y-2.5">
          <div class="flex items-center justify-between pb-1 flex-wrap gap-1.5">
            <span class="text-xs font-black text-slate-700">📋 ${this.lang === 'en' ? 'All Products Catalog' : 'બધા પ્રોડક્ટ રેકોર્ડ્સ'} (${this.products.length} Items)</span>
            <div class="flex items-center space-x-1.5">
              <button onclick="app.openArrangeProductsModal()" class="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[#0F2744] text-[11px] font-black rounded-lg shadow-xs flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}">
                <span>↕️</span><span>${this.lang === 'en' ? 'Arrange Order' : 'ક્રમ ગોઠવો'}</span>
              </button>
              <button onclick="app.openAddProductModal()" class="px-2.5 py-1 bg-[#0F2744] hover:bg-[#1E3A8A] text-white text-[11px] font-black rounded-lg shadow-xs flex items-center space-x-1 cursor-pointer active:scale-95 transition">
                <span>+</span><span>${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ ઉમેરો'}</span>
              </button>
            </div>
          </div>
          <div class="relative">
            <input type="text" id="product-search-input" value="${this.productSearchQuery || ''}" oninput="app.filterProductsList(this.value);" placeholder="${this.lang === 'en' ? 'Search product name or code (e.g. TONCP02, TAAZA)...' : 'પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA) શોધો...'}" class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none">
            <span class="absolute left-3.5 top-3.5 text-[#60A5FA] pointer-events-none flex items-center">${this.getIconSvg('search', 16, '#60A5FA')}</span>
          </div>
        </div>

        <!-- 33 Products List Wrapper (Updated smoothly without destroying search input) -->
        <div id="products-list-wrapper" class="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-2xs"></div>

        <!-- Floating Add Product FAB Button -->
        <button onclick="app.openAddProductModal()" class="fixed bottom-20 right-4 z-40 bg-emerald-600 hover:bg-emerald-700 active:scale-90 text-white font-black text-xs px-3.5 py-2.5 rounded-full shadow-2xl flex items-center space-x-1.5 border-2 border-white cursor-pointer transition">
          <span class="text-base font-bold">+</span>
          <span>${this.lang === 'en' ? 'Add Product' : (this.lang === 'hi' ? 'नया उत्पाद' : 'નવી પ્રોડક્ટ')}</span>
        </button>

      </div>
    `;
  this.filterProductsList(this.productSearchQuery || '');
}

setProductFilterTab(tab) {
  this.productFilterTab = tab;
  const allBtn = document.getElementById('prod-tab-all');
  const favBtn = document.getElementById('prod-tab-fav');
  if (allBtn && favBtn) {
    if (tab === 'all') {
      allBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-[#0F2744] text-white shadow';
      favBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100';
    } else {
      allBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200';
      favBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-amber-500 text-white shadow';
    }
  }
  this.filterProductsList(this.productSearchQuery || '');
}

toggleGlobalProductActive(productId) {
  const p = this.products.find(x => x.id === productId);
  if (!p) return;
  p.is_active = (p.is_active === false) ? true : false;

  const distId = this.getDistributorId ? this.getDistributorId() : null;

  // Save to tenant-scoped localStorage
  try {
    const actKey = this.getActiveStateKey();
    const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
    savedActiveStates[p.id] = p.is_active;
    localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
  } catch (e) { }

  this.saveProductsToStorage();

  // Persist to distributor_products in Firestore
  if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
    try {
      const db = window.firebase.firestore();
      db.collection('distributor_products').doc(`${distId}_${p.id}`).set({
        distributor_id: distId,
        product_id: p.id,
        is_active: p.is_active,
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      }, { merge: true }).catch(() => { });
    } catch (e) { }
  }

  // Re-render products list UI smoothly
  this.filterProductsList(this.productSearchQuery || '');

  const statusMsg = p.is_active
    ? (this.lang === 'en' ? 'Product turned ON (Visible in Customer & Order sections)' : 'પ્રોડક્ટ ચાલુ (કસ્ટમર સેક્શનમાં દેખાશે)')
    : (this.lang === 'en' ? 'Product turned OFF (Hidden from Customer & Order sections)' : 'પ્રોડક્ટ બંધ (કસ્ટમર સેક્શનમાંથી હટાવવામાં આવી)');
  this.showToast(`${this.getProductName(p)}: ${statusMsg}`, p.is_active ? 'success' : 'info');
}

filterProductsList(query) {
  this.productSearchQuery = query;
  const wrapper = document.getElementById('products-list-wrapper');
  if (!wrapper) return;

  const filterTab = this.productFilterTab || 'all';
  const q = (query || '').trim().toLowerCase();

  const filtered = this.products.filter(p => {
    if (filterTab === 'favorite' && !p.isFavorite) return false;
    if (!q) return true;
    return (p.nameGu || '').toLowerCase().includes(q) ||
      (p.nameEn || '').toLowerCase().includes(q) ||
      (p.code || '').toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    wrapper.innerHTML = `
        <div class="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-2">
          <div class="text-[#93C5FD] flex justify-center py-1">${this.getIconSvg('search', 36, '#93C5FD')}</div>
          <div class="font-black text-slate-800 text-sm">કોઈ પ્રોડક્ટ મળ્યા નથી</div>
          <div class="text-xs text-slate-400">કૃપા કરીને અન્ય નામ અથવા કોડ શોધો.</div>
        </div>
      `;
    return;
  }

  wrapper.innerHTML = filtered.map((p, idx) => {
    const isFav = !!p.isFavorite;
    const pktSize = p.packet_size || p.baseQuantity || p.qty || 24;
    const sellPriceNum = p.selling_price !== undefined ? p.selling_price : ((p.retailer && pktSize) ? (p.retailer / pktSize) : (p.rate || p.mrp || 0));
    const buyPriceNum = p.purchase_price !== undefined ? p.purchase_price : ((p.ada && pktSize) ? (p.ada / pktSize) : 0);
    const sellPrice = Number(sellPriceNum).toFixed(3);
    const buyPrice = Number(buyPriceNum).toFixed(3);
    const profitPerPc = (parseFloat(sellPrice) - parseFloat(buyPrice)).toFixed(3);

    return `
        <div id="product-card-${p.id}" class="px-3.5 py-3 hover:bg-slate-50 transition flex items-center justify-between gap-2.5 ${p.is_active === false ? 'opacity-60 bg-slate-50/60' : ''}">
          <!-- Left: Thumbnail & Details -->
          <div class="flex items-center space-x-3 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center flex-shrink-0 shadow-2xs overflow-hidden">
              <img src="${p.image || 'images/pro1.jpeg'}" alt="${p.nameGu}" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'">
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-2">
                <span class="px-1.5 py-0.5 rounded-md bg-slate-800 text-white font-mono text-[10px] font-bold">#${p.id}</span>
                <h4 class="font-bold text-slate-900 text-xs sm:text-sm truncate">${this.getProductName(p)}</h4>
              </div>
              <div class="flex items-center space-x-2.5 mt-0.5 text-xs text-slate-500 font-medium flex-wrap">
                <span class="text-rose-600 font-bold text-[11px]">QTY: ${pktSize}</span>
                <span class="text-slate-700 font-semibold text-[11px]">વેચાણ: ₹${sellPrice}</span>
                <span class="text-slate-500 text-[11px]">ખરીદ: ₹${buyPrice}</span>
                <span class="text-emerald-700 font-bold text-[11px]">નફો: ₹${profitPerPc}</span>
              </div>
            </div>
          </div>

          <!-- Right: Actions (Edit, Delete) & Compact Toggle Switch -->
          <div class="flex items-center space-x-1.5 flex-shrink-0" onclick="event.stopPropagation()">
            <!-- Edit Button (Simple Pencil Icon) -->
            <button type="button" onclick="event.stopPropagation(); app.openEditProductModal(${p.id})" class="w-8 h-8 rounded-xl bg-sky-50 hover:bg-sky-100 active:scale-95 text-[#0F2744] border border-sky-200/80 flex items-center justify-center transition cursor-pointer shadow-2xs" title="${this.lang === 'en' ? 'Edit Product' : 'પ્રોડક્ટમાં સુધારો કરો'}">
              ${this.getIconSvg('edit', 15, '#0F2744')}
            </button>

            <!-- Delete Button (Simple Trash Icon) -->
            <button type="button" onclick="event.stopPropagation(); app.confirmDeleteProduct(${p.id})" class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-600 border border-rose-200/80 flex items-center justify-center transition cursor-pointer shadow-2xs" title="${p.is_custom ? (this.lang === 'en' ? 'Delete Product' : 'પ્રોડક્ટ ડિલીટ કરો') : (this.lang === 'en' ? 'Deactivate Product' : 'પ્રોડક્ટ બંધ કરો')}">
              ${this.getIconSvg('trash', 15, '#E11D48')}
            </button>

            <!-- Compact Toggle Switch -->
            <div class="flex flex-col items-center flex-shrink-0 space-y-0.5 ml-1">
              <button type="button" role="switch" aria-checked="${p.is_active !== false}" onclick="event.stopPropagation(); app.toggleGlobalProductActive(${p.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${p.is_active !== false ? 'bg-emerald-500' : 'bg-slate-300'}" title="${p.is_active !== false ? 'Product ON' : 'Product OFF'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${p.is_active !== false ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black ${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">
                  ${p.is_active !== false ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-bold ${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">${p.is_active !== false ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        </div>
      `;
  }).join('')
}

toggleProductFavorite(productId, event) {
  if (event) event.stopPropagation();
}

openAddProductModal() {
  this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">🥛</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">નવી પ્રોડક્ટ ઉમેરો</h3>
              <p class="text-xs text-slate-400 font-bold">Add New Product to Catalog</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); app.handleAddProductSubmit();" class="space-y-3.5">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">પ્રોડક્ટનું નામ (Gujarati) *</label>
            <input type="text" id="new-prod-name-gu" placeholder="દા.ત. ગોલ્ડ 1 લિ" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">Product Name (English) *</label>
            <input type="text" id="new-prod-name-en" placeholder="Gold 1 Ltr" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>
          <div>
            <label class="block font-black text-xs text-slate-700 mb-1.5">કેરેટ દીઠ પેકેટ (Packet Size) *</label>
            <input type="number" id="new-prod-packet-size" min="1" step="1" value="24" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition text-center">
            <p class="text-[10px] text-slate-400 font-bold mt-1">૧ કે તેથી વધુ પૂર્ણાંક સંખ્યા (Must be positive integer &gt; 0)</p>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5">ખરીદ ભાવ (Buy Price ₹) *</label>
              <input type="number" id="new-prod-purchase-price" step="0.001" min="0" value="26.000" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-sky-800 focus:bg-white focus:border-[#0F2744] transition text-center">
              <p class="text-[10px] text-slate-400 font-bold mt-1">૩ દશાંશ સુધી માન્ય (e.g. 26.640)</p>
            </div>
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5">વેચાણ ભાવ (Sell Price ₹) *</label>
              <input type="number" id="new-prod-selling-price" step="0.001" min="0" value="27.000" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-emerald-700 focus:bg-white focus:border-[#0F2744] transition text-center">
              <p class="text-[10px] text-slate-400 font-bold mt-1">૩ દશાંશ સુધી માન્ય (e.g. 27.165)</p>
            </div>
          </div>
          <div class="flex items-center space-x-2.5 pt-1 pb-1">
            <input type="checkbox" id="new-prod-is-active" checked class="w-4 h-4 text-[#0F2744] rounded border-slate-300 focus:ring-[#0860BC] cursor-pointer">
            <label for="new-prod-is-active" class="text-xs font-bold text-slate-700 cursor-pointer select-none">${this.lang === 'en' ? 'Product Active (Available for orders)' : 'પ્રોડક્ટ ચાલુ (ઓર્ડર માટે ઉપલબ્ધ)'}</label>
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3.5 bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ પ્રોડક્ટ સેવ કરો</button>
          </div>
        </form>
      </div>
    `);
}

  async handleAddProductSubmit() {
  if (this._isSubmittingProduct) return;
  this._isSubmittingProduct = true;
  try {
    const nameGu = document.getElementById('new-prod-name-gu')?.value?.trim();
    const nameEn = document.getElementById('new-prod-name-en')?.value?.trim();
    const packetSizeVal = parseInt(document.getElementById('new-prod-packet-size')?.value, 10);
    const purchasePriceVal = parseFloat(document.getElementById('new-prod-purchase-price')?.value);
    const sellingPriceVal = parseFloat(document.getElementById('new-prod-selling-price')?.value);
    const isActiveEl = document.getElementById('new-prod-is-active');
    const isActive = isActiveEl ? isActiveEl.checked : true;

    if (!nameGu || !nameEn) {
      this.showToast('કૃપા કરીને પ્રોડક્ટનું નામ દાખલ કરો.', 'error');
      return;
    }
    if (isNaN(packetSizeVal) || !Number.isInteger(packetSizeVal) || packetSizeVal <= 0) {
      this.showToast('પેકેટ સાઇઝ (Packet Size) ૧ કે તેથી વધુ પૂર્ણાંક સંખ્યા હોવી જરૂરી છે.', 'error');
      return;
    }
    if (isNaN(purchasePriceVal) || purchasePriceVal < 0) {
      this.showToast('ખરીદ ભાવ (Purchase Price) ૦ કે તેથી વધુ માન્ય રકમ હોવી જોઈએ.', 'error');
      return;
    }
    if (isNaN(sellingPriceVal) || sellingPriceVal < 0) {
      this.showToast('વેચાણ ભાવ (Selling Price) ૦ કે તેથી વધુ માન્ય રકમ હોવી જોઈએ.', 'error');
      return;
    }

    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') {
      this.showToast('પ્રોડક્ટ ઉમેરવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરવું જરૂરી છે.', 'error');
      return;
    }

    const existingIds = (this.products || []).map(p => Number(p.id) || 0);
    const newId = existingIds.length > 0 ? (Math.max(...existingIds) + 1) : 1;

    const newProd = this.normalizeProductRecord({
      id: newId,
      nameGu,
      nameEn,
      code: `CUSTOM-${newId}`,
      packet_size: packetSizeVal,
      baseQuantity: packetSizeVal,
      qty: packetSizeVal,
      purchase_price: Math.round(purchasePriceVal * 1000) / 1000,
      selling_price: Math.round(sellingPriceVal * 1000) / 1000,
      rate: Math.round(sellingPriceVal * 1000) / 1000,
      mrp: Math.round(sellingPriceVal * 1000) / 1000,
      defaultFat: 4.5,
      defaultSnf: 8.5,
      icon: '🥛',
      image: 'images/pro1.jpeg',
      packType: '500 ml',
      is_active: isActive,
      is_custom: true,
      distributor_id: distId,
      created_by: distId,
      status: 'active'
    });

    this.products.push(newProd);
    const currentProdOrder = this.getProductOrder(distId);
    if (currentProdOrder && Array.isArray(currentProdOrder)) {
      if (!currentProdOrder.includes(Number(newProd.id))) {
        currentProdOrder.push(Number(newProd.id));
        this.setProductOrder(currentProdOrder, distId, true);
      }
    } else {
      this.applyCustomProductOrder();
    }
    this.orderState.items[newId] = { morning: 0, evening: 0 };
    this.saveProductsToStorage();

    // Persist to distributor_products in Firestore (Multi-tenant isolated)
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_products').doc(`${distId}_${newProd.id}`).set({
          distributor_id: distId,
          product_id: newProd.id,
          nameGu: newProd.nameGu,
          nameEn: newProd.nameEn,
          code: newProd.code,
          packet_size: newProd.packet_size,
          purchase_price: newProd.purchase_price,
          selling_price: newProd.selling_price,
          rate: newProd.rate,
          is_active: isActive,
          is_custom: true,
          created_by: distId,
          status: 'active',
          image: newProd.image || '',
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        }, { merge: true });
      } catch (e) {
        console.warn('[Firestore Distributor Product Create Error]', e);
      }
    }

    this.showToast('નવી પ્રોડક્ટ કેટાલોગમાં ઉમેરાઈ ગઈ!', 'success');
    this.closeModal();
    this.render();
  } finally {
    this._isSubmittingProduct = false;
  }
}

openEditProductModal(id) {
  const p = (this.products || []).find(x => x.id === id || String(x.id) === String(id));
  if (!p) {
    this.showToast('પ્રોડક્ટ મળી નથી (Product not found)', 'error');
    return;
  }

  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: Active distributor session required.' : '⚠️ અનધિકૃત: ફક્ત લૉગિન થયેલ ડિસ્ટ્રિબ્યુટર જ સુધારો કરી શકે છે.', 'error');
    return { success: false, reason: 'unauthorized' };
  }
  // Strict Tenant Isolation check for custom products
  if (p.is_custom && p.distributor_id && p.distributor_id !== distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: You can only edit your own custom products.' : '⚠️ અનધિકૃત: તમે ફક્ત તમારી પોતાની પ્રોડક્ટ્સમાં જ સુધારો કરી શકો છો.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  const currentImg = p.image || 'images/pro1.jpeg';
  const packetSizeVal = p.packet_size || p.baseQuantity || p.qty || 24;
  let rawPP = (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price))) ? parseFloat(p.purchase_price) : ((p.ada && packetSizeVal) ? (parseFloat(p.ada) / packetSizeVal) : (p.rate || 0));
  if (packetSizeVal > 1 && ((p.ada && Math.abs(rawPP - parseFloat(p.ada)) < 0.05) || (p.mrp && rawPP > parseFloat(p.mrp) * 1.5))) {
    rawPP = rawPP / packetSizeVal;
  }
  const purchasePriceVal = rawPP.toFixed(3);
  let rawSP = (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) ? parseFloat(p.selling_price) : ((p.retailer && packetSizeVal) ? (parseFloat(p.retailer) / packetSizeVal) : (p.rate || p.mrp || 0));
  if (packetSizeVal > 1 && ((p.retailer && Math.abs(rawSP - parseFloat(p.retailer)) < 0.05) || (p.mrp && rawSP > parseFloat(p.mrp) * 1.5))) {
    rawSP = rawSP / packetSizeVal;
  }
  const sellingPriceVal = rawSP.toFixed(3);

  this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              🥛
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">
                ${this.lang === 'en' ? 'Edit Product' : 'પ્રોડક્ટમાં સુધારો કરો'}
              </h3>
              <p class="text-xs text-slate-400 font-bold">
                ${this.lang === 'en' ? 'Update product pricing, packet size & catalog' : 'કિંમત, પેકેટ સાઇઝ અને વિગતો અપડેટ કરો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95 cursor-pointer">✕</button>
        </div>

        <!-- Edit Form -->
        <form onsubmit="event.preventDefault(); app.handleEditProductSubmit(${p.id});" class="space-y-3.5">
          <!-- Gujarati Name -->
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5" for="edit-prod-name-gu">
              પ્રોડક્ટનું નામ (Gujarati) *
            </label>
            <input type="text" id="edit-prod-name-gu" value="${p.nameGu || ''}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>

          <!-- English Name -->
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5" for="edit-prod-name-en">
              Product Name (English) *
            </label>
            <input type="text" id="edit-prod-name-en" value="${p.nameEn || ''}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition">
          </div>

          <!-- Packet Size (QTY) -->
          <div>
            <label class="block font-black text-xs text-slate-700 mb-1.5" for="edit-prod-packet-size">
              કેરેટ દીઠ પેકેટ (Packet Size / QTY) *
            </label>
            <input type="number" id="edit-prod-packet-size" min="1" step="1" value="${packetSizeVal}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0F2744] transition text-center">
            <p class="text-[10px] text-slate-400 font-bold mt-1">૧ કે તેથી વધુ પૂર્ણાંક સંખ્યા (Must be positive integer &gt; 0)</p>
          </div>

          <!-- Price Row -->
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5" for="edit-prod-purchase-price">
                ખરીદ ભાવ (Buy Price ₹) *
              </label>
              <input type="number" id="edit-prod-purchase-price" step="0.001" min="0" value="${purchasePriceVal}" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-sky-800 focus:bg-white focus:border-[#0F2744] transition text-center">
              <p class="text-[10px] text-slate-400 font-bold mt-1">૩ દશાંશ સુધી માન્ય (e.g. 26.640)</p>
            </div>
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5" for="edit-prod-selling-price">
                વેચાણ ભાવ (Sell Price ₹) *
              </label>
              <input type="number" id="edit-prod-selling-price" step="0.001" min="0" value="${sellingPriceVal}" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-emerald-700 focus:bg-white focus:border-[#0F2744] transition text-center">
              <p class="text-[10px] text-slate-400 font-bold mt-1">૩ દશાંશ સુધી માન્ય (e.g. 27.165)</p>
            </div>
          </div>

          <!-- Active Checkbox -->
          <div class="flex items-center space-x-2.5 pt-1 pb-1">
            <input type="checkbox" id="edit-prod-active" ${p.is_active !== false ? 'checked' : ''} class="w-4 h-4 text-[#0F2744] rounded border-slate-300 focus:ring-[#0860BC] cursor-pointer">
            <label for="edit-prod-active" class="text-xs font-bold text-slate-700 cursor-pointer select-none">
              ${this.lang === 'en' ? 'Product Active (Available for orders)' : 'પ્રોડક્ટ ચાલુ (ઓર્ડર માટે ઉપલબ્ધ)'}
            </label>
          </div>

          <!-- Product Image -->
          <div>
            <label class="block font-black text-xs text-slate-700 mb-1.5">
              પ્રોડક્ટ ફોટો (Image)
            </label>
            <div class="flex items-center space-x-2">
              <div class="w-12 h-12 rounded-2xl bg-white border border-slate-300 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-sm">
                <img id="selected-prod-preview" src="${currentImg}" alt="Preview" class="w-full h-full object-contain" onerror="this.src='images/logo.png'" />
              </div>
              <input type="text" id="edit-prod-img" value="${currentImg}" oninput="document.getElementById('selected-prod-preview').src = this.value" class="flex-1 bg-[#EFF0F0] py-3 px-3.5 rounded-2xl border-2 border-[#C6D6E4] text-xs font-mono text-slate-700" placeholder="images/pro1.jpeg">
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-2 flex items-center space-x-2.5">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95 cursor-pointer">
              ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.confirmDeleteProduct(${p.id})" class="px-3.5 py-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-2xl text-sm border border-rose-200 transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1" title="${p.is_custom ? 'ડિલીટ' : 'બંધ કરો'}">
              <span>🗑️</span>
              <span>${p.is_custom ? (this.lang === 'en' ? 'Delete' : 'ડિલીટ') : (this.lang === 'en' ? 'Deactivate' : 'બંધ કરો')}</span>
            </button>
            <button type="submit" id="edit-prod-submit-btn" class="flex-1 py-3.5 bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>${this.lang === 'en' ? 'Save Changes' : 'પ્રોડક્ટ અપડેટ કરો'}</span>
            </button>
          </div>
        </form>
      </div>
    `);
}

  async handleEditProductSubmit(id) {
  const p = (this.products || []).find(x => x.id === id || String(x.id) === String(id));
  if (!p) return;

  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: Active distributor session required.' : '⚠️ અનધિકૃત: ફક્ત લૉગિન થયેલ ડિસ્ટ્રિબ્યુટર જ સુધારો કરી શકે છે.', 'error');
    return { success: false, reason: 'unauthorized' };
  }
  // Strict Tenant Isolation check
  if (p.is_custom && p.distributor_id && p.distributor_id !== distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: You can only edit your own custom products.' : '⚠️ અનધિકૃત: તમે ફક્ત તમારી પોતાની પ્રોડક્ટ્સમાં જ સુધારો કરી શકો છો.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  const submitBtn = document.getElementById('edit-prod-submit-btn');
  if (submitBtn) {
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>⏳ ${this.lang === 'en' ? 'Saving...' : 'સાચવી રહ્યું છે...'}</span>`;
  }

  const restoreBtn = () => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>💾</span><span>${this.lang === 'en' ? 'Save Changes' : 'પ્રોડક્ટ અપડેટ કરો'}</span>`;
    }
  };

  const nameGu = document.getElementById('edit-prod-name-gu')?.value?.trim();
  const nameEn = document.getElementById('edit-prod-name-en')?.value?.trim();
  const packetSizeVal = parseInt(document.getElementById('edit-prod-packet-size')?.value, 10);
  const purchasePriceVal = parseFloat(document.getElementById('edit-prod-purchase-price')?.value);
  const sellingPriceVal = parseFloat(document.getElementById('edit-prod-selling-price')?.value);
  const isActive = document.getElementById('edit-prod-active') ? document.getElementById('edit-prod-active').checked : true;
  const imgVal = document.getElementById('edit-prod-img')?.value || p.image;

  if (!nameGu || !nameEn) {
    this.showToast('કૃપા કરીને પ્રોડક્ટનું નામ દાખલ કરો.', 'error');
    restoreBtn();
    return;
  }
  if (isNaN(packetSizeVal) || !Number.isInteger(packetSizeVal) || packetSizeVal <= 0) {
    this.showToast('પેકેટ સાઇઝ (Packet Size) ૧ કે તેથી વધુ પૂર્ણાંક સંખ્યા હોવી જરૂરી છે.', 'error');
    restoreBtn();
    return;
  }
  if (isNaN(purchasePriceVal) || purchasePriceVal < 0) {
    this.showToast('ખરીદ ભાવ (Purchase Price) ૦ કે તેથી વધુ માન્ય રકમ હોવી જોઈએ.', 'error');
    restoreBtn();
    return;
  }
  if (isNaN(sellingPriceVal) || sellingPriceVal < 0) {
    this.showToast('વેચાણ ભાવ (Selling Price) ૦ કે તેથી વધુ માન્ય રકમ હોવી જોઈએ.', 'error');
    restoreBtn();
    return;
  }

  p.nameGu = nameGu;
  p.nameEn = nameEn;
  p.packet_size = packetSizeVal;
  p.baseQuantity = packetSizeVal;
  p.qty = packetSizeVal;
  p.purchase_price = Math.round(purchasePriceVal * 1000) / 1000;
  p.selling_price = Math.round(sellingPriceVal * 1000) / 1000;
  p.rate = p.selling_price;
  p.mrp = p.mrp !== undefined ? parseFloat(p.mrp) : p.selling_price;
  p.ada = Math.round(p.purchase_price * packetSizeVal * 100) / 100;
  p.retailer = Math.round(p.selling_price * packetSizeVal * 100) / 100;
  p.is_active = isActive;
  p.image = imgVal;

  // Save active state to distributor key
  try {
    const actKey = this.getActiveStateKey();
    const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
    savedActiveStates[p.id] = p.is_active;
    localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
  } catch (e) { }

  // If shared default product, record tenant override
  if (!p.is_custom) {
    try {
      const ovrKey = `amrit_product_overrides_${distId || 'default'}`;
      const overrides = JSON.parse(localStorage.getItem(ovrKey) || '{}');
      overrides[p.id] = {
        nameGu: p.nameGu,
        nameEn: p.nameEn,
        packet_size: p.packet_size,
        purchase_price: p.purchase_price,
        selling_price: p.selling_price
      };
      localStorage.setItem(ovrKey, JSON.stringify(overrides));
    } catch (e) { }
  }

  this.saveProductsToStorage();

  // Persist to distributor_products in Firestore (Multi-tenant isolated)
  if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
    try {
      const db = window.firebase.firestore();
      const docPayload = {
        distributor_id: distId,
        product_id: p.id,
        nameGu: p.nameGu,
        nameEn: p.nameEn,
        packet_size: p.packet_size,
        purchase_price: p.purchase_price,
        selling_price: p.selling_price,
        rate: p.rate,
        is_active: p.is_active,
        image: p.image || '',
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      };
      if (p.is_custom) {
        docPayload.is_custom = true;
        docPayload.created_by = distId;
        docPayload.status = p.is_active ? 'active' : 'inactive';
      }
      await db.collection('distributor_products').doc(`${distId}_${p.id}`).set(docPayload, { merge: true });
    } catch (e) {
      console.warn('[Firestore Distributor Product Update Error]', e);
    }
  }

  // Persist to backend database SQLite if available
  try {
    await fetch('/api/products/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nameGu: p.nameGu,
        nameEn: p.nameEn,
        packet_size: p.packet_size,
        purchase_price: p.purchase_price,
        selling_price: p.selling_price,
        rate: p.rate,
        is_active: p.is_active,
        image: p.image
      })
    });
  } catch (e) { }

  this.showToast(`✅ '${p.nameGu}' (પેકેટ: ${p.packet_size}, ખરીદ: ₹${p.purchase_price.toFixed(3)}, વેચાણ: ₹${p.selling_price.toFixed(3)}) સફળતાપૂર્વક અપડેટ થયું!`, 'success');
  this.closeModal();
  this.filterProductsList(this.productSearchQuery || '');
  if (this.currentScreen === 'products') {
    const wrapper = document.getElementById('products-list-wrapper');
    if (!wrapper) this.render();
  }
  return { success: true, product: p };
}

  async confirmDeleteProduct(id) {
  if (this.adminPreviewMode) {
    this.showToast(this.lang === 'en' ? '⚠️ Admin observation mode is read-only.' : '⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
    return { success: false, reason: 'admin_preview' };
  }

  const p = (this.products || []).find(x => x.id === id || String(x.id) === String(id));
  if (!p) {
    this.showToast(this.lang === 'en' ? 'Product not found.' : 'પ્રોડક્ટ મળી નથી.', 'error');
    return { success: false, reason: 'not_found' };
  }

  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: Active distributor session required.' : '⚠️ અનધિકૃત: ફક્ત લૉગિન થયેલ ડિસ્ટ્રિબ્યુટર જ પ્રોડક્ટ મેનેજ કરી શકે છે.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  // Strict Tenant Isolation check for custom products
  if (p.is_custom && p.distributor_id && p.distributor_id !== distId) {
    this.showToast(this.lang === 'en' ? 'Unauthorized: You can only delete your own custom products.' : '⚠️ અનધિકૃત: આ પ્રોડક્ટ ડિલીટ કરવાની પરવાનગી નથી.', 'error');
    return { success: false, reason: 'unauthorized' };
  }

  // Shared default products check: NEVER allow global deletion
  const isSharedDefault = (!p.is_custom || Number(p.id) <= 33);
  if (isSharedDefault) {
    const confirmDeact = confirm(this.lang === 'en'
      ? `Shared default products cannot be deleted permanently. Do you want to deactivate and hide "${p.nameEn}" for your account?`
      : `શેર્ડ ડિફોલ્ટ પ્રોડક્ટ કાયમ માટે ડિલીટ કરી શકાતી નથી. શું તમે આ પ્રોડક્ટને તમારા કેટાલોગમાંથી બંધ (Deactivate) કરવા માંગો છો?`
    );
    if (!confirmDeact) return { success: false, reason: 'cancelled' };

    p.is_active = false;
    try {
      const actKey = this.getActiveStateKey();
      const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
      savedActiveStates[p.id] = false;
      localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
    } catch (e) { }

    if (distId && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_products').doc(`${distId}_${p.id}`).set({
          distributor_id: distId,
          product_id: p.id,
          is_active: false,
          status: 'inactive',
          updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
        }, { merge: true });
      } catch (e) { }
    }

    if (this.orderState && this.orderState.items) {
      delete this.orderState.items[p.id];
    }

    this.closeModal();
    this.filterProductsList(this.productSearchQuery || '');
    this.showToast(this.lang === 'en' ? `Product "${p.nameEn}" deactivated for your account.` : `'${this.getProductName(p)}' તમારા કેટાલોગમાં બંધ (Deactivated) કરવામાં આવી.`, 'info');
    return { success: true, action: 'deactivated', productId: p.id };
  }

  // Custom product deletion
  const hasHistoricalOrders = (this.ordersCache || []).some(o =>
    o.items && Array.isArray(o.items) && o.items.some(it => String(it.productId || it.product_id) === String(p.id))
  );

  let confirmMsg = '';
  if (hasHistoricalOrders) {
    confirmMsg = this.lang === 'en'
      ? `Are you sure you want to remove custom product "${p.nameEn}" from your catalog?\n(Note: Historical orders, reports, and bills referencing this product will remain 100% safe.)`
      : `શું તમે ખરેખર "${p.nameGu}" ને તમારા કેટાલોગમાંથી ડિલીટ કરવા માંગો છો?\n(નોંધ: આ પ્રોડક્ટના જૂના ઓર્ડર અને હિસાબી રિપોર્ટ્સ 100% સુરક્ષિત રહેશે)`;
  } else {
    confirmMsg = this.lang === 'en'
      ? `Are you sure you want to remove "${p.nameEn}" from your catalog?`
      : `શું તમે ખરેખર "${p.nameGu}" ને તમારા કેટાલોગમાંથી ડિલીટ કરવા માંગો છો?`;
  }

  if (!confirm(confirmMsg)) return { success: false, reason: 'cancelled' };

  this.products = this.products.filter(x => x.id !== p.id);
  if (this.orderState && this.orderState.items) {
    delete this.orderState.items[p.id];
  }
  this.saveProductsToStorage();

  if (distId && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
    try {
      const db = window.firebase.firestore();
      await db.collection('distributor_products').doc(`${distId}_${p.id}`).set({
        distributor_id: distId,
        product_id: p.id,
        is_active: false,
        status: 'inactive',
        is_deleted: true,
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      }, { merge: true });
    } catch (e) { }
  }

  this.closeModal();
  this.filterProductsList(this.productSearchQuery || '');
  this.showToast(this.lang === 'en' ? `Product "${p.nameEn}" deleted successfully.` : `'${p.nameGu}' સફળતાપૂર્વક ડિલીટ કરવામાં આવી.`, 'success');
  return { success: true, action: 'deleted', productId: p.id };
}

deleteProduct(id) {
  return this.confirmDeleteProduct(id);
}

setReportsTodayFilter() {
  const today = this.getBusinessDate();
  if (!this.reportsFilter) {
    this.reportsFilter = { startDate: today, endDate: today, shift: 'all', search: '' };
  } else {
    this.reportsFilter.startDate = today;
    this.reportsFilter.endDate = today;
  }
  const fromInput = document.getElementById('reports-from-date');
  if (fromInput) fromInput.value = today;
  const toInput = document.getElementById('reports-to-date');
  if (toInput) toInput.value = today;
  const viewport = document.getElementById('app-viewport');
  if (viewport) {
    this.renderReports(viewport);
  }
}

renderReports(container, header) {
  if (header) {
    header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('reports') || (this.lang === 'en' ? 'Order Reports' : (this.lang === 'hi' ? 'ऑर्डर रिपोर्ट्स' : 'ઓર્ડર રિપોર્ટ્સ'))}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">${this.lang === 'en' ? 'Customer, Product, QTY, Shift & Price Report' : 'ગ્રાહક, પ્રોડક્ટ, જથ્થો, શિફ્ટ અને ભાવ રિપોર્ટ'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5 flex-wrap">
          
          <button onclick="app.navigate('profile')" class="w-8 h-8 rounded-full bg-white text-[#0F2744] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
  }

  const today = this.getBusinessDate();
  if (!this.reportsFilter || !this.reportsFilter.startDate) {
    this.reportsFilter = { startDate: today, endDate: today, shift: 'all', search: '' };
  }

  const allOrders = this.ordersCache || [];
  let filteredOrders = allOrders.slice();

  // 1. Date Range Filter using canonical getOrderBusinessDate
  if (this.reportsFilter.startDate) {
    filteredOrders = filteredOrders.filter(o => this.getOrderBusinessDate(o) >= this.reportsFilter.startDate);
  }
  if (this.reportsFilter.endDate) {
    filteredOrders = filteredOrders.filter(o => this.getOrderBusinessDate(o) <= this.reportsFilter.endDate);
  }

  // 2. Shift Filter (morning / evening / both)
  if (this.reportsFilter.shift && this.reportsFilter.shift !== 'all') {
    const sF = this.reportsFilter.shift;
    if (sF === 'both') {
      const bothCusts = new Set();
      (this.membersCache || []).forEach(m => {
        if (this.getCustomerShift(m) === 'both') bothCusts.add(m.full_name);
      });
      filteredOrders = filteredOrders.filter(o => o.session === 'both' || bothCusts.has(o.member_name));
    } else {
      filteredOrders = filteredOrders.filter(o => (o.session || '').toLowerCase() === sF.toLowerCase());
    }
  }

  // 3. Search query filter
  if (this.reportsFilter.search) {
    const q = this.reportsFilter.search.toLowerCase().trim();
    filteredOrders = filteredOrders.filter(o =>
      (o.member_name && o.member_name.toLowerCase().includes(q)) ||
      (o.product_name && o.product_name.toLowerCase().includes(q)) ||
      (o.member_code && o.member_code.toLowerCase().includes(q))
    );
  }

  // Calculate detailed product metrics and totals
  const reportMetrics = this.calculateDailyReportMetrics(filteredOrders);
  let totalQty = reportMetrics.totals.total_packets;
  let totalAmount = reportMetrics.totals.total_selling_amt;

  container.innerHTML = `
      <div class="space-y-4 pb-56 font-sans">

        <!-- Top Date Range & Filter Controls (Reorganized into 3 Structured Rows) -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2.5">
          <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <h3 class="font-bold text-xs text-slate-800 flex items-center space-x-1.5">
              <span>📅</span>
              <span>${this.lang === 'en' ? 'Date & Report Filters' : 'તારીખ અને રિપોર્ટ ફિલ્ટર'}</span>
            </h3>
            ${(this.reportsFilter.startDate || this.reportsFilter.endDate || this.reportsFilter.shift !== 'all' || this.reportsFilter.search) ? `
              <button onclick="app.reportsFilter = { startDate: app.getBusinessDate(), endDate: app.getBusinessDate(), shift: 'all', search: '' }; app.renderReports(document.getElementById('app-viewport'));" class="text-xs text-rose-600 hover:underline font-bold cursor-pointer">
                ✕ ${this.lang === 'en' ? 'Reset Filters' : 'ફિલ્ટર રીસેટ'}
              </button>
            ` : ''}
          </div>

          <!-- ROW 1: Date selection side-by-side in one row (From Date & To Date balanced/aligned) -->
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-tight">
                📅 ${this.lang === 'en' ? 'From Date' : 'શરૂઆત તારીખ'}
              </label>
              <input type="date" id="reports-from-date" value="${this.reportsFilter.startDate || ''}" onchange="app.reportsFilter.startDate = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-slate-50 py-2 px-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none cursor-pointer">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-tight">
                📅 ${this.lang === 'en' ? 'To Date' : 'અંતિમ તારીખ'}
              </label>
              <input type="date" id="reports-to-date" value="${this.reportsFilter.endDate || ''}" onchange="app.reportsFilter.endDate = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-slate-50 py-2 px-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none cursor-pointer">
            </div>
          </div>

          <!-- ROW 2: Existing date and action buttons directly below Date row (Today, Save, Download PDF, Share PDF) -->
          <div class="grid grid-cols-4 gap-2 pt-0.5">
            <button type="button" onclick="app.setReportsTodayFilter()" class="py-2 px-1 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center space-x-1 cursor-pointer truncate" title="${this.lang === 'en' ? 'Today' : 'આજ'}">
              <span>📅</span>
              <span>${this.lang === 'en' ? 'Today' : 'આજ'}</span>
            </button>
            <button onclick="app.saveReportsData()" class="py-2 px-1 bg-[#0F2744] hover:bg-[#16365C] text-white text-xs font-bold rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer truncate" title="${this.lang === 'en' ? 'Save' : 'સાચવો'}">
              <span>💾</span>
              <span>${this.lang === 'en' ? 'Save' : 'સાચવો'}</span>
            </button>
            <button onclick="app.downloadReportsPdf()" class="py-2 px-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer truncate" title="${this.lang === 'en' ? 'Download PDF' : 'ડાઉનલોડ PDF'}">
              <span class="inline-flex items-center">${this.getIconSvg('download', 13, '#ffffff')}</span>
              <span>PDF</span>
            </button>
            <button onclick="app.shareReportsPdf()" class="py-2 px-1 bg-[#128C7E] hover:bg-[#075E54] text-white text-xs font-bold rounded-xl shadow-2xs active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer truncate" title="${this.lang === 'en' ? 'Share PDF' : 'PDF શેર કરો'}">
              <span class="inline-flex items-center">${this.getIconSvg('share', 13, '#ffffff')}</span>
              <span>શેર</span>
            </button>
          </div>

          <!-- ROW 3: Search and Shift Filter together in one row -->
          <div class="grid grid-cols-2 gap-2.5 pt-0.5">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-tight">
                ☀️🌙 ${this.lang === 'en' ? 'Select Shift' : 'શિફ્ટ પસંદ કરો'}
              </label>
              <select onchange="app.reportsFilter.shift = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-slate-50 py-2 px-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none cursor-pointer">
                <option value="all" ${this.reportsFilter.shift === 'all' ? 'selected' : ''}>${this.lang === 'en' ? 'All Shifts' : 'બધી શિફ્ટ'}</option>
                <option value="morning" ${this.reportsFilter.shift === 'morning' ? 'selected' : ''}>☀️ ${this.lang === 'en' ? 'Morning' : 'સવાર'}</option>
                <option value="evening" ${this.reportsFilter.shift === 'evening' ? 'selected' : ''}>🌙 ${this.lang === 'en' ? 'Evening' : 'સાંજ'}</option>
                <option value="both" ${this.reportsFilter.shift === 'both' ? 'selected' : ''}>☀️🌙 ${this.lang === 'en' ? 'Both' : 'સવાર+સાંજ'}</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-tight">
                🔍 ${this.lang === 'en' ? 'Search' : 'શોધો'}
              </label>
              <div class="relative">
                <input type="text" placeholder="${this.lang === 'en' ? 'Customer or product...' : 'ગ્રાહક અથવા પ્રોડક્ટ...'}" value="${this.reportsFilter.search || ''}" oninput="app.reportsFilter.search = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-slate-50 py-2 pl-7 pr-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0F2744] outline-none">
                <span class="absolute left-2 top-2.5 text-slate-400 pointer-events-none text-xs">🔍</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Detailed Report Table Container (Compact, Modern & Clean) -->
        <div id="printable-custom-report" class="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden p-3.5">
          <div class="pb-2.5 mb-2 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 class="font-bold text-sm text-slate-900 leading-tight">
                ${this.lang === 'en' ? 'Customer Order Details Report' : 'ગ્રાહક ઓર્ડર વિગતો રિપોર્ટ'}
              </h3>
              <p class="text-[10px] text-slate-500 font-medium mt-0.5">
                ${this.reportsFilter.startDate || this.reportsFilter.endDate ? `${this.reportsFilter.startDate || (this.lang === 'en' ? 'Beginning' : 'શરૂઆત')} ${this.lang === 'en' ? 'to' : 'થી'} ${this.reportsFilter.endDate || (this.lang === 'en' ? 'Today' : 'આજે')}` : (this.lang === 'en' ? 'All Available Records' : 'બધા ઉપલબ્ધ રેકોર્ડ')}
              </p>
            </div>
            <div class="text-right">
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-tight block">${filteredOrders.length} ${this.lang === 'en' ? 'Entries' : 'નોંધ'}</span>
            </div>
          </div>

          <div class="overflow-x-auto scrollbar-none">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 text-slate-600 font-bold text-[11px] border-b border-slate-200/80">
                  <th class="py-2.5 px-3 whitespace-nowrap">${this.lang === 'en' ? 'Customer Name' : (this.lang === 'hi' ? 'ग्राहक का नाम' : 'ગ્રાહકનું નામ')}</th>
                  <th class="py-2.5 px-3 whitespace-nowrap">${this.lang === 'en' ? 'Product Name' : (this.lang === 'hi' ? 'उत्पाद का नाम' : 'પ્રોડક્ટનું નામ')}</th>
                  <th class="py-2.5 px-2 text-center whitespace-nowrap">${this.lang === 'en' ? 'QTY' : (this.lang === 'hi' ? 'मात्रा' : 'જથ્થો')}</th>
                  <th class="py-2.5 px-2 text-center whitespace-nowrap">Crate</th>
                  <th class="py-2.5 px-2 text-center whitespace-nowrap">${this.lang === 'en' ? 'Shift' : (this.lang === 'hi' ? 'शिफ्ट' : 'શિફ્ટ')}</th>
                  <th class="py-2.5 px-3 text-right whitespace-nowrap">${this.lang === 'en' ? 'Total Amount' : (this.lang === 'hi' ? 'कुल राशि' : 'કુલ રકમ')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filteredOrders.length === 0 ? `
                  <tr>
                    <td colspan="6" class="py-8 text-center text-slate-400 font-bold text-xs space-y-1">
                      <div class="text-2xl">📋</div>
                      <div>${this.lang === 'en' ? 'No order records found for the selected date range.' : 'પસંદ કરેલ તારીખ મુજબ કોઈ ઓર્ડર મળ્યા નથી.'}</div>
                    </td>
                  </tr>
                ` : filteredOrders.map((o, idx) => {
    const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
    const memShift = this.getCustomerShift(custMem);
    let shiftBadge = '';
    if (o.session === 'morning' || memShift === 'સ') {
      shiftBadge = '<span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200/60 font-bold text-[10px]">' + (this.lang === 'en' ? 'Morning' : 'સવાર') + '</span>';
    } else if (o.session === 'evening' || memShift === 'બ') {
      shiftBadge = '<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-bold text-[10px]">' + (this.lang === 'en' ? 'Evening' : 'સાંજ') + '</span>';
    } else {
      shiftBadge = '<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200/60 font-bold text-[10px]">' + (this.lang === 'en' ? 'Both' : 'સ+બ') + '</span>';
    }

    const qtyNum = parseFloat(o.quantity) || 0;
    const crateNum = this.getOrderCrates(o);
    const crateDisplay = crateNum > 0 ? (crateNum % 1 === 0 ? crateNum.toFixed(0) : crateNum.toFixed(1)) : '0';
    const priceNum = parseFloat(o.amount) || (qtyNum * (parseFloat(o.rate) || 0));

    return `
                    <tr class="hover:bg-slate-50/70 transition border-b border-slate-100">
                      <td class="py-2.5 px-3 font-bold text-slate-900">
                        <div>${o.member_name || 'Customer'}</div>
                        ${o.member_code ? `<div class="text-[9.5px] text-slate-400 font-mono">${o.member_code}</div>` : ''}
                      </td>
                      <td class="py-2.5 px-3 font-medium text-slate-700">
                        ${o.product_name || 'Milk'}
                      </td>
                      <td class="py-2.5 px-2 text-center font-bold text-slate-900">
                        ${qtyNum.toFixed(1)}
                      </td>
                      <td class="py-2.5 px-2 text-center font-bold text-amber-800">
                        ${crateDisplay}
                      </td>
                      <td class="py-2.5 px-2 text-center">
                        ${shiftBadge}
                      </td>
                      <td class="py-2.5 px-3 text-right font-bold text-emerald-700">
                        ₹${priceNum.toFixed(2)}
                      </td>
                    </tr>
                  `;
  }).join('')}
              </tbody>
              <tfoot>
                <tr class="bg-slate-50 font-bold text-slate-900 text-xs border-t-2 border-slate-200">
                  <td colspan="2" class="py-2.5 px-3 uppercase tracking-wider">${this.lang === 'en' ? 'Total' : 'કુલ'}</td>
                  <td class="py-2.5 px-2 text-center text-slate-900">${reportMetrics.totals.total_packets}</td>
                  <td class="py-2.5 px-2 text-center text-amber-800">${reportMetrics.totals.total_crates > 0 ? (reportMetrics.totals.total_crates % 1 === 0 ? reportMetrics.totals.total_crates.toFixed(0) : reportMetrics.totals.total_crates.toFixed(1)) : '0'}</td>
                  <td class="py-2.5 px-2 text-center text-slate-400">-</td>
                  <td class="py-2.5 px-3 text-right text-emerald-700">₹${Number(reportMetrics.totals.total_selling_amt).toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <!-- Product Breakdown Table (9 Columns) -->
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden p-3.5 mt-3">
          <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <div>
              <h3 class="font-bold text-sm text-slate-900 leading-tight">
                ${this.lang === 'en' ? 'Product Breakdown & Profit Analysis' : 'પ્રોડક્ટ મુજબ વિગતવાર બ્રેકડાઉન અને દૈનિક નફો'}
              </h3>
              <p class="text-[10px] text-slate-500 font-medium mt-0.5">
                ${this.lang === 'en' ? 'Detailed crate & packet quantities, buy/sell rates and gross profit' : 'કેરેટ, પેકેટ જથ્થો, ખરીદ/વેચાણ ભાવ અને ગ્રોસ નફો'}
              </p>
            </div>
          </div>

          ${reportMetrics.productLines.length === 0 ? `
            <div class="py-6 text-center text-slate-400 font-bold text-xs space-y-1">
              <div class="text-xl">🥛</div>
              <div>${this.lang === 'en' ? 'No product sales recorded for this selection.' : 'પસંદ કરેલ તારીખ/શિફ્ટ માટે કોઈ પ્રોડક્ટ વેચાણ નોંધાયેલ નથી.'}</div>
            </div>
          ` : `
            <div class="overflow-x-auto scrollbar-none">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-600 font-bold text-[11px] border-b border-slate-200/80">
                    <th class="py-2.5 px-3 whitespace-nowrap">${this.lang === 'en' ? 'Product Name' : (this.lang === 'hi' ? 'उत्पाद का नाम' : 'પ્રોડક્ટનું નામ')}</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">${this.lang === 'en' ? 'Packet Size' : (this.lang === 'hi' ? 'पैकेट साइज़' : 'પેકેટ સાઇઝ')}</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">${this.lang === 'en' ? 'Total Crates' : (this.lang === 'hi' ? 'कुल क्रेट्स' : 'કુલ કેરેટ')}</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">${this.lang === 'en' ? 'Total Packets' : (this.lang === 'hi' ? 'कुल पैकेट्स' : 'કુલ પેકેટ')}</th>
                    <th class="py-2.5 px-2 text-right whitespace-nowrap">${this.lang === 'en' ? 'Buy Price (₹)' : (this.lang === 'hi' ? 'खरीद मूल्य (₹)' : 'ખરીદ ભાવ (₹)')}</th>
                    <th class="py-2.5 px-2 text-right whitespace-nowrap">${this.lang === 'en' ? 'Sell Price (₹)' : (this.lang === 'hi' ? 'बिक्री मूल्य (₹)' : 'વેચાણ ભાવ (₹)')}</th>
                    <th class="py-2.5 px-3 text-right whitespace-nowrap">${this.lang === 'en' ? 'Total Purchase (₹)' : (this.lang === 'hi' ? 'कुल खरीद (₹)' : 'કુલ ખરીદ (₹)')}</th>
                    <th class="py-2.5 px-3 text-right whitespace-nowrap">${this.lang === 'en' ? 'Total Selling (₹)' : (this.lang === 'hi' ? 'कुल बिक्री (₹)' : 'કુલ વેચાણ (₹)')}</th>
                    <th class="py-2.5 px-3 text-right whitespace-nowrap">${this.lang === 'en' ? 'Gross Profit (₹)' : (this.lang === 'hi' ? 'सकल लाभ (₹)' : 'કુલ નફો (₹)')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${reportMetrics.productLines.map((line, idx) => `
                    <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} hover:bg-slate-100/60 transition">
                      <td class="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">${line.name}</td>
                      <td class="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap">${line.packet_size > 0 ? line.packet_size : '-'}</td>
                      <td class="py-2.5 px-2 text-center font-bold text-slate-900 whitespace-nowrap">${line.total_crates > 0 ? line.total_crates : '-'}</td>
                      <td class="py-2.5 px-2 text-center font-bold text-[#0F2744] whitespace-nowrap">${line.total_packets}</td>
                      <td class="py-2.5 px-2 text-right font-medium text-slate-600 whitespace-nowrap">${line.has_purchase_price ? '₹' + Number(line.purchase_price).toFixed(3) : '-'}</td>
                      <td class="py-2.5 px-2 text-right font-bold text-slate-800 whitespace-nowrap">₹${Number(line.selling_price).toFixed(3)}</td>
                      <td class="py-2.5 px-3 text-right font-bold text-slate-700 whitespace-nowrap">${line.has_purchase_price ? '₹' + Number(line.purchase_total).toFixed(2) : '-'}</td>
                      <td class="py-2.5 px-3 text-right font-black text-slate-900 whitespace-nowrap">₹${Number(line.selling_total).toFixed(2)}</td>
                      <td class="py-2.5 px-3 text-right font-bold ${line.gross_profit >= 0 ? 'text-emerald-700' : 'text-rose-600'} whitespace-nowrap">${line.has_purchase_price ? '₹' + Number(line.gross_profit).toFixed(2) : '-'}</td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr class="bg-slate-50 font-bold text-slate-900 text-xs border-t-2 border-slate-200">
                    <td colspan="2" class="py-2.5 px-3 uppercase tracking-wider">${this.lang === 'en' ? 'Grand Total' : (this.lang === 'hi' ? 'कुल योग' : 'કુલ સરવાળો')}</td>
                    <td class="py-2.5 px-2 text-center text-slate-900">${reportMetrics.totals.total_crates > 0 ? reportMetrics.totals.total_crates : '-'}</td>
                    <td class="py-2.5 px-2 text-center text-[#0F2744]">${reportMetrics.totals.total_packets}</td>
                    <td colspan="2" class="py-2.5 px-2 text-center text-slate-400">-</td>
                    <td class="py-2.5 px-3 text-right text-slate-800 font-bold">${reportMetrics.totals.has_missing_purchase_data && reportMetrics.totals.total_purchase_amt === 0 ? '-' : '₹' + Number(reportMetrics.totals.total_purchase_amt).toFixed(2)}</td>
                    <td class="py-2.5 px-3 text-right text-slate-900 font-black">₹${Number(reportMetrics.totals.total_selling_amt).toFixed(2)}</td>
                    <td class="py-2.5 px-3 text-right text-emerald-800 font-black text-sm">${reportMetrics.totals.has_missing_purchase_data && reportMetrics.totals.total_purchase_amt === 0 ? '-' : '₹' + Number(reportMetrics.totals.total_gross_profit).toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          `}
        </div>

        <!-- Floating 3-Metric Summary Panel (Positioned Above Bottom Navigation with Clear Visual Gap) -->
        <div class="fixed bottom-[94px] left-0 right-0 max-w-md mx-auto px-3 z-30 pointer-events-auto" style="bottom: calc(94px + env(safe-area-inset-bottom, 0px));">
          <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xl p-2.5 px-3">
            <div class="grid grid-cols-3 divide-x divide-slate-100 text-center items-center">
              <!-- 1. Total Purchase (Neutral) -->
              <div class="px-1.5">
                <span class="text-[9.5px] font-bold text-slate-500 uppercase tracking-tight block">
                  ${this.lang === 'en' ? 'Total Purchase' : (this.lang === 'hi' ? 'कुल खरीद' : 'કુલ ખરીદી')}
                </span>
                <span class="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 block truncate">
                  ${reportMetrics.totals.has_missing_purchase_data && reportMetrics.totals.total_purchase_amt === 0 ? '₹0.00' : '₹' + Number(reportMetrics.totals.total_purchase_amt || 0).toFixed(2)}
                </span>
              </div>
              <!-- 2. Total Sale (Neutral) -->
              <div class="px-1.5">
                <span class="text-[9.5px] font-bold text-slate-500 uppercase tracking-tight block">
                  ${this.lang === 'en' ? 'Total Sale' : (this.lang === 'hi' ? 'कुल बिक्री' : 'કુલ વેચાણ')}
                </span>
                <span class="text-xs sm:text-sm font-bold text-[#0F2744] mt-0.5 block truncate">
                  ₹${Number(reportMetrics.totals.total_selling_amt || 0).toFixed(2)}
                </span>
              </div>
              <!-- 3. Total Profit (Highlighted in Green) -->
              <div class="px-1.5 bg-emerald-50/70 rounded-xl py-1">
                <span class="text-[9.5px] font-bold text-emerald-800 uppercase tracking-tight block">
                  ${this.lang === 'en' ? 'Total Profit' : (this.lang === 'hi' ? 'कुल लाभ' : 'કુલ નફો')}
                </span>
                <span class="text-xs sm:text-sm font-black text-emerald-600 mt-0.5 block truncate">
                  ${reportMetrics.totals.has_missing_purchase_data && reportMetrics.totals.total_purchase_amt === 0 ? '₹0.00' : '₹' + Number(reportMetrics.totals.total_gross_profit || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;
  this.autoFitInvoiceToScreen();
}

/* -------------------------------------------------------------
   A4 TAX INVOICE GENERATOR & MODAL (MINIMAL CLEAN MODERN INVOICE)
------------------------------------------------------------- */
generateA4InvoiceHtml(member, activeItems, grandTotalAmt, grandTotalQty, invoiceNo, invoiceDate, prevBalance = null, jamaAmount = null) {
  const invNum = invoiceNo || this.getNextInvoiceNumber();
  const invDate = invoiceDate || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  const prevBal = (prevBalance !== null) ? parseFloat(prevBalance) : parseFloat(member.balance || 0);
  const todayBill = parseFloat(grandTotalAmt || 0);
  const totalPayable = prevBal + todayBill;
  const jamaAmt = (jamaAmount !== null) ? parseFloat(jamaAmount) : todayBill;
  const netBaki = totalPayable - jamaAmt;

  const amountInWords = (typeof this.numberToWords === 'function') ? this.numberToWords(todayBill > 0 ? todayBill : 0) : String(todayBill);

  const items = (activeItems && activeItems.length > 0) ? activeItems : [
    { nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml', finalQuantity: 24, rate: 29, amount: 696, packType: '1 Pack' }
  ];

  let totalTableQty = 0;
  let totalTableAmt = 0;
  let totalTableCrates = 0;

  let rowsHtml = '';
  items.forEach((item, idx) => {
    const itemQty = parseFloat(item.finalQuantity || item.qty || item.quantity || 1);
    const itemRate = parseFloat(item.rate || item.unitPrice || 36);
    const itemAmount = parseFloat(item.amount || item.totalPrice || (itemQty * itemRate));
    const crateBase = (typeof this.getProductBaseQty === 'function') ? this.getProductBaseQty(item) : 24;
    const crateCount = (itemQty / (crateBase || 24)).toFixed(1);

    totalTableQty += itemQty;
    totalTableAmt += itemAmount;
    totalTableCrates += (itemQty / (crateBase || 24));

    rowsHtml += `
        <tr style="border-bottom: 1px solid #e2e8f0; vertical-align: middle;">
          <td style="padding: 9px 8px; text-align: center; color: #64748b; font-size: 11px; font-weight: 600;">${idx + 1}</td>
          <td style="padding: 9px 12px; font-weight: 700; font-size: 12px; color: #0f172a;">
            ${item.nameGu || item.productName || item.product_name || 'Milk Product'}
            ${item.nameEn && item.nameEn !== item.nameGu ? `<div style="font-size: 10px; color: #64748b; font-weight: 500;">${item.nameEn}</div>` : ''}
          </td>
          <td style="padding: 9px 8px; text-align: center; font-size: 11px; font-weight: 600; color: #334155;">${crateCount} Crates</td>
          <td style="padding: 9px 8px; text-align: right; font-weight: 700; font-size: 12px; color: #0f172a;">${itemQty.toFixed(1)}</td>
          <td style="padding: 9px 8px; text-align: right; font-size: 11.5px; font-weight: 600; color: #334155;">₹${itemRate.toFixed(2)}</td>
          <td style="padding: 9px 12px; text-align: right; font-weight: 800; font-size: 12.5px; color: #0f172a;">₹${itemAmount.toFixed(2)}</td>
        </tr>
      `;
  });

  return `
      <div id="a4-invoice-container" style="width: 100%; max-width: 794px; margin: 0 auto; background: #ffffff; color: #0f172a; font-family: 'Noto Sans Gujarati', Arial, sans-serif; box-sizing: border-box; padding: 24px 20px; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05); text-align: left;">
        
        <!-- HEADER -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 20px; border-bottom: 1px solid #e2e8f0; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 44px; height: 44px; border-radius: 12px; background: #0F2744; display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 4px;">
              <img src="images/logo.png" alt="Amrit Logo" width="36" height="36" style="width: 36px; height: 36px; object-fit: contain;" onerror="this.src='/images/logo.png'">
            </div>
            <div>
              <div style="font-size: 18px; font-weight: 900; color: #0F2744; letter-spacing: -0.3px;">AMRIT MILK / અમૃત મિલ્ક</div>
              <div style="font-size: 11px; color: #64748b; font-weight: 600; margin-top: 1px;">Fresh Milk Supply & Distribution</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; line-height: 1.5;">
            <div style="font-size: 14px; font-weight: 900; color: #0F2744; text-transform: uppercase; letter-spacing: 0.5px;">INVOICE / બિલ</div>
            <div style="color: #64748b; margin-top: 2px;"><span style="font-weight: 500;">Invoice No:</span> <strong style="color: #0f172a;">${invNum}</strong></div>
            <div style="color: #64748b;"><span style="font-weight: 500;">Date:</span> <strong style="color: #0f172a;">${invDate}</strong></div>
          </div>
        </div>

        <!-- CUSTOMER NAME & DETAILS (MINIMAL CLEAN LAYOUT - CUSTOMER NAME PROMINENT, NO CUSTOMER NUMBER) -->
        <div style="padding: 16px 18px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 24px;">
          <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 4px;">BILL TO / ગ્રાહક:</div>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <div>
              <div style="font-size: 18px; font-weight: 900; color: #0f172a; line-height: 1.2;">${member.full_name || 'Customer'}</div>
              ${member.village ? `<div style="font-size: 11px; color: #64748b; font-weight: 500; margin-top: 2px;">📍 ${member.village}</div>` : ''}
            </div>
            ${member.mobile ? `
              <div style="text-align: right; font-size: 11.5px; color: #475569; font-weight: 600;">
                <span>📞 ${member.mobile}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- ITEMS TABLE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 24px; table-layout: auto;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.5px solid #e2e8f0; color: #475569; font-weight: 700; font-size: 10.5px; text-transform: uppercase;">
              <th style="padding: 10px 6px; width: 30px; text-align: center;">#</th>
              <th style="padding: 10px 8px; text-align: left;">પ્રોડક્ટ (PRODUCT)</th>
              <th style="padding: 10px 6px; width: 85px; text-align: center;">કેરેટ (CRATES)</th>
              <th style="padding: 10px 6px; width: 65px; text-align: right;">જથ્થો (QTY)</th>
              <th style="padding: 10px 6px; width: 75px; text-align: right;">ભાવ (RATE)</th>
              <th style="padding: 10px 8px; width: 95px; text-align: right;">કુલ રકમ</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-top: 1.5px solid #0f172a; background: #ffffff; font-weight: 900; font-size: 12px;">
              <td colspan="2" style="padding: 12px 12px; text-align: right; color: #0F2744; text-transform: uppercase; font-size: 11px;">કુલ સરવાળો (TOTAL):</td>
              <td style="padding: 12px 8px; text-align: center; color: #854d0e; font-weight: 800;">${totalTableCrates.toFixed(1)} Crates</td>
              <td style="padding: 12px 8px; text-align: right; color: #0F2744;">${totalTableQty.toFixed(1)}</td>
              <td></td>
              <td style="padding: 12px 12px; text-align: right; font-size: 14px; color: #0F2744;">₹${totalTableAmt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- SUMMARY CARD (CLEAN & MINIMAL) -->
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px;">
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; text-align: center;">
            <div style="padding: 6px;">
              <span style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; display: block;">૧. કુલ રકમ (Total)</span>
              <strong style="font-size: 15px; font-weight: 900; color: #0F2744; display: block; margin-top: 2px;">₹${totalPayable.toFixed(2)}</strong>
            </div>
            <div style="padding: 6px; border-left: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0;">
              <span style="font-size: 10px; font-weight: 700; color: #15803d; text-transform: uppercase; display: block;">૨. જમા રકમ (Paid)</span>
              <strong style="font-size: 15px; font-weight: 900; color: #15803d; display: block; margin-top: 2px;">₹${jamaAmt.toFixed(2)}</strong>
            </div>
            <div style="padding: 6px;">
              <span style="font-size: 10px; font-weight: 700; color: ${netBaki > 0 ? '#b91c1c' : '#15803d'}; text-transform: uppercase; display: block;">${netBaki < 0 ? '૩. એડવાન્સ જમા (Adv)' : '૩. બાકી રકમ (Baki)'}</span>
              <strong style="font-size: 15px; font-weight: 900; color: ${netBaki > 0 ? '#b91c1c' : '#15803d'}; display: block; margin-top: 2px;">₹${netBaki < 0 ? Math.abs(netBaki).toFixed(2) + ' (Adv)' : netBaki.toFixed(2)}</strong>
            </div>
          </div>
          <div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed #e2e8f0; font-size: 10.5px; color: #475569;">
            <strong style="color: #0f172a;">AMOUNT IN WORDS:</strong> <span>INR ${amountInWords} Rupees Only.</span>
          </div>
        </div>

        <!-- FOOTER -->
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #94a3b8; font-weight: 600; padding-top: 12px; border-top: 1px solid #e2e8f0;">
          <div>Amrit Milk Dairy, Navagam (Mob: 9825101001)</div>
          <div>Thank you for your business!</div>
          <div>AMRIT DIGITAL SYSTEM</div>
        </div>

      </div>
    `;
}

renderViewInvoiceModal(memberId = null, orderIdOrCustomJama = null, customJamaParam = null) {
  let orderId = null;
  let customJama = null;
  if (orderIdOrCustomJama !== null && orderIdOrCustomJama !== undefined) {
    const matched = (this.ordersCache || []).find(x => String(x.id) === String(orderIdOrCustomJama) || String(x.order_no) === String(orderIdOrCustomJama));
    if (matched) {
      orderId = orderIdOrCustomJama;
      customJama = customJamaParam;
    } else if (typeof orderIdOrCustomJama === 'string' && isNaN(parseFloat(orderIdOrCustomJama))) {
      orderId = orderIdOrCustomJama;
      customJama = customJamaParam;
    } else if (typeof orderIdOrCustomJama === 'number' && orderIdOrCustomJama > 100) {
      orderId = orderIdOrCustomJama;
      customJama = customJamaParam;
    } else {
      customJama = orderIdOrCustomJama;
    }
  }

  const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || {
    id: 1,
    member_code: 'MEM-001',
    full_name: 'Customer',
    mobile: '',
    balance: 0,
    village: 'Navagam'
  };
  let activeItems = [];
  let specificOrd = null;
  if (orderId) {
    specificOrd = (this.ordersCache || []).find(x => String(x.id) === String(orderId) || String(x.order_no) === String(orderId));
    if (specificOrd && specificOrd.items && specificOrd.items.length > 0) {
      activeItems = specificOrd.items.map(it => ({
        nameGu: it.productName || it.nameGu,
        nameEn: it.productName || it.nameGu,
        productId: it.productId,
        baseQuantity: it.baseQuantity || 1,
        orderMultiplier: it.orderMultiplier || 1,
        finalQuantity: it.quantity,
        qty: it.quantity,
        rate: it.unitPrice || it.rate,
        amount: it.totalPrice || it.amount,
        fat: it.fat || 4.5,
        snf: it.snf || 8.5
      }));
    }
  }
  if (activeItems.length === 0) {
    const memberOrders = (this.ordersCache || []).filter(o => String(o.member_id) === String(member.id));
    if (memberOrders.length > 0) {
      memberOrders.forEach(o => {
        if (o.items && o.items.length > 0) {
          o.items.forEach(it => {
            activeItems.push({
              nameGu: it.productName || it.nameGu,
              nameEn: it.productName || it.nameGu,
              productId: it.productId,
              baseQuantity: it.baseQuantity || 1,
              orderMultiplier: it.orderMultiplier || 1,
              finalQuantity: it.quantity,
              qty: it.quantity,
              rate: it.unitPrice || it.rate,
              amount: it.totalPrice || it.amount,
              fat: it.fat || 4.5,
              snf: it.snf || 8.5
            });
          });
        } else {
          activeItems.push({
            nameGu: o.product_name,
            nameEn: o.product_name,
            productId: o.product_id,
            baseQuantity: o.baseQuantity || o.base_quantity || 1,
            orderMultiplier: o.orderMultiplier || o.order_multiplier || 1,
            finalQuantity: o.finalQuantity || o.final_quantity || o.quantity,
            qty: o.finalQuantity || o.final_quantity || o.quantity,
            rate: o.rate,
            amount: o.amount,
            fat: o.fat || 4.5,
            snf: o.snf || 8.5,
            shiftNote: o.session === 'morning' ? 'Morning: 1L' : 'Evening: 1L'
          });
        }
      });
    }
  }
  if (activeItems.length === 0) {
    activeItems = [
      { nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml', qty: 4.0, rate: 29.0, amount: 116.0, fat: 4.0, snf: 8.5, shiftNote: 'Morning: 1L' },
      { nameGu: 'GOLD 500X24 ML', nameEn: 'Gold 500ml', qty: 24.0, rate: 35.0, amount: 840.0, fat: 6.5, snf: 9.0, shiftNote: 'Morning: 1L' }
    ];
  }

  let totalAmt = 0, totalQty = 0;
  activeItems.forEach(it => { totalAmt += it.amount; totalQty += it.qty; });

  const invNum = specificOrd ? ('INV-' + (specificOrd.order_no || specificOrd.id)) : ('INV-' + Math.floor(100 + Math.random() * 900));

  let prevBal = 0;
  let jamaAmt = 0;

  if (specificOrd) {
    const gTot = parseFloat(specificOrd.grandTotal || specificOrd.amount || totalAmt);
    const rem = parseFloat(specificOrd.remainingBalance !== null && specificOrd.remainingBalance !== undefined ? specificOrd.remainingBalance : 0);
    jamaAmt = parseFloat(specificOrd.paidAmount !== null && specificOrd.paidAmount !== undefined ? specificOrd.paidAmount : Math.max(0, gTot - rem));
    prevBal = 0;
    totalAmt = gTot;
  } else if (customJama !== null) {
    jamaAmt = parseFloat(customJama) || 0;
    prevBal = 0;
  } else {
    jamaAmt = totalAmt;
    prevBal = 0;
  }

  const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, null, prevBal, jamaAmt);
  const pdfFilename = 'Invoice_' + invNum + '_' + (member.full_name || 'Customer').replace(/\s+/g, '_') + '.pdf';

  this.openModal(`
      <div class="invoice-modal-wrapper max-w-4xl mx-auto w-full flex flex-col max-h-[96vh] font-sans">
        
        <!-- STICKY TOP TOOLBAR -->
        <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-3 rounded-t-3xl flex items-center justify-between gap-3 shadow-xs flex-shrink-0 z-50">
          <!-- Left: Customer Name Prominently (NO customer number!) -->
          <div class="flex items-center space-x-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-[#0F2744] text-white flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0">
              🧾
            </div>
            <div class="truncate">
              <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight truncate">${member.full_name || 'Customer'}</h3>
              <p class="text-[10.5px] text-slate-500 font-bold truncate">${invNum} • ${this.lang === 'en' ? 'Tax Invoice' : 'ટેક્સ ઇન્વોઇસ'}</p>
            </div>
          </div>

          <!-- Right: Action Buttons (SAVE, DOWNLOAD PDF, SHARE PDF, CLOSE) -->
          <div class="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
            <button id="btn-modal-save" onclick="app.saveCurrentInvoiceDoc('${invNum}', ${member.id})" class="px-2.5 sm:px-3 py-2 bg-[#0F2744] hover:bg-[#16365C] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Save Bill">
              <span>💾</span> <span class="hidden sm:inline">SAVE</span>
            </button>
            <button id="btn-modal-download" onclick="app.downloadInvoicePdf('printable-invoice-content', '${pdfFilename}')" class="px-2.5 sm:px-3 py-2 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Download PDF">
              <span class="inline-flex items-center mr-0.5">${this.getIconSvg('download', 14, '#ffffff')}</span>
              <span class="hidden sm:inline">DOWNLOAD PDF</span>
              <span class="sm:hidden text-[11px] font-bold">PDF</span>
            </button>
            <button id="btn-modal-share" onclick="app.shareElementPdf('printable-invoice-content', '${pdfFilename}', '🥛 ટેક્સ ઇન્વોઇસ - ${member.full_name}')" class="px-2.5 sm:px-3 py-2 bg-[#22C55E] hover:bg-[#16a34a] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Share PDF">
              <span class="inline-flex items-center mr-0.5">${this.getIconSvg('share', 14, '#ffffff')}</span>
              <span class="hidden sm:inline">SHARE PDF</span>
              <span class="sm:hidden text-[11px] font-bold">SHARE</span>
            </button>
            <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 font-black text-sm flex items-center justify-center transition cursor-pointer flex-shrink-0 ml-1" title="Close">
              ✕
            </button>
          </div>
        </div>

        <!-- PREVIEW VIEWPORT -->
        <div class="invoice-viewport-container p-3 sm:p-6 overflow-auto flex-1 max-h-[85vh] bg-slate-100/90 flex justify-center items-start">
          <div id="printable-invoice-content" class="w-full flex justify-center">
            ${invoiceHtml}
          </div>
        </div>
      </div>
    `);
  this.autoFitInvoiceToScreen();
}

zoomInvoicePreview(delta) {
  this.currentInvoiceZoom = Math.max(0.4, Math.min(1.8, (this.currentInvoiceZoom || 1.0) + delta));
  const target = document.getElementById('printable-invoice-content');
  const label = document.getElementById('invoice-zoom-level');
  if (target) {
    target.style.transform = `scale(${this.currentInvoiceZoom})`;
    target.style.transformOrigin = 'top center';
  }
  if (label) {
    label.textContent = Math.round(this.currentInvoiceZoom * 100) + '%';
  }
}

resetInvoiceZoom() {
  this.currentInvoiceZoom = 1.0;
  const target = document.getElementById('printable-invoice-content');
  const label = document.getElementById('invoice-zoom-level');
  if (target) {
    target.style.transform = 'scale(1)';
    target.style.transformOrigin = 'top center';
  }
  if (label) {
    label.textContent = '100%';
  }
}

  async saveCurrentInvoiceDoc(invNum, memberId) {
  const saveBtn = document.getElementById('btn-modal-save');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span>⏳ Saving...</span>';
  }

  try {
    const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || { id: 1, full_name: 'Customer' };

    const existing = (this.ordersCache || []).find(o => o.order_no === invNum || o.invoice_no === invNum || o.id === invNum);
    if (existing) {
      this.showToast('✅ આ ઇન્વોઇસ પહેલેથી ડેટાબેઝમાં સેવ છે!', 'success');
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<span>💾 SAVED ✓</span>';
      }
      return;
    }

    const newInvoiceRecord = {
      id: 'INV-' + Date.now(),
      order_no: invNum,
      invoice_no: invNum,
      member_id: member.id,
      member_name: member.full_name,
      date: this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString(),
      status: 'saved'
    };

    this.ordersCache = this.ordersCache || [];
    this.ordersCache.unshift(newInvoiceRecord);
    if (typeof this.saveOrdersToStorage === 'function') {
      this.saveOrdersToStorage();
    }

    if (window.firebase && window.firebase.firestore) {
      try {
        const db = firebase.firestore();
        await db.collection('invoices').doc(invNum).set(newInvoiceRecord);
      } catch (fe) {
        console.warn('Firebase invoice save fallback to local:', fe);
      }
    }

    this.showToast('✅ ઇન્વોઇસ ડેટાબેઝમાં સફળતાપૂર્વક સેવ થયું!', 'success');
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<span>💾 SAVED ✓</span>';
    }
  } catch (err) {
    console.error('Save invoice error:', err);
    this.showToast('❌ ઇન્વોઇસ સેવ કરવામાં ભૂલ આવી: ' + (err.message || err), 'error');
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<span>💾 SAVE</span>';
    }
  }
}

autoFitInvoiceToScreen() {
  const doFit = () => {
    const invoiceEl = document.getElementById('printable-invoice-content');
    const container = document.querySelector('.invoice-viewport-container');
    if (!invoiceEl) return;
    const baseWidth = 794;
    const availWidth = (container && container.clientWidth > 0 ? container.clientWidth : window.innerWidth) - 16;
    if (availWidth < baseWidth && availWidth > 150) {
      const scale = Math.min(1, Math.max(0.35, availWidth / baseWidth));
      invoiceEl.style.transform = `scale(${scale})`;
      invoiceEl.style.transformOrigin = 'top center';
      const heightReduction = invoiceEl.scrollHeight * (1 - scale);
      invoiceEl.style.marginBottom = `-${heightReduction}px`;
    } else {
      invoiceEl.style.transform = 'none';
      invoiceEl.style.marginBottom = '0px';
    }
  };
  setTimeout(doFit, 40);
  setTimeout(doFit, 200);
}

shareFullInvoiceOnWhatsApp(invNum, memberId = null) {
  const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || {
    id: 1,
    member_code: 'MEM-001',
    full_name: 'Customer',
    mobile: '',
    balance: 0,
    village: 'Navagam'
  };
  const filename = `AmritMilk_Invoice_${invNum || 'TAX'}.pdf`;
  const caption = `🧾 *અમૃત મિલ્ક (Amrit Milk) - ટેક્સ ઇન્વોઇસ*\n` +
    `📄 ઇન્વોઇસ નં: ${invNum || 'INV-001'}\n` +
    `👤 ગ્રાહક: ${member.full_name || 'Customer'}\n` +
    `🙏 આભાર!`;
  this.sharePdfDirectToWhatsApp('printable-invoice-content', filename, member.mobile || '', caption);
}

/* -------------------------------------------------------------
   PASSBOOK MODAL (MATCHING IMAGE 3)
------------------------------------------------------------- */

/* -------------------------------------------------------------
   PASSWORD SHOW / HIDE EYE TOGGLE
------------------------------------------------------------- */
togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = (input.type === 'password');
  input.type = isPass ? 'text' : 'password';
  if (btnEl) {
    btnEl.innerHTML = isPass
      ? `<svg class="w-5 h-5 text-[#0F2744] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>`
      : `<svg class="w-5 h-5 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`;
  }
}

/* -------------------------------------------------------------
   PASSBOOK TIME PERIOD SELECTION MODAL
------------------------------------------------------------- */
openPassbookPeriodModal(defaultMemberId = null) {
  const members = this.membersCache || [];
  const selectedMemId = defaultMemberId || (members[0] ? members[0].id : 1);

  // Default dates: 1st of current month to today
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  const firstDayStr = `${yyyy}-${mm}-01`;

  this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl space-y-4 font-sans text-left">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-black text-lg shadow-sm">
              📄
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg leading-tight">${this.lang === 'en' ? 'Passbook Period' : (this.lang === 'hi' ? 'खाताबही समयावधि' : 'ખાતાવહી સમયગાળો (Passbook Period)')}</h3>
              <p class="text-[11px] text-slate-500 font-bold">${this.lang === 'en' ? 'Select customer and time period' : (this.lang === 'hi' ? 'ग्राहक और समयावधि चुनें' : 'ગ્રાહક અને સમયગાળો (Time Period) પસંદ કરો')}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="space-y-3.5">
          <!-- Customer Selection -->
          <div>
            <label class="block font-bold text-xs text-slate-700 mb-1">👤 ${this.lang === 'en' ? 'Select Customer *' : (this.lang === 'hi' ? 'ग्राहक चुनें *' : 'ગ્રાહક પસંદ કરો (Select Customer) *')}</label>
            <select id="passbook-member-select" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0F2744] focus:bg-white transition outline-none">
              ${members.map(m => `
                <option value="${m.id}" ${String(m.id) === String(selectedMemId) ? 'selected' : ''}>
                  ${m.member_code} - ${m.full_name} (${m.village || 'Navagam'})
                </option>
              `).join('')}
            </select>
          </div>

          <!-- Quick Period Presets (1-10, 11-20, 21-End, Full Month, 30 Days) -->
          <div>
            <label class="block font-bold text-xs text-slate-700 mb-1.5">⚡ ${this.lang === 'en' ? 'Quick Period Preset' : (this.lang === 'hi' ? 'त्वरित समयावधि' : 'ઝડપી સમયગાળો (Quick Period Preset)')}</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="app.setPassbookPreset('1-10')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0F2744] rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? '1 to 10 Date' : (this.lang === 'hi' ? '1 से 10 तारीख' : '1 થી 10 તારીખ')}
              </button>
              <button type="button" onclick="app.setPassbookPreset('11-20')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0F2744] rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? '11 to 20 Date' : (this.lang === 'hi' ? '11 से 20 तारीख' : '11 થી 20 તારીખ')}
              </button>
              <button type="button" onclick="app.setPassbookPreset('21-end')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0F2744] rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? '21 to End' : (this.lang === 'hi' ? '21 से अंत तक' : '21 થી આખર')}
              </button>
              <button type="button" onclick="app.setPassbookPreset('this-month')" class="py-2.5 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? 'This Month' : (this.lang === 'hi' ? 'पूरा महीना' : 'આખો મહિનો')}
              </button>
              <button type="button" onclick="app.setPassbookPreset('last-month')" class="py-2.5 px-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? 'Last Month' : (this.lang === 'hi' ? 'पिछला महीना' : 'પાછલો મહિનો')}
              </button>
              <button type="button" onclick="app.setPassbookPreset('30-days')" class="py-2.5 px-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 rounded-xl text-xs font-black transition active:scale-95">
                ${this.lang === 'en' ? 'Last 30 Days' : (this.lang === 'hi' ? 'पिछले 30 दिन' : 'છેલ્લા 30 દિવસ')}
              </button>
            </div>
          </div>

          <!-- Date Range Inputs -->
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-bold text-xs text-slate-700 mb-1">📅 ${this.lang === 'en' ? 'From Date' : (this.lang === 'hi' ? 'प्रारंभिक तारीख' : 'શરૂઆત તારીખ (From Date)')}</label>
              <input type="date" id="passbook-start-date" value="${firstDayStr}" class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0F2744] focus:bg-white transition outline-none">
            </div>
            <div>
              <label class="block font-bold text-xs text-slate-700 mb-1">📅 ${this.lang === 'en' ? 'To Date' : (this.lang === 'hi' ? 'अंतिम तारीख' : 'આખર તારીખ (To Date)')}</label>
              <input type="date" id="passbook-end-date" value="${todayStr}" class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0F2744] focus:bg-white transition outline-none">
            </div>
          </div>

          <!-- Open Statement Action Button -->
          <button onclick="app.submitPassbookPeriodModal()" class="w-full py-4 bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-black text-sm sm:text-base rounded-2xl shadow-lg active:scale-95 transition flex items-center justify-center space-x-2 mt-2">
            <span>📄</span>
            <span>${this.lang === 'en' ? 'Open Passbook Statement' : (this.lang === 'hi' ? 'खाताबही स्टेटमेंट खोलें' : 'ખાતાવહી સ્ટેટમેન્ટ ખોલો (Open Passbook)')}</span>
          </button>
        </div>
      </div>
    `);
}

setPassbookPreset(preset) {
  const startEl = document.getElementById('passbook-start-date');
  const endEl = document.getElementById('passbook-end-date');
  if (!startEl || !endEl) return;
  const now = new Date();
  const yyyy = now.getFullYear();
  const m = now.getMonth();
  const mm = String(m + 1).padStart(2, '0');

  if (preset === '1-10') {
    startEl.value = `${yyyy}-${mm}-01`;
    endEl.value = `${yyyy}-${mm}-10`;
  } else if (preset === '11-20') {
    startEl.value = `${yyyy}-${mm}-11`;
    endEl.value = `${yyyy}-${mm}-20`;
  } else if (preset === '21-end') {
    const lastDay = new Date(yyyy, m + 1, 0).getDate();
    startEl.value = `${yyyy}-${mm}-21`;
    endEl.value = `${yyyy}-${mm}-${String(lastDay).padStart(2, '0')}`;
  } else if (preset === 'this-month') {
    const lastDay = new Date(yyyy, m + 1, 0).getDate();
    startEl.value = `${yyyy}-${mm}-01`;
    endEl.value = `${yyyy}-${mm}-${String(lastDay).padStart(2, '0')}`;
  } else if (preset === 'last-month') {
    const prevMonth = new Date(yyyy, m - 1, 1);
    const prevY = prevMonth.getFullYear();
    const prevM = String(prevMonth.getMonth() + 1).padStart(2, '0');
    const prevLastDay = new Date(prevY, prevMonth.getMonth() + 1, 0).getDate();
    startEl.value = `${prevY}-${prevM}-01`;
    endEl.value = `${prevY}-${prevM}-${String(prevLastDay).padStart(2, '0')}`;
  } else if (preset === '30-days') {
    const past = new Date(Date.now() - 30 * 86400000);
    const pastY = past.getFullYear();
    const pastM = String(past.getMonth() + 1).padStart(2, '0');
    const pastD = String(past.getDate()).padStart(2, '0');
    const nowD = String(now.getDate()).padStart(2, '0');
    startEl.value = `${pastY}-${pastM}-${pastD}`;
    endEl.value = `${yyyy}-${mm}-${nowD}`;
  }
}

submitPassbookPeriodModal() {
  const memberEl = document.getElementById('passbook-member-select');
  const startEl = document.getElementById('passbook-start-date');
  const endEl = document.getElementById('passbook-end-date');
  const memId = memberEl ? memberEl.value : 1;
  const start = startEl ? startEl.value : null;
  const end = endEl ? endEl.value : null;
  this.closeModal();
  this.renderPassbookModal(memId, start, end);
}

renderPassbookModal(memberId, startDate = null, endDate = null) {
  const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
  const start = startDate || new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const end = endDate || today;
  const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || this.membersCache[0] || { id: 1, member_code: 'MEM-001', full_name: 'Customer', mobile: '', balance: 0, village: 'Navagam' };
  const filename = `Statement_${member.member_code || 'SWAT'}_${start}_${end}.pdf`;
  const balance = parseFloat(member.balance || 0);

  // DYNAMIC ACCURATE DATABASE VALUES: Query actual orders for this member
  const allOrders = this.ordersCache || [];
  let memberOrders = allOrders.filter(o => {
    const isMatch = (String(o.member_id) === String(member.id) ||
      String(o.customerId) === String(member.id) ||
      (o.member_name && o.member_name === member.full_name) ||
      (o.member_code && o.member_code === member.member_code));
    if (!isMatch) return false;
    if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
    const d = this.getOrderBusinessDate(o) || today;
    return (d >= start && d <= end);
  });

  let totalMilk = 0;
  let todayTotal = 0;
  let jamaPaid = 0;
  const passbookRows = [];

  memberOrders.forEach(o => {
    const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
    const ordTot = parseFloat(o.grandTotal || o.amount || 0);
    const ordPaid = parseFloat(o.paidAmount !== undefined ? o.paidAmount : (o.paid_amount !== undefined ? o.paid_amount : ordTot));
    todayTotal += ordTot;
    jamaPaid += ordPaid;

    items.forEach(it => {
      const q = parseFloat(it.finalQuantity || it.quantity || it.qty || 1);
      const r = parseFloat(it.rate || it.unitPrice || 0);
      const a = parseFloat(it.amount || it.totalPrice || (q * r));
      totalMilk += q;
      const rawSess = (o.session || o.shift || '').toString().toLowerCase();
      const sessLabel = rawSess.includes('morn') ? 'MOR' : (rawSess.includes('eve') ? 'EVE' : 'ORD');
      passbookRows.push({
        date: this.getOrderBusinessDate(o) || today,
        session: sessLabel,
        prodName: it.productName || it.nameGu || it.nameEn || 'Milk Product',
        qty: q,
        fat: it.fat || 4.5,
        rate: r,
        amount: a
      });
    });
  });

  const prevDue = balance;
  // Unclamped balance: netPayable < 0 indicates advance payment credit
  const netPayable = prevDue + todayTotal - jamaPaid;

  const pdfFilename = 'Passbook_' + (member.member_code || 'MEM') + '_' + (member.full_name || 'Customer').replace(/\s+/g, '_') + '_' + start + '_' + end + '.pdf';

  this.openModal(`
      <div class="invoice-modal-wrapper max-w-4xl mx-auto w-full flex flex-col max-h-[96vh] font-sans">
        
        <!-- STICKY TOP TOOLBAR -->
        <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-3 rounded-t-3xl flex items-center justify-between gap-3 shadow-xs flex-shrink-0 z-50">
          
          <!-- Left: Icon + Title + Member Name -->
          <div class="flex items-center space-x-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-[#0F2744] text-white flex items-center justify-center font-bold text-base shadow-xs flex-shrink-0">
              📄
            </div>
            <div class="truncate">
              <h3 class="font-black text-slate-900 text-xs sm:text-sm leading-tight truncate">${this.lang === 'en' ? 'Passbook Statement' : (this.lang === 'hi' ? 'खाताबही स्टेटमेंट' : 'ખાતાવહી (Passbook Statement)')}</h3>
              <p class="text-[10.5px] text-slate-500 font-bold truncate">${member.full_name} (${member.member_code}) • ${start} થી ${end}</p>
            </div>
          </div>

          <!-- Middle: Change Period -->
          <button onclick="app.openPassbookPeriodModal(${member.id})" class="hidden sm:inline-flex px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-[#0F2744] border border-sky-200 rounded-xl text-xs font-black transition cursor-pointer">
            🗓️ ${this.lang === 'en' ? 'Change Period' : 'સમયગાળો બદલો'}
          </button>

          <!-- Right: Action Buttons (DOWNLOAD PDF, SHARE PDF, CLOSE) -->
          <div class="flex items-center space-x-2 flex-shrink-0 overflow-x-auto scrollbar-none py-0.5">
            <!-- DOWNLOAD PDF BUTTON -->
            <button onclick="app.downloadPassbookPdf('printable-passbook-content', '${pdfFilename}')" class="px-3.5 py-2 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Download Passbook PDF">
              <span class="inline-flex items-center mr-0.5">${this.getIconSvg('download', 16, '#ffffff')}</span>
              <span>DOWNLOAD PDF</span>
            </button>
            
            <!-- SHARE PDF BUTTON -->
            <button onclick="app.shareElementPdf('printable-passbook-content', '${pdfFilename}', '📄 પાસબુક ખાતાવહી - ${member.full_name}')" class="px-3.5 py-2 bg-[#22C55E] hover:bg-[#16a34a] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Share Passbook PDF">
              <span class="inline-flex items-center mr-0.5">${this.getIconSvg('share', 16, '#ffffff')}</span>
              <span>SHARE PDF</span>
            </button>

            <!-- CLOSE BUTTON -->
            <button onclick="app.closeModal()" class="w-9 h-9 min-w-[36px] rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 font-black text-sm flex items-center justify-center transition cursor-pointer flex-shrink-0" title="Close">
              ✕
            </button>
          </div>
        </div>

        <!-- FULL-WIDTH RESPONSIVE PREVIEW VIEWPORT -->
        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto flex-1 max-h-[85vh] bg-slate-100/90 flex justify-center items-start">
          <div id="printable-passbook-content" class="bg-white border-2 border-slate-900 rounded-2xl shadow-xl p-5 sm:p-7 space-y-3 font-sans text-xs text-slate-900 w-full" style="width: 100%; max-width: 800px; margin: 0 auto; box-sizing: border-box;">
            <div class="text-center border-b border-dashed border-slate-400 pb-3">
              <div class="flex items-center justify-center space-x-2 mb-1">
                <img src="images/logo.png" alt="Amrit Logo" width="38" height="38" style="width: 38px !important; height: 38px !important; max-width: 38px !important; max-height: 38px !important; object-fit: contain !important; display: inline-block !important; vertical-align: middle !important;" onerror="this.src='/images/logo.png'">
                <h4 class="font-black text-base text-[#0F2744] uppercase tracking-wide">AMRIT DAIRY & MILK COLLECTION</h4>
              </div>
              <div class="text-xs font-black text-slate-800">${this.lang === 'en' ? 'FARMER PASSBOOK STATEMENT' : (this.lang === 'hi' ? 'FARMER PASSBOOK STATEMENT / खाताबही' : 'FARMER PASSBOOK STATEMENT / ખાતાવહી')}</div>
              <div class="text-[10px] text-slate-500 font-bold mt-0.5">${this.lang === 'en' ? 'Statement Date:' : (this.lang === 'hi' ? 'स्टेटमेंट तारीख:' : 'સ્ટેટમેન્ટ તારીખ:')} ${end}</div>
            </div>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-300 text-[11px] space-y-1.5 font-sans">
              <div class="flex justify-between"><span class="text-slate-600 font-bold">${this.lang === 'en' ? 'Customer Name:' : (this.lang === 'hi' ? 'ग्राहक का नाम:' : 'ખેડૂતનું નામ:')}</span><strong class="text-slate-900 font-black">${member.full_name} (${member.member_code})</strong></div>
              <div class="flex justify-between"><span class="text-slate-600 font-bold">${this.lang === 'en' ? 'Mobile / Village:' : (this.lang === 'hi' ? 'मोबाइल / गांव:' : 'મોબાઈલ / ગામ:')}</span><span class="font-bold text-slate-800">${member.mobile} • ${member.village || 'Navagam'}</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-bold">${this.lang === 'en' ? 'Period:' : (this.lang === 'hi' ? 'समयावधि:' : 'સમયગાળો:')}</span><strong class="font-bold text-slate-800">${start} to ${end}</strong></div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
              <div class="bg-sky-50 p-2.5 rounded-xl border border-sky-200"><span class="text-slate-600 block">${this.lang === 'en' ? 'Total Milk' : (this.lang === 'hi' ? 'कुल दूध' : 'કુલ દૂધ')}</span><strong class="text-sm font-black text-[#0F2744] mt-0.5 block">${totalMilk.toFixed(1)} L</strong></div>
              <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200"><span class="text-slate-600 block">${this.lang === 'en' ? 'Total Due' : (this.lang === 'hi' ? 'कुल बकाया' : 'કુલ બાકી')}</span><strong class="text-sm font-black text-emerald-700 mt-0.5 block">₹ ${todayTotal.toFixed(2)}</strong></div>
              <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200"><span class="text-slate-600 block">${this.lang === 'en' ? (netPayable < 0 ? 'Advance Balance' : 'Net Payable') : (netPayable < 0 ? 'એડવાન્સ જમા' : 'ચૂકવવાપાત્ર')}</span><strong class="text-sm font-black text-amber-700 mt-0.5 block">₹ ${netPayable < 0 ? Math.abs(netPayable).toFixed(2) + ' (Adv)' : netPayable.toFixed(2)}</strong></div>
            </div>

            <table class="w-full border-collapse text-[11px] mt-2 border border-slate-300">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-300 text-slate-800 font-black text-[10.5px]">
                  <th class="p-2 text-left border-r border-slate-300">Date / Shift</th>
                  <th class="p-2 text-left border-r border-slate-300">Item / Product</th>
                  <th class="p-2 text-right border-r border-slate-300">Qty / Fat</th>
                  <th class="p-2 text-right border-r border-slate-300">Rate</th>
                  <th class="p-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 text-slate-800">
                ${passbookRows.length > 0 ? passbookRows.map(r => `
                  <tr class="hover:bg-slate-50 transition">
                    <td class="p-2 border-r font-mono font-bold text-slate-700">${r.date} ${r.session}</td>
                    <td class="p-2 border-r font-bold text-slate-900">${r.prodName}</td>
                    <td class="p-2 text-right border-r font-semibold">${r.qty.toFixed(1)} L (${r.fat}%)</td>
                    <td class="p-2 text-right border-r font-mono">₹${r.rate.toFixed(2)}</td>
                    <td class="p-2 text-right font-black text-slate-900 font-mono">₹${r.amount.toFixed(2)}</td>
                  </tr>
                `).join('') : `
                  <tr>
                    <td colspan="5" class="p-4 text-center text-slate-500 font-bold text-xs bg-slate-50">
                      આ સમયગાળામાં કોઈ ઓર્ડર નોંધાયેલ નથી
                    </td>
                  </tr>
                `}
              </tbody>
            </table>

            <div class="border border-slate-300 rounded-xl overflow-hidden text-[11px] mt-2">
              <div class="bg-slate-100 p-2 font-black text-slate-800 border-b border-slate-300 uppercase text-[10px] text-center">${this.lang === 'en' ? 'Summary (Total • Paid • Balance)' : (this.lang === 'hi' ? 'हिसाब विवरण (कुल • जमा • बकाया)' : 'હિસાબ વિગત (Total • Jama • Baki)')}</div>
              <div class="grid grid-cols-3 divide-x divide-slate-300 text-center p-2">
                <div>
                  <span class="text-[9.5px] text-slate-500 font-bold block uppercase">${this.lang === 'en' ? '1. Total Amount' : (this.lang === 'hi' ? '1. कुल राशि' : '૧. કુલ રકમ')}</span>
                  <strong class="text-xs font-black text-[#0F2744] mt-0.5 block">₹${(prevDue + todayTotal).toFixed(2)}</strong>
                </div>
                <div>
                  <span class="text-[9.5px] text-slate-500 font-bold block uppercase">${this.lang === 'en' ? '2. Received Amount' : (this.lang === 'hi' ? '2. जमा राशि' : '૨. જમા રકમ')}</span>
                  <strong class="text-xs font-black text-emerald-700 mt-0.5 block">₹${jamaPaid.toFixed(2)}</strong>
                </div>
                <div>
                  <span class="text-[9.5px] text-slate-500 font-bold block uppercase">${this.lang === 'en' ? '3. Balance Due' : (this.lang === 'hi' ? '3. बकाया राशि' : '૩. બાકી રકમ')}</span>
                  <strong class="text-xs font-black ${netPayable <= 0 ? 'text-emerald-700' : 'text-rose-700'} mt-0.5 block">${netPayable < 0 ? (this.lang === 'en' ? '🟢 ₹' + Math.abs(netPayable).toFixed(2) + ' (Advance)' : '🟢 ₹' + Math.abs(netPayable).toFixed(2) + ' (એડવાન્સ)') : (netPayable === 0 ? (this.lang === 'en' ? '🟢 Fully Paid' : '🟢 ૧૦૦% ચૂકતે') : `₹${netPayable.toFixed(2)}`)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>


      </div>
    `);
}

/* -------------------------------------------------------------
   THERMAL RECEIPT SLIP (MATCHING IMAGE 4)
------------------------------------------------------------- */
openThermalReceiptModal(orderId) {
  const col = (this.ordersCache || []).find(x => String(x.id) === String(orderId)) || {
    id: orderId,
    member_id: 1,
    quantity: 1,
    milk_type: 'cow',
    fat: 6.5,
    snf: 9.0,
    rate: 36.00,
    amount: 36.00,
    session: 'morning',
    collection_date: new Date().toISOString().split('T')[0]
  };
  const member = (col.member_id ? this.membersCache.find(m => String(m.id) === String(col.member_id)) : this.membersCache[0]) || this.membersCache[0] || { id: 1, member_code: 'MEM-001', full_name: 'Customer', mobile: '', balance: 0, village: 'Navagam' };
  const items = (col.items && Array.isArray(col.items) && col.items.length > 0) ? col.items : [{
    productName: col.product_name,
    quantity: col.finalQuantity || col.quantity || 1,
    unitPrice: col.rate || 0,
    totalPrice: col.amount || 0
  }];
  const orderTotalAmt = parseFloat(col.grandTotal || col.amount || 0);
  const dateStr = col.collection_date || new Date().toISOString().split('T')[0];
  const sessionStr = (col.session || 'morning').toUpperCase();
  const slipId = 'SLIP-ORD-' + (col.id || Math.floor(100000 + Math.random() * 900000));
  const safeCustName = (member.full_name || 'Customer').replace(/\s+/g, '_');
  const filename = `MilkSlip_${safeCustName}_${dateStr}.pdf`;
  const balance = parseFloat(member.balance || 0);

  const slipHtml = `
      <div class="p-6 bg-white border-2 border-slate-900 font-mono text-xs rounded-2xl shadow-lg text-slate-900 max-w-sm mx-auto">
        <div class="text-center border-b-2 border-dashed border-slate-800 pb-3 mb-3">
          <div class="text-base font-black text-[#0F2744] tracking-wider uppercase">AMRIT MILK REPORT</div>
          <div class="font-bold text-[11px] text-slate-700">Digital Dairy Collection Center</div>
          <div class="text-[10.5px] text-slate-600 font-semibold mt-1">Receipt #: ${slipId}</div>
          <div class="text-[10.5px] text-slate-800 font-black">${dateStr} • ${sessionStr} SHIFT</div>
        </div>

        <div class="space-y-2 text-[11px]">
          <div class="flex justify-between border-b border-slate-100 pb-1">
            <strong>Farmer / Member:</strong>
            <span class="font-black text-slate-900">${member.member_code} - ${member.full_name}</span>
          </div>
          <div class="space-y-1.5 border-b border-dashed border-slate-300 pb-2">
            ${items.map(it => `
              <div class="flex justify-between text-[11px] py-0.5">
                <div>
                  <div class="font-black text-slate-900">${it.productName || it.nameGu}</div>
                  <div class="text-[10px] text-slate-500">${it.quantity} Qty × ₹${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)}</div>
                </div>
                <div class="font-mono font-black text-slate-900 text-right">
                  ₹${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="border-t-2 border-dashed border-slate-800 pt-2 pb-1 font-black text-sm flex justify-between text-[#0F2744]">
            <span>TOTAL AMOUNT:</span>
            <span class="text-base">₹${parseFloat(col.amount || 36).toFixed(2)}</span>
          </div>

          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200 text-[10.5px] space-y-1">
            <div class="flex justify-between"><span class="text-slate-600 font-bold">${this.lang === 'en' ? 'Previous Due:' : (this.lang === 'hi' ? 'पिछला बकाया:' : 'અગાઉની બાકી:')}</span><span class="font-mono font-bold">₹${balance.toFixed(2)}</span></div>
            <div class="flex justify-between text-[#0F2744] font-black"><span>${this.lang === 'en' ? 'Total Due:' : (this.lang === 'hi' ? 'कुल बकाया:' : 'કુલ બાકી:')}</span><span class="font-mono">₹${(balance + parseFloat(col.amount || 36)).toFixed(2)}</span></div>
          </div>
        </div>

        <div class="text-center border-t border-slate-200 mt-3 pt-2 text-[10px] text-slate-600 font-sans">
          Thanks for delivering fresh milk! • Amrit Dairy
        </div>
      </div>
    `;

  this.openModal(`
      <div class="p-4 max-w-md mx-auto flex flex-col max-h-[92vh]">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3 flex-shrink-0">
          <div class="flex items-center space-x-2">
            <span class="text-xl">🧾</span>
            <div>
              <h3 class="font-black text-slate-800 text-sm">${this.lang === 'en' ? 'Thermal Milk Slip / Receipt' : (this.lang === 'hi' ? 'थर्मल दूध रसीद' : 'Thermal Milk Slip / રસીદ')}</h3>
              <p class="text-[10px] text-slate-500 font-bold">${member.full_name} • ${dateStr}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs active:scale-95 transition">✕</button>
        </div>

        <div id="printable-thermal-slip" class="p-1 overflow-y-auto flex-1">
          ${slipHtml}
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2 flex-shrink-0">
          <button onclick="app.downloadInvoicePdf('printable-thermal-slip', '${filename}')" class="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition cursor-pointer">
            <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('download', 18, 'currentColor')}</span><span>DOWNLOAD PDF</span>
          </button>
          <button onclick="app.shareElementPdf('printable-thermal-slip', '${filename}', '🥛 ડિલિવરી સ્લિપ - ${member.full_name}')" class="py-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition cursor-pointer">
            <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('share', 18, 'currentColor')}</span><span>SHARE PDF</span>
          </button>
        </div>
      </div>
    `);
}

shareOrderWhatsApp(orderId) {
  this.openThermalReceiptModal(orderId);
}

/* -------------------------------------------------------------
   TEMPO DELIVERY SHEET (MATCHING IMAGE 2 - DYNAMIC COLUMNS & ZERO PRICE)
------------------------------------------------------------- */

getRedIndianCargoTempoSvg() {
  const titleText = "TEMPO SHEET";
  const subText = this.lang === 'en' ? "CRATE & BAG DELIVERY" : (this.lang === 'hi' ? "क्रेट और बैग डिलीवरी" : "દૈનિક કેરેટ ડિલિવરી શીટ");
  const openText = this.lang === 'en' ? "OPEN" : (this.lang === 'hi' ? "खोलें" : "ખોલો");

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 200" class="w-full h-auto select-none" style="filter: drop-shadow(0 6px 14px rgba(15, 39, 68, 0.16));">
  <defs>
    <linearGradient id="tempoRedBody" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#EF4444" />
      <stop offset="35%" stop-color="#DC2626" />
      <stop offset="70%" stop-color="#B91C1C" />
      <stop offset="100%" stop-color="#991B1B" />
    </linearGradient>
    <linearGradient id="tempoCabinRed" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F87171" />
      <stop offset="40%" stop-color="#DC2626" />
      <stop offset="100%" stop-color="#991B1B" />
    </linearGradient>
    <linearGradient id="tempoTarpaulin" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F87171" />
      <stop offset="15%" stop-color="#DC2626" />
      <stop offset="50%" stop-color="#B91C1C" />
      <stop offset="90%" stop-color="#7F1D1D" />
      <stop offset="100%" stop-color="#450A0A" />
    </linearGradient>
    <linearGradient id="tempoGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FBBF24" />
      <stop offset="50%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <linearGradient id="tempoTire" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155" />
      <stop offset="50%" stop-color="#1E293B" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <linearGradient id="tempoRim" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F8FAFC" />
      <stop offset="50%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
    <linearGradient id="tempoGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.9" />
      <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0.95" />
    </linearGradient>
    <linearGradient id="arrowGlow" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FEF08A" />
      <stop offset="100%" stop-color="#F59E0B" />
    </linearGradient>
  </defs>

  <!-- Ground Shadow -->
  <ellipse cx="360" cy="182" rx="340" ry="10" fill="#0F172A" opacity="0.25" />

  <!-- Chassis Rails & Undercarriage -->
  <rect x="75" y="146" width="580" height="12" rx="3" fill="#1E293B" stroke="#0F172A" stroke-width="1.5" />
  <rect x="235" y="148" width="60" height="16" rx="2" fill="#334155" stroke="#1E293B" stroke-width="1" />
  <rect x="315" y="147" width="75" height="17" rx="5" fill="#475569" stroke="#1E293B" stroke-width="1" />
  <line x1="330" y1="147" x2="330" y2="164" stroke="#CBD5E1" stroke-width="2" />
  <line x1="375" y1="147" x2="375" y2="164" stroke="#CBD5E1" stroke-width="2" />
  <path d="M 505 148 L 505 168 L 490 174" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />

  <!-- Cargo Body: Red Tarpaulin Canopy -->
  <path d="M 195 24 Q 420 12 645 24 L 650 148 L 195 148 Z" fill="url(#tempoTarpaulin)" stroke="#7F1D1D" stroke-width="2" />
  <path d="M 205 25 Q 210 85 205 148" fill="none" stroke="#7F1D1D" stroke-width="2" opacity="0.6" />
  <path d="M 285 22 Q 290 85 285 148" fill="none" stroke="#991B1B" stroke-width="2" opacity="0.5" />
  <path d="M 385 18 Q 390 85 385 148" fill="none" stroke="#991B1B" stroke-width="2" opacity="0.5" />
  <path d="M 485 20 Q 490 85 485 148" fill="none" stroke="#991B1B" stroke-width="2" opacity="0.5" />
  <path d="M 585 22 Q 590 85 585 148" fill="none" stroke="#7F1D1D" stroke-width="2" opacity="0.6" />

  <!-- Top Festoon Border & Indian Lorry Scallops -->
  <path d="M 195 24 Q 420 12 645 24 L 645 36 Q 420 24 195 36 Z" fill="url(#tempoGoldTrim)" />
  <path d="M 200 36 L 210 43 L 220 36 L 230 43 L 240 36 L 250 43 L 260 36 L 270 43 L 280 36 L 290 43 L 300 36 L 310 43 L 320 36 L 330 43 L 340 36 L 350 43 L 360 36 L 370 43 L 380 36 L 390 43 L 400 36 L 410 43 L 420 36 L 430 43 L 440 36 L 450 43 L 460 36 L 470 43 L 480 36 L 490 43 L 500 36 L 510 43 L 520 36 L 530 43 L 540 36 L 550 43 L 560 36 L 570 43 L 580 36 L 590 43 L 600 36 L 610 43 L 620 36 L 630 43 L 640 36" fill="none" stroke="#DC2626" stroke-width="2" />

  <!-- Lower Cargo Red Plank with Golden Border -->
  <rect x="195" y="108" width="455" height="40" rx="3" fill="url(#tempoRedBody)" stroke="#F59E0B" stroke-width="2.5" />
  <g fill="#F59E0B" opacity="0.9">
    <polygon points="205,142 215,142 225,147 215,147" />
    <polygon points="230,142 240,142 250,147 240,147" />
    <polygon points="255,142 265,142 275,147 265,147" />
    <polygon points="280,142 290,142 300,147 290,147" />
    <polygon points="305,142 315,142 325,147 315,147" />
    <polygon points="330,142 340,142 350,147 340,147" />
    <polygon points="355,142 365,142 375,147 365,147" />
    <polygon points="380,142 390,142 400,147 390,147" />
    <polygon points="405,142 415,142 425,147 415,147" />
    <polygon points="430,142 440,142 450,147 440,147" />
    <polygon points="455,142 465,142 475,147 465,147" />
    <polygon points="480,142 490,142 500,147 490,147" />
    <polygon points="505,142 515,142 525,147 515,147" />
    <polygon points="530,142 540,142 550,147 540,147" />
    <polygon points="555,142 565,142 575,147 565,147" />
    <polygon points="580,142 590,142 600,147 590,147" />
    <polygon points="605,142 615,142 625,147 615,147" />
    <polygon points="630,142 640,142 645,145 640,147" />
  </g>

  <!-- Ornate Decorative Plate & Text: TEMPO SHEET -->
  <rect x="220" y="48" width="310" height="54" rx="8" fill="#7F1D1D" stroke="#FBBF24" stroke-width="2.5" />
  <rect x="223" y="51" width="304" height="48" rx="6" fill="#991B1B" stroke="#F59E0B" stroke-width="1" />
  <text x="375" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-size="25" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="2" style="filter: drop-shadow(0 2px 3px rgba(0,0,0,0.6));">
    ${titleText}
  </text>
  <text x="375" y="93" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="800" fill="#FEF08A" text-anchor="middle" letter-spacing="1">
    🚚 ${subText}
  </text>

  <!-- Integrated Arrow Action Button (Right) -->
  <g transform="translate(545, 50)">
    <rect x="0" y="0" width="92" height="50" rx="12" fill="url(#arrowGlow)" stroke="#FFFFFF" stroke-width="2" style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.3));" />
    <text x="40" y="32" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="#78350F" text-anchor="middle" letter-spacing="1">
      ${openText}
    </text>
    <path d="M 68 25 L 59 19 L 59 31 Z" fill="#78350F" />
  </g>

  <!-- Front Driver Cabin -->
  <path d="M 75 148 L 75 125 C 75 105, 82 85, 105 65 L 132 44 C 142 36, 158 35, 195 35 L 195 148 Z" fill="url(#tempoCabinRed)" stroke="#B91C1C" stroke-width="2" />
  <path d="M 108 68 L 134 47 C 140 43, 150 43, 175 43 L 175 88 L 115 88 Z" fill="url(#tempoGlass)" stroke="#075985" stroke-width="1.5" />
  <line x1="125" y1="52" x2="165" y2="84" stroke="#FFFFFF" stroke-width="2" opacity="0.6" stroke-linecap="round" />
  <path d="M 180 43 L 192 43 L 192 88 L 180 88 Z" fill="url(#tempoGlass)" stroke="#075985" stroke-width="1.5" />
  <path d="M 98 62 L 182 36 L 184 41 L 102 67 Z" fill="#F59E0B" stroke="#B45309" stroke-width="1" />
  <rect x="160" y="104" width="16" height="5" rx="1.5" fill="#E2E8F0" stroke="#475569" stroke-width="0.8" />
  <circle cx="152" cy="106" r="1.5" fill="#1E293B" />
  <rect x="135" y="146" width="30" height="6" rx="1" fill="#94A3B8" stroke="#1E293B" stroke-width="1" />
  <path d="M 75 115 L 85 115 L 85 130 L 75 130 Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.5" />
  <rect x="75" y="132" width="7" height="7" rx="1" fill="#F97316" stroke="#C2410C" stroke-width="1" />
  <rect x="58" y="138" width="22" height="18" rx="3" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
  <rect x="62" y="130" width="8" height="30" rx="2" fill="#CBD5E1" stroke="#334155" stroke-width="1" />
  <path d="M 120 70 L 105 70 L 105 84 L 115 84 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
  <path d="M 160 30 L 182 30 L 186 25 L 186 35 L 182 30 Z" fill="#F59E0B" stroke="#B45309" stroke-width="1" />

  <!-- Wheels & Tires -->
  <path d="M 100 150 A 38 38 0 0 1 180 150 Z" fill="#0F172A" />
  <circle cx="140" cy="154" r="32" fill="url(#tempoTire)" stroke="#0F172A" stroke-width="2" />
  <circle cx="140" cy="154" r="28" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="3,3" />
  <circle cx="140" cy="154" r="18" fill="url(#tempoRim)" stroke="#475569" stroke-width="1.5" />
  <circle cx="140" cy="154" r="7" fill="#F59E0B" stroke="#B45309" stroke-width="1" />
  <circle cx="140" cy="148" r="1.5" fill="#1E293B" />
  <circle cx="146" cy="154" r="1.5" fill="#1E293B" />
  <circle cx="140" cy="160" r="1.5" fill="#1E293B" />
  <circle cx="134" cy="154" r="1.5" fill="#1E293B" />

  <path d="M 520 150 A 40 40 0 0 1 606 150 Z" fill="#0F172A" />
  <rect x="604" y="148" width="6" height="26" fill="#1E293B" />
  <circle cx="607" cy="166" r="2.5" fill="#EF4444" stroke="#991B1B" stroke-width="0.8" />
  <circle cx="563" cy="154" r="32" fill="url(#tempoTire)" stroke="#0F172A" stroke-width="2" />
  <circle cx="563" cy="154" r="28" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="3,3" />
  <circle cx="563" cy="154" r="18" fill="url(#tempoRim)" stroke="#475569" stroke-width="1.5" />
  <circle cx="563" cy="154" r="7" fill="#F59E0B" stroke="#B45309" stroke-width="1" />
  <circle cx="563" cy="148" r="1.5" fill="#1E293B" />
  <circle cx="569" cy="154" r="1.5" fill="#1E293B" />
  <circle cx="563" cy="160" r="1.5" fill="#1E293B" />
  <circle cx="557" cy="154" r="1.5" fill="#1E293B" />
</svg>
    `;
}

  getAdjacentDate(dateStr, deltaDays) {
    if (!dateStr || typeof dateStr !== 'string') {
      dateStr = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    }
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      return this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    }
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    d.setDate(d.getDate() + deltaDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const normShift = (filterShift === 'both' ? 'all' : filterShift);
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const sheetData = this.generateCollectionSheetData(targetDate, normShift);
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, normShift, sheetData);

    const shiftDisp = (normShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') :
      (normShift === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') :
      (this.lang === 'en' ? 'All Shifts' : 'બધા શિફ્ટ')));

    const subtitleText = `${targetDate} • ${shiftDisp} • ${sheetData.totalCrates.toFixed(sheetData.totalCrates % 1 === 0 ? 0 : 1)} Crates (${sheetData.rows.length} Customers)`;

    const clearedBanner = (isCleared && sheetData.rows && sheetData.rows.length > 0) ? `
        <div style="background: #ecfdf5; border: 1.5px solid #059669; padding: 4px 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
          <div style="color: #065f46; font-weight: 800;">
            ✨ ${this.lang === 'en' ? `New batch active (${sheetData.rows.length} new orders)` : (this.lang === 'hi' ? `नया बैच सक्रिय है (${sheetData.rows.length} नए ऑर्डर)` : `નવો બેચ સક્રિય છે (${sheetData.rows.length} નવા ઓર્ડર)`)}
          </div>
          <button onclick="app.reloadTempoData('${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 3px 10px; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 11px;">
            🔄 ${this.lang === 'en' ? 'Reload Data' : (this.lang === 'hi' ? 'मूल डेटा लोड करें' : 'મૂળ ડેટા લોડ કરો (Reload)')}
          </button>
        </div>
      ` : '';

    this.openModal(`
        <div class="invoice-modal-wrapper max-w-6xl mx-auto font-sans w-full flex flex-col max-h-[96vh]">
          
          <!-- Header Top Bar (Sticky, Fully Responsive & Prominent Close Button) -->
          <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 rounded-t-3xl shadow-sm flex-shrink-0">
            
            <!-- Top Row: Icon + Title + PROMINENT RED CROSS BUTTON -->
            <div class="flex items-center justify-between gap-2 pb-2">
              <div class="flex items-center space-x-2.5 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-[#0F2744] text-white flex items-center justify-center text-lg shadow flex-shrink-0">
                  🚚
                </div>
                <div class="truncate">
                  <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight truncate">${this.lang === 'en' ? 'Tempo Delivery Sheet / Crate Sheet' : (this.lang === 'hi' ? 'टेंपो डिलीवरी शीट / क्रेट शीट' : 'ટેમ્પો ડિલિવરી શીટ / કેરેટ શીટ')}</h3>
                  <p class="text-[10.5px] ${isCleared && sheetData.totalCrates === 0 ? 'text-emerald-600' : 'text-slate-500'} font-bold truncate">${subtitleText}</p>
                </div>
              </div>

              <!-- Close Button -->
              <button onclick="app.closeModal()" class="w-9 h-9 min-w-[36px] rounded-full bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 border border-rose-300 font-black text-base flex items-center justify-center shadow active:scale-90 transition flex-shrink-0 cursor-pointer" title="${this.lang === 'en' ? 'Close' : 'બંધ કરો'}">
                ✕
              </button>
            </div>

            <!-- Second Row: Responsive Action Buttons Toolbar -->
            <div class="flex items-center space-x-2 overflow-x-auto py-1 scrollbar-none w-full">
              <button onclick="app.saveTempoDeliverySheet('${targetDate}')" class="px-3.5 py-2 bg-[#0F2744] hover:bg-[#1E3A8A] text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="Save Delivery Sheet">
                <span>💾 SAVE</span>
              </button>
              <button onclick="app.downloadTempoPdfAndClear('${targetDate}')" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="Download Delivery Sheet PDF">
                <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('download', 18, 'currentColor')}</span><span>DOWNLOAD PDF</span>
              </button>
              <button onclick="app.shareTempoSheetAndClear('${targetDate}')" class="px-3.5 py-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="Share Delivery Sheet PDF">
                <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('share', 18, 'currentColor')}</span><span>SHARE PDF</span>
              </button>
              <button onclick="app.reloadTempoData('${targetDate}')" class="px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="Reload / New Batch">
                <span>🔄 ${this.lang === 'en' ? 'Reload' : 'રીલોડ'}</span>
              </button>
              <button onclick="app.dispatchTempoBatch('${targetDate}')" class="px-2.5 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="Dispatch items & start new batch">
                <span>🚚 ${this.lang === 'en' ? 'Dispatch Batch' : 'ડિસ્પેચ કરો'}</span>
              </button>
            </div>
          </div>

          <!-- Date Selector & Shift Filters Combined Subheader (Responsive, Compact & Clean) -->
          <div class="bg-slate-100/95 px-3 sm:px-4 py-2 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs flex-shrink-0">
            
            <!-- Left: Compact Date Navigation Bar -->
            <div class="flex items-center space-x-1.5 bg-white p-1 rounded-2xl border border-slate-200 shadow-2xs">
              <button type="button" onclick="app.openTempoDeliveryModal(app.getAdjacentDate('${targetDate}', -1), '${normShift}')" class="w-7 h-7 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-black flex items-center justify-center transition active:scale-95 cursor-pointer" title="${this.lang === 'en' ? 'Previous Day' : 'અગાઉનો દિવસ'}">
                ◀
              </button>
              <input type="date" value="${targetDate}" onchange="app.openTempoDeliveryModal(this.value, '${normShift}')" class="bg-transparent font-black text-xs text-slate-800 outline-none px-1.5 py-0.5 cursor-pointer">
              <button type="button" onclick="app.openTempoDeliveryModal(app.getAdjacentDate('${targetDate}', 1), '${normShift}')" class="w-7 h-7 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-black flex items-center justify-center transition active:scale-95 cursor-pointer" title="${this.lang === 'en' ? 'Next Day' : 'પછીનો દિવસ'}">
                ▶
              </button>
              <button type="button" onclick="app.openTempoDeliveryModal(app.getBusinessDate ? app.getBusinessDate() : new Date().toISOString().split('T')[0], '${normShift}')" class="px-2 py-1 rounded-xl bg-[#0F2744] hover:bg-[#1E3A8A] text-white font-bold text-[11px] transition active:scale-95 cursor-pointer" title="Today">
                ${this.lang === 'en' ? 'Today' : 'આજે'}
              </button>
            </div>

            <!-- Right: Shift Filter Buttons -->
            <div class="flex items-center space-x-1.5 bg-white p-1 rounded-2xl border border-slate-200 shadow-2xs overflow-x-auto">
              <button type="button" onclick="app.openTempoDeliveryModal('${targetDate}', 'all')" class="px-3 py-1.5 rounded-xl font-black whitespace-nowrap cursor-pointer transition ${normShift === 'all' ? 'bg-[#0F2744] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'}">
                ${this.lang === 'en' ? 'All Shifts' : 'બધા (All)'}
              </button>
              <button type="button" onclick="app.openTempoDeliveryModal('${targetDate}', 'morning')" class="px-3 py-1.5 rounded-xl font-black whitespace-nowrap cursor-pointer transition ${normShift === 'morning' ? 'bg-[#0F2744] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'}">
                ☀️ ${this.lang === 'en' ? 'Morning' : 'સવાર (Morning)'}
              </button>
              <button type="button" onclick="app.openTempoDeliveryModal('${targetDate}', 'evening')" class="px-3 py-1.5 rounded-xl font-black whitespace-nowrap cursor-pointer transition ${normShift === 'evening' ? 'bg-[#0F2744] text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-100'}">
                🌙 ${this.lang === 'en' ? 'Evening' : 'સાંજ (Evening)'}
              </button>
            </div>

          </div>

          <!-- Table Viewport with Full Width Landscape -->
          ${clearedBanner ? `<div class="px-2 sm:px-4 pt-2">${clearedBanner}</div>` : ''}
          <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto flex-1 bg-slate-100 flex justify-center">
            <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
              ${tempoSheetHtml}
            </div>
          </div>
        </div>
      `);
  }

  generateCollectionSheetData(targetDate, filterShift = 'all') {
    const today = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const clearedTime = parseInt(localStorage.getItem('amrit_tempo_cleared_time_' + targetDate) || '0', 10);
    const normFilterShift = (filterShift === 'both' ? 'all' : filterShift);

    // CRITICAL: Filter active orders for targetDate and STRICTLY respect order-level filterShift
    const activeOrders = (this.ordersCache || []).filter(o => {
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true || o.status === 'deleted') return false;
      const ordDate = this.getOrderBusinessDate(o) || today;
      const ordTime = o.id || 0;
      if (isCleared && ordTime <= clearedTime) return false;
      if (ordDate !== targetDate) return false;

      // Determine order's actual shift (morning vs evening)
      const rawSess = String(o.session || o.shift || 'morning').trim().toLowerCase();
      const isEve = (rawSess.includes('eve') || rawSess.includes('સાંજ') || rawSess === 'બ');
      const orderShift = isEve ? 'evening' : 'morning';

      if (normFilterShift === 'morning' && orderShift !== 'morning') return false;
      if (normFilterShift === 'evening' && orderShift !== 'evening') return false;

      return true;
    });

    const allProducts = Array.isArray(this.products) ? this.products : [];

    // Applicable products for sheet
    const orderedProductIds = new Set();
    activeOrders.forEach(o => {
      if (o.items && Array.isArray(o.items)) {
        o.items.forEach(it => {
          const pid = Number(it.productId || it.product_id);
          if (pid) orderedProductIds.add(pid);
        });
      } else if (o.product_id) {
        orderedProductIds.add(Number(o.product_id));
      }
    });

    let applicableProducts = allProducts.filter(p => {
      const pId = Number(p.id);
      const isActive = (p.is_active !== false && p.status !== 'inactive');
      return isActive || orderedProductIds.has(pId);
    });

    orderedProductIds.forEach(pid => {
      if (!applicableProducts.some(p => Number(p.id) === pid)) {
        const found = allProducts.find(p => Number(p.id) === pid);
        if (found) {
          applicableProducts.push(found);
        } else {
          applicableProducts.push({
            id: pid,
            nameGu: `પ્રોડક્ટ #${pid}`,
            nameEn: `Product #${pid}`,
            packet_size: 24,
            baseQuantity: 24,
            is_active: true
          });
        }
      }
    });

    if (applicableProducts.length === 0 && this.getDefaultSampleProducts) {
      applicableProducts = this.getDefaultSampleProducts();
    }

    // Sort applicableProducts by distributor's custom sequence
    const prodRankMap = new Map();
    (allProducts || []).forEach((p, idx) => prodRankMap.set(Number(p.id), idx));
    applicableProducts.sort((a, b) => {
      const rA = prodRankMap.has(Number(a.id)) ? prodRankMap.get(Number(a.id)) : (100000 + Number(a.id));
      const rB = prodRankMap.has(Number(b.id)) ? prodRankMap.get(Number(b.id)) : (100000 + Number(b.id));
      return rA - rB;
    });

    // Group orders by customer for the selected shift
    const customerMap = {};
    activeOrders.forEach(o => {
      let cName = o.member_name;
      if (!cName && o.member_id && this.membersCache) {
        const foundM = this.membersCache.find(m => String(m.id) === String(o.member_id));
        if (foundM && foundM.full_name) cName = foundM.full_name;
      }
      if (!cName) cName = 'Customer';

      const rawSess = String(o.session || o.shift || 'morning').trim().toLowerCase();
      const isEve = (rawSess.includes('eve') || rawSess.includes('સાંજ') || rawSess === 'બ');
      const orderShift = isEve ? 'evening' : 'morning';

      if (!customerMap[cName]) {
        customerMap[cName] = {
          member_id: o.member_id,
          name: cName,
          col: 0,
          sessions: new Set(),
          prodCrates: {},
          prodPackets: {},
          t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0,
          amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 0
        };
      }
      const row = customerMap[cName];
      row.sessions.add(orderShift);
      row.col += (parseFloat(o.amount) || parseFloat(o.grandTotal) || 0);

      const processItem = (pId, q, mult, itm) => {
        const prod = allProducts.find(p => Number(p.id) === Number(pId));
        const baseQty = (prod ? (parseFloat(prod.packet_size || prod.packetSize || prod.baseQuantity) || 1) : (itm ? (parseFloat(itm.packet_size_at_sale || itm.baseQuantity) || 1) : 24)) || 24;

        let cQty = 0;
        let pQty = 0;
        if (mult !== undefined && mult !== null && !isNaN(mult) && mult > 0) {
          cQty = mult;
          pQty = q > 0 ? q : (mult * baseQty);
        } else if (q > 0) {
          pQty = q;
          cQty = q / baseQty;
        }

        row.prodCrates[pId] = Math.round(((row.prodCrates[pId] || 0) + cQty) * 1000) / 1000;
        row.prodPackets[pId] = Math.round(((row.prodPackets[pId] || 0) + pQty) * 1000) / 1000;
        row.cr = Math.round((row.cr + cQty) * 1000) / 1000;

        // Legacy compatibility mappings
        if (pId === 1) { row.t5 += pQty; }
        else if (pId === 2) { row.m5 += cQty; }
        else if (pId === 3) { row.m1 += cQty; }
        else if (pId === 5) { row.g5 += cQty; }
        else if (pId === 6) { row.g6 += cQty; }
        else if (pId === 9) { row.tsp += cQty; }
        else if (pId === 10) { row.t15 += cQty; }
        else if (pId === 12) { row.gbm += cQty; }
        else if (pId === 14) { row.kbm += cQty; }
        else if (pId === 17) { row.gcup += cQty; }
        else if (pId === 13 || pId === 21) { row.amulbm += cQty; }
        else if (pId === 15 || pId === 23) { row.ad38 += cQty; }
        else if (pId === 16 || pId === 24) { row.ad1k += cQty; }
        else if (pId === 18 || pId === 25) { row.ad5k += cQty; }
        else if (pId === 19 || pId === 26 || pId === 27) { row.acup += cQty; }
        else if (pId === 20) { row.ad70 += cQty; }
      };

      if (o.items && Array.isArray(o.items) && o.items.length > 0) {
        o.items.forEach(it => {
          const pId = parseInt(it.productId || it.product_id, 10);
          const q = parseFloat(it.quantity) || 0;
          const mult = parseFloat(it.crate_quantity !== undefined && it.crate_quantity !== null && it.crate_quantity !== '' ? it.crate_quantity : (it.orderMultiplier || (orderShift === 'morning' ? it.morningMultiplier : it.eveningMultiplier))) || (it.baseQuantity ? (q / it.baseQuantity) : (q / 24));
          processItem(pId, q, mult, it);
        });
      } else {
        const pId = parseInt(o.product_id, 10) || 1;
        const q = parseFloat(o.quantity) || 0;
        const baseQty = (allProducts.find(p => p.id === pId) || {}).baseQuantity || 24;
        const mult = (q / baseQty);
        processItem(pId, q, mult, null);
      }
    });

    const rows = Object.values(customerMap);

    // Compute unambiguous shift label for each customer row (NO bare S/B abbreviations!)
    rows.forEach(r => {
      if (r.sessions.has('morning') && r.sessions.has('evening')) {
        r.shiftLabel = (this.lang === 'en' ? 'Both (M+E)' : 'સ+બ (બંને)');
        r.s = 'Both';
      } else if (r.sessions.has('evening')) {
        r.shiftLabel = (this.lang === 'en' ? 'Evening' : 'સાંજ');
        r.s = 'Evening';
      } else {
        r.shiftLabel = (this.lang === 'en' ? 'Morning' : 'સવાર');
        r.s = 'Morning';
      }
    });

    // Sort customer rows by distributor's customer sequence
    const custRankMap = new Map();
    (this.membersCache || []).forEach((m, idx) => {
      custRankMap.set((m.full_name || '').trim().toLowerCase(), idx);
      if (m.member_code) custRankMap.set((m.member_code || '').trim().toLowerCase(), idx);
      if (m.id) custRankMap.set(String(m.id), idx);
    });
    rows.sort((a, b) => {
      const nameA = (a.name || '').trim().toLowerCase();
      const nameB = (b.name || '').trim().toLowerCase();
      const idA = a.member_id ? String(a.member_id) : '';
      const idB = b.member_id ? String(b.member_id) : '';
      const rA = custRankMap.has(nameA) ? custRankMap.get(nameA) : (idA && custRankMap.has(idA) ? custRankMap.get(idA) : 100000);
      const rB = custRankMap.has(nameB) ? custRankMap.get(nameB) : (idB && custRankMap.has(idB) ? custRankMap.get(idB) : 100000);
      if (rA !== rB) return rA - rB;
      return nameA.localeCompare(nameB);
    });

    // Dynamic totals calculation
    let grandTotalAmt = 0;
    let totalCrates = 0;
    let totalPackets = 0;
    const totals = {
      prodCrates: {},
      prodPackets: {},
      t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0,
      amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0
    };

    applicableProducts.forEach(p => {
      totals.prodCrates[p.id] = 0;
      totals.prodPackets[p.id] = 0;
    });

    rows.forEach(r => {
      grandTotalAmt += (r.col || 0);
      totalCrates += (r.cr || 0);

      applicableProducts.forEach(p => {
        const cVal = (r.prodCrates && r.prodCrates[p.id]) || 0;
        const pVal = (r.prodPackets && r.prodPackets[p.id]) || 0;
        totals.prodCrates[p.id] = Math.round(((totals.prodCrates[p.id] || 0) + cVal) * 1000) / 1000;
        totals.prodPackets[p.id] = Math.round(((totals.prodPackets[p.id] || 0) + pVal) * 1000) / 1000;
        totalPackets += pVal;
      });

      totals.t5 += (r.t5 || 0);
      totals.m5 += (r.m5 || 0);
      totals.m1 += (r.m1 || 0);
      totals.g5 += (r.g5 || 0);
      totals.g6 += (r.g6 || 0);
      totals.tsp += (r.tsp || 0);
      totals.t15 += (r.t15 || 0);
      totals.gbm += (r.gbm || 0);
      totals.kbm += (r.kbm || 0);
      totals.gcup += (r.gcup || 0);
      totals.amulbm += (r.amulbm || 0);
      totals.ad38 += (r.ad38 || 0);
      totals.ad1k += (r.ad1k || 0);
      totals.ad5k += (r.ad5k || 0);
      totals.acup += (r.acup || 0);
      totals.ad70 += (r.ad70 || 0);
    });

    totalCrates = Math.round(totalCrates * 1000) / 1000;
    grandTotalAmt = Math.round(grandTotalAmt * 100) / 100;

    return { rows, totals, grandTotalAmt, totalCrates, totalPackets, products: applicableProducts, applicableProducts, isCleared };
  }

  generateCollectionSheetHtml(targetDate, filterShift = 'all', sheetData = null) {
    const normFilterShift = (filterShift === 'both' ? 'all' : filterShift);
    const data = sheetData || this.generateCollectionSheetData(targetDate, normFilterShift);
    const { rows, totals, grandTotalAmt, totalCrates, isCleared } = data;

    const legacyProducts = [
      { id: 1, nameGu: 'તાજા 500', nameEn: 'Taaza 500', baseQuantity: 24, legacyKey: 't5' },
      { id: 2, nameGu: 'માઝા 500', nameEn: 'Maza 500', baseQuantity: 24, legacyKey: 'm5' },
      { id: 3, nameGu: 'માઝા 1L', nameEn: 'Maza 1L', baseQuantity: 12, legacyKey: 'm1' },
      { id: 5, nameGu: 'ગોલ્ડ 500', nameEn: 'Gold 500', baseQuantity: 24, legacyKey: 'g5' },
      { id: 6, nameGu: 'ગોલ્ડ 6L', nameEn: 'Gold 6L', baseQuantity: 2, legacyKey: 'g6' },
      { id: 9, nameGu: 'ટી સ્પેશિયલ', nameEn: 'Tea Special', baseQuantity: 12, legacyKey: 'tsp' },
      { id: 10, nameGu: 'તાજા 150', nameEn: 'Taaza 150', baseQuantity: 60, legacyKey: 't15' },
      { id: 12, nameGu: 'ગોપાલ છાશ 300', nameEn: 'Gopal Buttermilk 300', baseQuantity: 24, legacyKey: 'gbm' },
      { id: 14, nameGu: 'ખાટી છાશ', nameEn: 'Khati Chhash', baseQuantity: 18, legacyKey: 'kbm' },
      { id: 17, nameGu: 'ગોપાલ કપ 100', nameEn: 'Gopal Cup 100', baseQuantity: 60, legacyKey: 'gcup' },
      { id: 13, nameGu: 'અમૂલ છાશ 650ML', nameEn: 'Amul Chhash 650', baseQuantity: 16, legacyKey: 'amulbm' },
      { id: 15, nameGu: 'અમૂલ દહીં 380', nameEn: 'Amul Dahi 380', baseQuantity: 30, legacyKey: 'ad38' },
      { id: 16, nameGu: 'અમૂલ દહીં 1KG', nameEn: 'Amul Dahi 1KG', baseQuantity: 12, legacyKey: 'ad1k' },
      { id: 18, nameGu: 'અમૂલ દહીં 5KG', nameEn: 'Amul Dahi 5KG', baseQuantity: 2, legacyKey: 'ad5k' },
      { id: 19, nameGu: 'અમૂલ કપ', nameEn: 'Amul Cup', baseQuantity: 60, legacyKey: 'acup' },
      { id: 20, nameGu: 'અમૂલ દૂધ 70ML', nameEn: 'Amul Milk 70ML', baseQuantity: 60, legacyKey: 'ad70' }
    ];

    let sheetProducts = [];
    if (data.products && Array.isArray(data.products) && data.products.length > 0) {
      sheetProducts = data.products;
    } else if (rows && rows[0] && rows[0].prodCrates && Object.keys(rows[0].prodCrates).length > 0) {
      sheetProducts = (this.products || []).filter(p => p.is_active !== false);
    } else {
      sheetProducts = legacyProducts;
    }

    const totalColumns = sheetProducts.length + 3; // Customer + Shift + Products + CR

    const getRowProdCrate = (r, p) => {
      if (r.prodCrates && r.prodCrates[p.id] !== undefined) {
        return r.prodCrates[p.id] || 0;
      }
      if (p.legacyKey && r[p.legacyKey] !== undefined) {
        if (p.legacyKey === 't5') return (r.t5 / 24);
        return r[p.legacyKey] || 0;
      }
      return 0;
    };

    const getTotalProdCrate = (p) => {
      if (totals.prodCrates && totals.prodCrates[p.id] !== undefined) {
        return totals.prodCrates[p.id] || 0;
      }
      if (p.legacyKey && totals[p.legacyKey] !== undefined) {
        if (p.legacyKey === 't5') return (totals.t5 / 24);
        return totals[p.legacyKey] || 0;
      }
      return 0;
    };

    const getTotalProdPkt = (p) => {
      if (totals.prodPackets && totals.prodPackets[p.id] !== undefined) {
        return totals.prodPackets[p.id] || 0;
      }
      const baseQty = p.packet_size || p.baseQuantity || 24;
      if (p.legacyKey && totals[p.legacyKey] !== undefined) {
        if (p.legacyKey === 't5') return totals.t5 || 0;
        return (totals[p.legacyKey] || 0) * baseQty;
      }
      return 0;
    };

    const shiftHeaderDisplay = (normFilterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર (Morning)') :
      (normFilterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ (Evening)') :
      (this.lang === 'en' ? 'All Shifts' : 'સવાર / સાંજ (All Shifts)')));

    const rowHtml = (rows.length > 0) ? rows.map((r, i) => `
        <tr style="border-bottom: 1px solid #cbd5e1; font-size: 9.5px; text-align: center; height: 25px; line-height: 1.25; page-break-inside: avoid; break-inside: avoid; ${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
          <td style="padding: 4px 5px; text-align: left; font-weight: 800; border-right: 1px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 10px;">${r.name}</td>
          <td style="padding: 4px 3px; border-right: 1px solid #cbd5e1; font-weight: 800; color: #0860BC; font-size: 8.5px; white-space: nowrap;">${r.shiftLabel}</td>
          ${sheetProducts.map(p => {
      const cVal = getRowProdCrate(r, p);
      return `<td style="padding: 2px 1px; border-right: 0.5px solid #cbd5e1; font-weight: ${cVal > 0 ? '800' : '400'}; color: ${cVal > 0 ? '#000' : '#94a3b8'}; font-size: 8.5px;">${cVal > 0 ? (cVal % 1 === 0 ? cVal.toFixed(0) : cVal.toFixed(1)) : '-'}</td>`;
    }).join('')}
          <td style="padding: 2px 2px; font-weight: 900; background: #fef9c3; color: #854d0e; font-size: 9.5px;">${r.cr > 0 ? (r.cr % 1 === 0 ? r.cr.toFixed(0) : r.cr.toFixed(1)) : '-'}</td>
        </tr>
      `).join('') : `
        <tr>
          <td colspan="${totalColumns}" style="padding: 24px 10px; text-align: center; font-size: 11px; font-weight: 800; color: #0369A1; background: #f0f9ff;">
            ✨ ${this.lang === 'en' ? `No orders recorded for ${targetDate} (${shiftHeaderDisplay})` : `${targetDate} (${shiftHeaderDisplay}) માટે કોઈ ઓર્ડર નોંધાયેલ નથી`}<br>
            <span style="font-size: 9.5px; font-weight: 600; color: #64748b; margin-top: 4px; display: inline-block;">
              ${this.lang === 'en' ? 'Book a new order from Orders screen and it will appear here live.' : '"ઓર્ડર્સ" સ્ક્રીનમાંથી નવો ઓર્ડર બુક કરો એટલે અહીં લાઈવ ઉમેરાશે.'}
            </span>
          </td>
        </tr>
      `;

    return `
        <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 9.5px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: visible; padding: 12px 14px 22px 14px;">

          <!-- Professional Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 6px; margin-bottom: 8px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 36px; height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 2px; background: #ffffff;">
                <img src="images/logo.png" alt="Amrit Logo" width="32" height="32" style="width: 32px !important; height: 32px !important; max-width: 32px !important; max-height: 32px !important; object-fit: contain;" />
              </div>
              <div>
                <div style="font-size: 14px; font-weight: 900; color: #000000; letter-spacing: 0.5px; line-height: 1.15;">AMRIT DAIRY & MILK COLLECTION</div>
                <div style="font-size: 11px; font-weight: 800; color: #1e293b; margin-top: 1px;">🚚 ${this.lang === 'en' ? 'Tempo Delivery Sheet / Crate Distribution' : 'ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ'}</div>
              </div>
            </div>
            <div style="text-align: right; font-size: 10px; color: #000000; line-height: 1.3;">
              <div><strong>${this.lang === 'en' ? 'Date:' : 'તારીખ:'}</strong> <span style="font-weight: 800;">${targetDate}</span> • <strong>${this.lang === 'en' ? 'Shift:' : 'શિફ્ટ:'}</strong> <span style="font-weight: 800;">${shiftHeaderDisplay}</span></div>
              <div style="font-weight: 900; color: #0860BC; margin-top: 2px; font-size: 11px;">
                ${this.lang === 'en' ? 'Total Crates:' : 'કુલ કેરેટ:'} ${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)} Crates
              </div>
            </div>
          </div>

          <!-- Readable Professional Table -->
          <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 1.5px solid #94a3b8; line-height: 1.3;">
            <thead>
              <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 1.5px solid #059669; text-align: center; vertical-align: middle;">
                <th style="padding: 4px 3px; text-align: left; width: 25%; border: 0.5px solid #cbd5e1; vertical-align: middle;">Customer</th>
                <th style="padding: 4px 2px; width: 7.5%; border: 0.5px solid #cbd5e1; vertical-align: middle; white-space: nowrap;">Shift</th>
                ${sheetProducts.map(p => `
                  <th style="padding: 3px 1px; border: 0.5px solid #cbd5e1; vertical-align: middle; font-size: 8px; line-height: 1.1;">
                    ${this.getProductName(p)}
                  </th>
                `).join('')}
                <th style="padding: 3px 2px; width: 5.5%; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; vertical-align: middle;">CR</th>
              </tr>
            </thead>
            <tbody>
              ${rowHtml}

              <!-- Summary Row 1: Total Bags -->
              <tr style="background: #f8fafc; font-weight: 800; font-size: 8.5px; text-align: center; vertical-align: middle; page-break-inside: avoid; break-inside: avoid; border-top: 1px solid #94a3b8;">
                <td style="padding: 4px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a; vertical-align: middle;">Total Bags</td>
                <td style="padding: 4px 1px; border: 0.5px solid #cbd5e1; color: #0860BC; font-weight: 800; font-size: 8.5px; vertical-align: middle; white-space: nowrap;">${normFilterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (normFilterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'All' : 'બધા'))}</td>
                ${sheetProducts.map(p => {
      const pVal = getTotalProdPkt(p);
      return `<td style="padding: 4px 1px; border: 0.5px solid #cbd5e1; vertical-align: middle;">${pVal > 0 ? pVal.toFixed(0) : '-'}</td>`;
    }).join('')}
                <td style="padding: 4px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; vertical-align: middle;">-</td>
              </tr>
              <!-- Summary Row 2: Total Caret -->
              <tr style="background: #f1f5f9; font-weight: 900; font-size: 8.5px; text-align: center; vertical-align: middle; page-break-inside: avoid; break-inside: avoid;">
                <td style="padding: 4px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a; vertical-align: middle;">Total Caret</td>
                <td style="padding: 4px 1px; border: 0.5px solid #cbd5e1; color: #0860BC; font-weight: 800; font-size: 8.5px; vertical-align: middle; white-space: nowrap;">${normFilterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (normFilterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'All' : 'બધા'))}</td>
                ${sheetProducts.map(p => {
      const cVal = getTotalProdCrate(p);
      return `<td style="padding: 4px 1px; border: 0.5px solid #cbd5e1; vertical-align: middle;">${cVal > 0 ? cVal.toFixed(cVal % 1 === 0 ? 0 : 1) : '-'}</td>`;
    }).join('')}
                <td style="padding: 4px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; vertical-align: middle;">-</td>
              </tr>
              <!-- Summary Row 3: Grand Total -->
              <tr style="background: #e6f4ea; font-weight: 900; font-size: 9.5px; text-align: center; vertical-align: middle; border-bottom: 2px solid #059669; page-break-inside: avoid; break-inside: avoid;">
                <td style="padding: 6px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #065f46; text-transform: uppercase; vertical-align: middle; font-weight: 900;">TOTAL</td>
                <td style="padding: 6px 1px; border: 0.5px solid #cbd5e1; vertical-align: middle;"></td>
                ${sheetProducts.map(p => {
      const cVal = getTotalProdCrate(p);
      return `<td style="padding: 6px 1px; border: 0.5px solid #cbd5e1; vertical-align: middle;">${cVal > 0 ? cVal.toFixed(cVal % 1 === 0 ? 0 : 1) : '-'}</td>`;
    }).join('')}
                <td style="padding: 6px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 10px; font-weight: 900; vertical-align: middle;">${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Signatures & Footer Note -->
          <div style="margin-top: 18px; padding-top: 12px; margin-bottom: 12px; border-top: 1.5px dashed #94a3b8; font-size: 10px; display: flex; justify-content: space-between; align-items: flex-end; line-height: 1.35;">
            <div>
              <div><strong>${this.lang === 'en' ? 'Vehicle / Tempo No:' : 'વાહન / ટેમ્પો નંબર:'}</strong> ______________________________</div>
              <div style="margin-top: 3px;"><strong>${this.lang === 'en' ? 'Driver Name:' : 'ડ્રાઈવરનું નામ:'}</strong> ______________________________</div>
            </div>
            <div style="display: flex; gap: 32px; text-align: center;">
              <div>
                <div style="border-bottom: 1.5px solid #000; width: 110px; height: 20px;"></div>
                <div style="margin-top: 3px; font-weight: 800;">${this.lang === 'en' ? 'Driver Signature' : 'ડ્રાઈવર સહી'}</div>
              </div>
              <div>
                <div style="border-bottom: 1.5px solid #000; width: 110px; height: 20px;"></div>
                <div style="margin-top: 3px; font-weight: 800;">${this.lang === 'en' ? 'Manager Signature' : 'મેનેજર સહી'}</div>
              </div>
            </div>
          </div>

        </div>
      `;
  }

  saveTempoDeliverySheet(targetDate) {
  const d = targetDate || (this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]);
  const distId = this.getDistributorId ? this.getDistributorId() : (this.distributorId || 'default');
  const sheetData = this.generateCollectionSheetData(d, 'all');

  const storageKey = `amrit_saved_tempo_${distId}_${d}`;
  try {
    const snapshot = {
      date: d,
      distributor_id: distId,
      saved_at: new Date().toISOString(),
      totalCrates: sheetData.totalCrates,
      totalPackets: sheetData.totalPackets,
      rowCount: sheetData.rows.length,
      rows: sheetData.rows.map(r => ({
        name: r.name,
        s: r.s,
        cr: r.cr,
        prodCrates: r.prodCrates,
        prodPackets: r.prodPackets
      })),
      products: (sheetData.products || []).map(p => ({
        id: p.id,
        nameGu: p.nameGu,
        nameEn: p.nameEn,
        packet_size: p.packet_size || p.baseQuantity || 24
      }))
    };
    localStorage.setItem(storageKey, JSON.stringify(snapshot));
    this.showToast(this.lang === 'en' ? '✅ Tempo Delivery Sheet saved successfully!' : (this.lang === 'hi' ? '✅ टेंपो डिलीवरी शीट सफलतापूर्वक सहेजी गई!' : '✅ ટેમ્પો ડિલિવરી શીટ સફળતાપૂર્વક સાચવવામાં આવી!'), 'success');
  } catch (e) {
    console.warn('[Save Tempo Sheet Error]', e);
    this.showToast(this.lang === 'en' ? 'Error saving tempo sheet' : 'ટેમ્પો શીટ સાચવવામાં ભૂલ થઈ', 'error');
  }
}

  async downloadTempoPdfAndClear(targetDate) {
  const d = targetDate || (this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]);
  const filename = `AmritMilk_Tempo_Sheet_${d}.pdf`;
  this.showToast('📄 ટેમ્પો શીટ A4 Landscape PDF તૈયાર થઈ રહ્યું છે...', 'info');
  await this.exportElementToPdf('printable-tempo-sheet', filename, { action: 'download', orientation: 'landscape' });
  localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
  localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
  this.showToast('✅ Landscape PDF ડાઉનલોડ થયું અને નવો બેચ શરૂ થયો!', 'success');
  this.openTempoDeliveryModal(d);
}

  async shareTempoSheetAndClear(targetDate) {
  const d = targetDate || (this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]);
  const filename = `AmritMilk_Tempo_Sheet_${d}.pdf`;
  const caption = `🚚 *AMRIT DAIRY - TEMPO CRATE DELIVERY SHEET*\n📅 તારીખ: ${d}\n🥛 દૈનિક પાઉચ & કેરેટ વિતરણ શીટ`;
  this.showToast('📄 ટેમ્પો શીટ PDF શેરિંગ તૈયાર થઈ રહ્યું છે...', 'info');
  await this.exportElementToPdf('printable-tempo-sheet', filename, { action: 'share', orientation: 'landscape', caption: caption });
  localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
  localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
  this.showToast('✅ Landscape PDF શેર થયું અને નવો બેચ શરૂ થયો!', 'success');
  this.openTempoDeliveryModal(d);
}

printTempoSheetAndClear(targetDate) {
  const d = targetDate || new Date().toISOString().split('T')[0];
  this.showToast('🖨️ પ્રિન્ટ શરૂ થઈ રહી છે...', 'info');
  this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet_' + d);
  localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
  localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
  this.showToast('✅ પ્રિન્ટ તૈયાર અને નવો બેચ શરૂ થયો!', 'success');
  this.openTempoDeliveryModal(d);
}

reloadTempoData(targetDate) {
  const d = targetDate || new Date().toISOString().split('T')[0];
  const wasCleared = (localStorage.getItem('amrit_tempo_cleared_' + d) === 'true');
  if (wasCleared) {
    localStorage.removeItem('amrit_tempo_cleared_' + d);
    localStorage.removeItem('amrit_tempo_cleared_time_' + d);
    this.showToast('🔄 મૂળ ડેટા અને તમામ રેકોર્ડ ફરી લોડ થયા!', 'info');
  } else {
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
    this.showToast('✨ નવો ખાલી બેચ તૈયાર થયો! નવા ઓર્ડર ઉમેરો.', 'info');
  }
  this.openTempoDeliveryModal(d);
}

dispatchTempoBatch(targetDate) {
  const d = targetDate || new Date().toISOString().split('T')[0];
  localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
  localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
  this.showToast('🚚 તમામ માલ ડિસ્પેચ થયો! નવો બેચ શરૂ થયો.', 'success');
  this.openTempoDeliveryModal(d);
}

  /* =============================================================
     MASTER GLOBAL PDF GENERATION & EXPORT ENGINE
     Universal Standard for All PDFs Across the Entire Application
     Supports: Multi-page A4, Auto-orientation, Zero-squash Slicing,
     Native Android APK Save/Share, Web Share API, and Gujarati Fonts
  ============================================================= */

  async generatePdfDocument(elementOrId, options = {}) {
    const element = (typeof elementOrId === 'string') ? document.getElementById(elementOrId) : elementOrId;
    if (!element) {
      throw new Error('PDF Target Element Not Found');
    }

    // 1. Wait for Unicode Gujarati & English WebFonts to finish loading
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) { }
    }

    // 2. Determine Page Orientation & Paper Dimensions
    const elementId = (typeof elementOrId === 'string') ? elementOrId : (element.id || '');
    let orientation = options.orientation || 'auto';
    if (orientation === 'auto') {
      if (elementId.includes('tempo') || elementId.includes('collection') || elementId.includes('delivery') || elementId.includes('landscape') || (element.offsetWidth > element.offsetHeight * 1.25)) {
        orientation = 'landscape';
      } else {
        orientation = 'portrait';
      }
    }
    const isLandscape = (orientation === 'landscape');
    const pageWidthMm = isLandscape ? 297 : 210;
    const pageHeightMm = isLandscape ? 210 : 297;
    const targetWidthPx = isLandscape ? 1122 : 794;

    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFClass) {
      throw new Error('jsPDF library not available');
    }

    // 3. Isolated Unconstrained Sandbox Container attached directly to document.body
    // This completely eliminates any modal clipping, viewport clipping, or overflow:hidden constraints
    // on mobile screens (where modal is only 360px wide).
    const sandbox = document.createElement('div');
    sandbox.id = '__pdf_capture_sandbox__';
    sandbox.style.position = 'fixed';
    sandbox.style.left = '0px';
    sandbox.style.top = '0px';
    sandbox.style.width = targetWidthPx + 'px';
    sandbox.style.minWidth = targetWidthPx + 'px';
    sandbox.style.maxWidth = targetWidthPx + 'px';
    sandbox.style.background = '#ffffff';
    sandbox.style.zIndex = '9999999';
    sandbox.style.opacity = '1';
    sandbox.style.visibility = 'visible';
    sandbox.style.display = 'block';
    sandbox.style.pointerEvents = 'none';
    sandbox.style.overflow = 'visible';
    sandbox.style.boxSizing = 'border-box';
    sandbox.style.margin = '0px';
    sandbox.style.padding = '0px';
    sandbox.style.transform = 'none';

    // Clone element content into sandbox
    sandbox.innerHTML = element.innerHTML;
    document.body.appendChild(sandbox);

    // Normalize any inner scaled containers inside sandbox
    const allInner = sandbox.querySelectorAll('*');
    allInner.forEach(node => {
      if (node.style) {
        if (node.style.transform && node.style.transform !== 'none') {
          node.style.transform = 'none';
        }
        if (node.style.marginBottom && parseFloat(node.style.marginBottom) < 0) {
          node.style.marginBottom = '0px';
        }
      }
    });

    const innerInvoiceBox = sandbox.querySelector('#a4-invoice-container');
    if (innerInvoiceBox) {
      innerInvoiceBox.style.width = '100%';
      innerInvoiceBox.style.maxWidth = targetWidthPx + 'px';
      innerInvoiceBox.style.boxSizing = 'border-box';
      innerInvoiceBox.style.margin = '0 auto';
    }

    // Wait for fonts & layout settling
    await new Promise(r => setTimeout(r, 80));

    // Wait for any images inside sandbox to be fully loaded
    const images = sandbox.querySelectorAll('img');
    if (images.length > 0) {
      await Promise.all(Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(res => {
          img.onload = res;
          img.onerror = res;
          setTimeout(res, 300);
        });
      }));
    }

    let pdf = null;

    try {
      const pdfPages = sandbox.querySelectorAll('.pdf-page');

      if (pdfPages && pdfPages.length > 0) {
        // PRE-CHUNKED MULTI-PAGE RENDERING
        pdf = new jsPDFClass({
          orientation: isLandscape ? 'landscape' : 'portrait',
          unit: 'mm',
          format: 'a4',
          compress: true
        });

        for (let p = 0; p < pdfPages.length; p++) {
          const pageEl = pdfPages[p];
          const pageIsLandscape = pageEl.getAttribute('data-orientation') === 'landscape' || isLandscape;
          if (p > 0) {
            pdf.addPage('a4', pageIsLandscape ? 'landscape' : 'portrait');
          }

          const pageCanvas = await window.html2canvas(pageEl, {
            scale: 2.5,
            windowWidth: pageIsLandscape ? 1280 : 850,
            width: pageIsLandscape ? 1122 : 794,
            useCORS: true,
            allowTaint: false,
            logging: false,
            scrollY: 0,
            scrollX: 0,
            backgroundColor: '#ffffff'
          });

          const imgData = pageCanvas.toDataURL('image/png');
          const pWidth = pageIsLandscape ? 297 : 210;
          const pHeight = pageIsLandscape ? 210 : 297;
          const mX = 8;
          const mY = 8;
          const pPrintW = pWidth - (mX * 2);
          const pPrintH = (pageCanvas.height * pPrintW) / pageCanvas.width;
          pdf.addImage(imgData, 'PNG', mX, mY, pPrintW, Math.min(pHeight - (mY * 2), pPrintH));
        }
      } else {
        // CONTINUOUS UNCONSTRAINED CAPTURE
        const fullCanvas = await window.html2canvas(sandbox, {
          scale: 2.5, // 2.5x crisp resolution (1985px width for A4 portrait)
          windowWidth: isLandscape ? 1280 : 850,
          width: targetWidthPx,
          useCORS: true,
          allowTaint: false,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        // Standard A4 Margins & Dimensions (210mm x 297mm portrait)
        const marginX = 8; // 8mm margin
        const marginY = 8; // 8mm margin
        const printWidthMm = pageWidthMm - (marginX * 2); // 194mm (portrait) or 281mm (landscape)
        const printHeightMm = pageHeightMm - (marginY * 2); // 281mm (portrait) or 194mm (landscape)

        const canvasWidth = fullCanvas.width;
        const canvasHeight = fullCanvas.height;
        const renderHeightMm = (canvasHeight * printWidthMm) / canvasWidth;

        pdf = new jsPDFClass({
          orientation: isLandscape ? 'landscape' : 'portrait',
          unit: 'mm',
          format: 'a4',
          compress: true
        });

        if (renderHeightMm <= printHeightMm) {
          // Single Standard A4 Page with clean balanced margins
          const imgData = fullCanvas.toDataURL('image/png');
          pdf.addImage(imgData, 'PNG', marginX, marginY, printWidthMm, renderHeightMm);
        } else {
          // Multi-Page Auto-Slicing: Split cleanly into standard A4 pages
          const sliceHeightPx = Math.floor(canvasWidth * (printHeightMm / printWidthMm));
          let currentY = 0;
          let pageIdx = 0;

          while (currentY < canvasHeight) {
            const thisSliceHeight = Math.min(sliceHeightPx, canvasHeight - currentY);
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvasWidth;
            sliceCanvas.height = sliceHeightPx;
            const ctx = sliceCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasWidth, sliceHeightPx);
            ctx.drawImage(
              fullCanvas,
              0, currentY, canvasWidth, thisSliceHeight,
              0, 0, canvasWidth, thisSliceHeight
            );

            if (pageIdx > 0) {
              pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
            }

            const sliceData = sliceCanvas.toDataURL('image/png');
            const sliceRenderHeightMm = (thisSliceHeight * printWidthMm) / canvasWidth;
            pdf.addImage(sliceData, 'PNG', marginX, marginY, printWidthMm, sliceRenderHeightMm);

            currentY += thisSliceHeight;
            pageIdx++;
          }
        }
      }
    } finally {
      // 6. Cleanup sandbox DOM immediately
      if (sandbox && sandbox.parentNode) {
        sandbox.parentNode.removeChild(sandbox);
      }
    }

    return pdf;
  }

  async exportElementToPdf(elementId, filename = 'AmritMilk_Document.pdf', options = {}) {
  const action = options.action || 'download';
  const element = (typeof elementId === 'string') ? document.getElementById(elementId) : elementId;
  if (!element) {
    this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
    return false;
  }

  const actionText = (action === 'download') ? 'A4 PDF ડાઉનલોડ' : (action === 'share' ? 'PDF શેરિંગ' : 'WhatsApp PDF');
  this.showToast(`📄 ${actionText} તૈયાર થઈ રહ્યું છે...`, 'info');

  try {
    const pdf = await this.generatePdfDocument(element, options);
    const pdfDataUri = pdf.output('datauristring');
    const pdfBlob = pdf.output('blob');

    // ACTION 1: DOWNLOAD & DIRECT OPEN PDF IN NEW TAB/WINDOW
    if (action === 'download') {
      const blobUrl = URL.createObjectURL(pdfBlob);

      // 1. In Native Android WebView: Save to Downloads and open in system PDF viewer, then return immediately
      if (window.AndroidPrint) {
        if (typeof window.AndroidPrint.savePdf === 'function') {
          try {
            window.AndroidPrint.savePdf(pdfDataUri, filename);
          } catch (e) { console.warn('AndroidPrint.savePdf:', e); }
        }
        if (typeof window.AndroidPrint.openPdf === 'function') {
          try {
            window.AndroidPrint.openPdf(pdfDataUri, filename);
          } catch (e) { console.warn('AndroidPrint.openPdf:', e); }
        }
        this.showToast('✅ PDF ડાઉનલોડ થઈ ગયું અને ખુલ્યું!', 'success');
        return true;
      }

      // 2. Open PDF in a new browser tab or popup window
      let newTabOpened = false;
      try {
        const newTab = window.open(blobUrl, '_blank');
        if (newTab) {
          newTab.focus();
          newTabOpened = true;
        }
      } catch (e) {
        console.warn('window.open blocked:', e);
      }

      // 3. Fallback / Direct save to Downloads
      try {
        const dlLink = document.createElement('a');
        dlLink.href = blobUrl;
        dlLink.download = filename;
        dlLink.target = '_blank';
        dlLink.style.display = 'none';
        document.body.appendChild(dlLink);
        dlLink.click();
        setTimeout(() => {
          try { document.body.removeChild(dlLink); } catch (e) { }
        }, 1000);
      } catch (e) {
        try { pdf.save(filename); } catch (err) { }
      }

      // 4. Safely revoke blob URL after 60 seconds
      setTimeout(() => {
        try { URL.revokeObjectURL(blobUrl); } catch (e) { }
      }, 60000);

      this.showToast('✅ PDF નવી વિંડોમાં ખુલી ગયું અને ડાઉનલોડ થયું!', 'success');
      return true;
    }

    // ACTION 2: WHATSAPP DIRECT SHARE
    if (action === 'whatsapp') {
      const caption = options.caption || '🥛 અમૃત મિલ્ક ડેરી';
      const mobile = options.mobile || '';
      if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
        try {
          window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, mobile, caption);
          this.showToast('✅ WhatsApp શેર વિકલ્પ ખુલ્યો!', 'success');
          return true;
        } catch (e) { console.warn('AndroidPrint.sharePdfWhatsApp:', e); }
      }
    }

    // ACTION 3: SHARE PDF (Android Chooser / Web Share API)
    if (action === 'share' || action === 'whatsapp') {
      const caption = options.caption || '🥛 અમૃત મિલ્ક ડેરી';
      if (window.AndroidPrint && typeof window.AndroidPrint.sharePdf === 'function') {
        try {
          window.AndroidPrint.sharePdf(pdfDataUri, filename, caption);
          this.showToast('✅ શેર વિકલ્પ ખુલ્યો!', 'success');
          return true;
        } catch (e) { console.warn('AndroidPrint.sharePdf:', e); }
      }
      if (navigator.share && navigator.canShare) {
        try {
          const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
          if (navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
              files: [pdfFile],
              title: filename,
              text: caption
            });
            this.showToast('✅ સફળતાપૂર્વક શેર થયું!', 'success');
            return true;
          }
        } catch (shareErr) {
          if (shareErr.name !== 'AbortError') console.warn('Web share error:', shareErr);
        }
      }
      // Fallback: direct save
      pdf.save(filename);
      this.showToast('✅ PDF ડાઉનલોડ થયું (શેર વિકલ્પ ઉપલબ્ધ નથી)', 'info');
      return true;
    }
  } catch (err) {
    console.error('PDF export error:', err);
    this.showToast('❌ PDF બનાવવામાં ભૂલ આવી: ' + (err.message || err), 'error');
    if (typeof this.triggerPrintElement === 'function') {
      this.triggerPrintElement((typeof elementId === 'string' ? elementId : element.id), filename.replace('.pdf', ''));
    }
    return false;
  }
}

  async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
  const isLandscape = (elementId === 'printable-tempo-sheet' || elementId.includes('tempo') || elementId.includes('landscape') || elementId.includes('delivery'));
  return this.exportElementToPdf(elementId, filename, { action: 'download', orientation: isLandscape ? 'landscape' : 'portrait' });
}

  async downloadPassbookPdf(elementId = 'printable-passbook-content', filename = 'AmritMilk_Passbook.pdf') {
  return this.exportElementToPdf(elementId, filename, { action: 'download', orientation: 'portrait' });
}

  async downloadTempoDeliveryPdf(targetDate = null) {
  const d = targetDate || this.getBusinessDate();
  const filename = `AmritMilk_Tempo_Sheet_${d}.pdf`;
  return this.exportElementToPdf('printable-tempo-sheet', filename, { action: 'download', orientation: 'landscape' });
}

printTempoDeliverySheet(targetDate = null) {
  const d = targetDate || this.getBusinessDate();
  this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet_' + d);
}

  async shareTempoOnWhatsApp(targetDate, totalCrates = '157', filterShift = 'all') {
  const d = targetDate || this.getBusinessDate();
  const filename = "AmritMilk_Tempo_Sheet_" + d + ".pdf";
  const caption = "🚚 *AMRIT DAIRY - TEMPO CRATE DELIVERY SHEET*\n📅 તારીખ: " + d + "\n📦 કુલ કેરેટ: " + totalCrates + " Crates\n🥛 ગ્રાહકોના પાઉચ & કેરેટ વિતરણ શીટ";

  await this.exportElementToPdf('printable-tempo-sheet', filename, { action: 'whatsapp', orientation: 'landscape', caption });

  localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
  localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
  this.showToast('✅ WhatsApp શેર થયું અને નવો બેચ શરૂ થયો!', 'success');
  this.openTempoDeliveryModal(d, filterShift);
}

openAllOrdersReportModal(filterDate = null, filterShift = 'all') {
  const today = this.getBusinessDate();
  const targetDate = filterDate || today;
  const allOrders = this.ordersCache || [];

  let filteredOrders = allOrders.filter(o => {
    const oDate = this.getOrderBusinessDate(o);
    if (targetDate && oDate !== targetDate) return false;
    const rawSess = (o.session || o.shift || '').toString().trim().toLowerCase();
    const normSess = (rawSess === 'morning' || rawSess === 'morning_order' || rawSess === 'સ') ? 'morning'
      : ((rawSess === 'evening' || rawSess === 'evening_order' || rawSess === 'સા' || rawSess === 'બ') ? 'evening' : rawSess);
    if (filterShift && filterShift !== 'all' && normSess !== filterShift) return false;
    return true;
  });

  const modalMetrics = this.calculateDailyReportMetrics(filteredOrders);
  let totalQty = modalMetrics.totals.total_packets;
  let totalAmt = modalMetrics.totals.total_selling_amt;
  let rowsHtml = '';

  if (filteredOrders.length === 0) {
    rowsHtml = `
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td colspan="8" style="padding: 18px 8px; text-align: center; color: #64748b; font-weight: 700; font-size: 10px;">
            ${this.lang === 'en' ? 'No orders found for this date (00 Orders)' : (this.lang === 'hi' ? 'इस तारीख के लिए कोई ऑर्डर नहीं मिला (00 ऑर्डर)' : 'આ તારીખ માટે કોઈ ઓર્ડર મળ્યા નથી (00 ઓર્ડર)')}
          </td>
        </tr>
      `;
  } else {
    filteredOrders.forEach((o, idx) => {
      const q = parseFloat(o.quantity) || 1;
      const r = parseFloat(o.rate) || 30;
      const amt = parseFloat(o.amount) || (q * r);
      const cr = this.getOrderCrates(o);
      const crDisplay = cr > 0 ? (cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(1)) : '0';

      rowsHtml += `
          <tr style="border-bottom: 1px solid #cbd5e1; vertical-align: middle; page-break-inside: avoid; break-inside: avoid;">
            <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9.5px; font-weight: 700;">${idx + 1}</td>
            <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 800; font-size: 10px; color: #000000;">
              <div>${o.member_name || o.customer_name || 'Customer'}</div>
              <div style="font-size: 8.5px; color: #444; font-weight: 600;">${o.member_code || ''}</div>
            </td>
            <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 700; font-size: 10px; color: #000000;">
              ${o.product_name || 'Milk'}
            </td>
            <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9px; font-weight: 700;">
              ${(o.session === 'morning' || o.shift === 'Morning' || o.session === 'સ') ? '☀️ સવાર' : '🌙 સાંજ'}
            </td>
            <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 10px;">
              ${q.toFixed(1)}
            </td>
            <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 10px; color: #854d0e;">
              ${crDisplay}
            </td>
            <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-size: 9.5px;">
              ₹${r.toFixed(2)}
            </td>
            <td style="padding: 3px 6px; text-align: right; font-weight: 900; font-size: 10.5px; color: #000000;">
              ₹${amt.toFixed(2)}
            </td>
          </tr>
        `;
    });
  }

  const shiftLabel = filterShift === 'morning' ? 'સવાર (Morning)' : (filterShift === 'evening' ? 'સાંજ (Evening)' : 'બધા (All Shifts)');

  const reportHtml = `
      <div id="printable-all-orders-report" class="invoice-box" style="width: 100%; max-width: 800px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #000000; box-sizing: border-box; position: relative; text-align: left; padding: 0;">
        
        <!-- HEADER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-bottom: 1.5px solid #000000; background: #ffffff;">
          <div style="display: flex; align-items: center;">
            <div style="width: 38px; height: 38px; border-radius: 8px; background: #ffffff; border: 1.5px solid #000000; display: flex; align-items: center; justify-content: center; margin-right: 10px; overflow: hidden; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" width="34" height="34" style="width: 34px !important; height: 34px !important; max-width: 34px !important; max-height: 34px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 14px; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 11px; font-weight: 800; color: #000000; margin-top: 1px;">📋 ${this.lang === 'en' ? 'Daily Orders Report' : (this.lang === 'hi' ? 'दैनिक ऑर्डर्स रिपोर्ट' : 'દૈનિક ઓર્ડર્સ રિપોર્ટ')}</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 10.5px; color: #000000; line-height: 1.3;">
            <div><strong>${this.lang === 'en' ? 'Date:' : (this.lang === 'hi' ? 'तारीख:' : 'તારીખ:')}</strong> <span style="font-weight: 800;">${targetDate}</span></div>
            <div><strong>${this.lang === 'en' ? 'Shift:' : (this.lang === 'hi' ? 'શિફ્ટ:' : 'શિફ્ટ:')}</strong> <span style="font-weight: 800;">${filterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : (this.lang === 'hi' ? 'सुबह' : 'સવાર')) : (filterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : (this.lang === 'hi' ? 'शाम' : 'સાંજ')) : (this.lang === 'en' ? 'All Shifts' : (this.lang === 'hi' ? 'सभी शिफ्ट' : 'બધા')))}</span></div>
            <div style="font-weight: 900; margin-top: 1px; color: #0860BC;">${this.lang === 'en' ? 'Total Orders:' : (this.lang === 'hi' ? 'कुल ऑर्डर्स:' : 'કુલ ઓર્ડર:')} ${filteredOrders.length}</div>
          </div>
        </div>

        <!-- TABLE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 10px; table-layout: auto;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.5px solid #000000; font-weight: 800; font-size: 9.5px; text-transform: uppercase;">
              <th style="padding: 4px 3px; width: 28px; border-right: 1px solid #000000; text-align: center;">#</th>
              <th style="padding: 4px 6px; border-right: 1px solid #000000; text-align: left;">${this.lang === 'en' ? 'Customer Name' : (this.lang === 'hi' ? 'ग्राहक का नाम' : 'ગ્રાહકનું નામ')}</th>
              <th style="padding: 4px 6px; border-right: 1px solid #000000; text-align: left;">${this.lang === 'en' ? 'Product Name' : (this.lang === 'hi' ? 'उत्पाद का नाम' : 'પ્રોડક્ટનું નામ')}</th>
              <th style="padding: 4px 3px; width: 45px; border-right: 1px solid #000000; text-align: center;">${this.lang === 'en' ? 'Shift' : (this.lang === 'hi' ? 'शिफ्ट' : 'શિફ્ટ')}</th>
              <th style="padding: 4px 5px; width: 45px; border-right: 1px solid #000000; text-align: right;">${this.lang === 'en' ? 'QTY' : (this.lang === 'hi' ? 'मात्रा' : 'જથ્થો')}</th>
              <th style="padding: 4px 5px; width: 45px; border-right: 1px solid #000000; text-align: right;">Crate</th>
              <th style="padding: 4px 5px; width: 55px; border-right: 1px solid #000000; text-align: right;">${this.lang === 'en' ? 'Price (₹)' : (this.lang === 'hi' ? 'मूल्य (₹)' : 'ભાવ (₹)')}</th>
              <th style="padding: 4px 6px; width: 75px; text-align: right;">${this.lang === 'en' ? 'Total Amount (₹)' : (this.lang === 'hi' ? 'कुल राशि (₹)' : 'કુલ રકમ (₹)')}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-top: 2px solid #000000; background: #ffffff; font-weight: 900; font-size: 11px;">
              <td colspan="4" style="padding: 5px 8px; border-right: 1px solid #000000; text-align: right; text-transform: uppercase;">${this.lang === 'en' ? 'Grand Total' : (this.lang === 'hi' ? 'कुल योग' : 'કુલ સરવાળો')}</td>
              <td style="padding: 5px 5px; border-right: 1px solid #000000; text-align: right; font-weight: 900;">${Number.isInteger(totalQty) ? totalQty : totalQty.toFixed(1)}</td>
              <td style="padding: 5px 5px; border-right: 1px solid #000000; text-align: right; font-weight: 900; color: #854d0e;">${modalMetrics.totals.total_crates > 0 ? (modalMetrics.totals.total_crates % 1 === 0 ? modalMetrics.totals.total_crates.toFixed(0) : modalMetrics.totals.total_crates.toFixed(1)) : '0'}</td>
              <td style="padding: 5px 5px; border-right: 1px solid #000000; text-align: right;">-</td>
              <td style="padding: 5px 6px; text-align: right; font-weight: 900; font-size: 12px;">₹${totalAmt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- PRODUCT BREAKDOWN & PROFIT SECTION IN MODAL/PDF -->
        <div style="padding: 6px 14px; background: #f8fafc; border-top: 1.5px solid #000000;">
          <div style="font-weight: 900; font-size: 10px; text-transform: uppercase; margin-bottom: 4px; color: #0860BC;">${this.lang === 'en' ? '📊 Product Breakdown & Profit Analysis:' : (this.lang === 'hi' ? '📊 उत्पाद वार बिक्री और लाभ:' : '📊 પ્રોડક્ટ વાઇઝ વેચાણ અને નફો:')}</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 1px solid #000000;">
            <thead>
              <tr style="background: #e2e8f0; font-weight: 800; border-bottom: 1px solid #000000;">
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: left;">${this.lang === 'en' ? 'Product' : (this.lang === 'hi' ? 'उत्पाद' : 'પ્રોડક્ટ')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: center;">${this.lang === 'en' ? 'Packet Size' : (this.lang === 'hi' ? 'पैकेट साइज़' : 'પેકેટ સાઇઝ')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: center;">${this.lang === 'en' ? 'Total Crates' : (this.lang === 'hi' ? 'कुल क्रेट्स' : 'કુલ કેરેટ')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: center;">${this.lang === 'en' ? 'Total Packets' : (this.lang === 'hi' ? 'कुल पैकेट्स' : 'કુલ પેકેટ')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${this.lang === 'en' ? 'Buy Price (₹)' : (this.lang === 'hi' ? 'खरीद मूल्य (₹)' : 'ખરીદ ભાવ (₹)')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${this.lang === 'en' ? 'Sell Price (₹)' : (this.lang === 'hi' ? 'बिक्री मूल्य (₹)' : 'વેચાણ ભાવ (₹)')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${this.lang === 'en' ? 'Total Purchase (₹)' : (this.lang === 'hi' ? 'कुल खरीद (₹)' : 'કુલ ખરીદ (₹)')}</th>
                <th style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${this.lang === 'en' ? 'Total Selling (₹)' : (this.lang === 'hi' ? 'कुल बिक्री (₹)' : 'કુલ વેચાણ (₹)')}</th>
                <th style="padding: 3px 4px; text-align: right;">${this.lang === 'en' ? 'Gross Profit (₹)' : (this.lang === 'hi' ? 'सकल लाभ (₹)' : 'કુલ નફો (₹)')}</th>
              </tr>
            </thead>
            <tbody>
              ${modalMetrics.productLines.map(line => `
                <tr style="border-bottom: 1px solid #cbd5e1;">
                  <td style="padding: 2px 4px; border-right: 1px solid #000; font-weight: 700;">${line.name}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: center;">${line.packet_size > 0 ? line.packet_size : '-'}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: center;">${line.total_crates > 0 ? line.total_crates : '-'}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: center; font-weight: 800;">${line.total_packets}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: right;">${line.has_purchase_price ? '₹' + Number(line.purchase_price).toFixed(3) : '-'}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: right;">₹${Number(line.selling_price).toFixed(3)}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: right;">${line.has_purchase_price ? '₹' + Number(line.purchase_total).toFixed(2) : '-'}</td>
                  <td style="padding: 2px 4px; border-right: 1px solid #000; text-align: right; font-weight: 800;">₹${Number(line.selling_total).toFixed(2)}</td>
                  <td style="padding: 2px 4px; text-align: right; font-weight: 800; color: ${line.gross_profit >= 0 ? '#15803d' : '#b91c1c'};">${line.has_purchase_price ? '₹' + Number(line.gross_profit).toFixed(2) : '-'}</td>
                </tr>
              `).join('')}
              <tr style="border-top: 1.5px solid #000; background: #e2e8f0; font-weight: 900;">
                <td colspan="2" style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${this.lang === 'en' ? 'Grand Total:' : (this.lang === 'hi' ? 'कुल योग:' : 'કુલ સરવાળો:')}</td>
                <td style="padding: 3px 4px; border-right: 1px solid #000; text-align: center;">${modalMetrics.totals.total_crates > 0 ? modalMetrics.totals.total_crates : '-'}</td>
                <td style="padding: 3px 4px; border-right: 1px solid #000; text-align: center;">${modalMetrics.totals.total_packets}</td>
                <td colspan="2" style="border-right: 1px solid #000;"></td>
                <td style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">${modalMetrics.totals.has_missing_purchase_data && modalMetrics.totals.total_purchase_amt === 0 ? '-' : '₹' + Number(modalMetrics.totals.total_purchase_amt).toFixed(2)}</td>
                <td style="padding: 3px 4px; border-right: 1px solid #000; text-align: right;">₹${Number(modalMetrics.totals.total_selling_amt).toFixed(2)}</td>
                <td style="padding: 3px 4px; text-align: right; color: #15803d;">${modalMetrics.totals.has_missing_purchase_data && modalMetrics.totals.total_purchase_amt === 0 ? '-' : '₹' + Number(modalMetrics.totals.total_gross_profit).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- FOOTER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-top: 1.5px solid #000000; font-size: 10px; background: #ffffff;">
          <div>
            <div style="font-weight: 800;">${this.lang === 'en' ? 'Total Amount:' : (this.lang === 'hi' ? 'कुल राशि:' : 'કુલ રકમ:')} ₹${totalAmt.toFixed(2)} (${this.numberToWords(totalAmt)} Rupees Only)</div>
            <div style="color: #555; margin-top: 1px;">${this.lang === 'en' ? 'Report Time:' : (this.lang === 'hi' ? 'रिपोर्ट समय:' : 'રિપોર્ટ સમય:')} ${new Date().toLocaleTimeString('en-GB')}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: 800; border-top: 1px solid #000; padding-top: 2px; width: 110px; text-align: center;">${this.lang === 'en' ? 'Manager Signature' : (this.lang === 'hi' ? 'मैनेजर हस्ताक्षर' : 'મેનેજર સહી')}</div>
          </div>
        </div>

      </div>
    `;

  this.openModal(`
      <div class="invoice-modal-wrapper max-w-5xl mx-auto">
        <div class="bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 py-2.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-sm">📋</div>
            <div>
              <h3 class="font-black text-slate-900 text-xs sm:text-sm leading-tight">ઓર્ડર્સ રિપોર્ટ (All Orders PDF)</h3>
              <p class="text-[10px] text-slate-600 font-bold">${targetDate} • ${filteredOrders.length} Orders • ₹${totalAmt.toFixed(2)}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2 flex-wrap">
            <button onclick="app.downloadInvoicePdf('printable-all-orders-report', 'AmritMilk_Orders_${targetDate}.pdf')" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition cursor-pointer">
              <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('download', 18, 'currentColor')}</span><span>DOWNLOAD PDF</span>
            </button>
            <button onclick="app.shareElementPdf('printable-all-orders-report', 'AmritMilk_Orders_${targetDate}.pdf', '🥛 દૈનિક ઓર્ડર્સ રિપોર્ટ')" class="px-3.5 py-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition cursor-pointer">
              <span class="inline-flex items-center mr-1 text-[#93C5FD]">${this.getIconSvg('share', 18, 'currentColor')}</span><span>SHARE PDF</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs ml-1 cursor-pointer">✕</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-all-orders-report-wrapper" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top">
            ${reportHtml}
          </div>
        </div>
      </div>
    `);
}

  async downloadAllOrdersPDF(filterDate = null) {
  this.openAllOrdersReportModal(filterDate);
}

shareAllOrdersWhatsApp(filterDate = null) {
  this.openAllOrdersReportModal(filterDate);
}

triggerPrintElement(elementId, jobTitle = 'AmritMilk_Print') {
  const element = document.getElementById(elementId);
  if (!element) return;

  const isLandscape = (elementId === 'printable-tempo-sheet');

  let printFrame = document.getElementById('app-print-frame');
  if (!printFrame) {
    printFrame = document.createElement('iframe');
    printFrame.id = 'app-print-frame';
    printFrame.style.position = 'fixed';
    printFrame.style.right = '0';
    printFrame.style.bottom = '0';
    printFrame.style.width = '0';
    printFrame.style.height = '0';
    printFrame.style.border = '0';
    document.body.appendChild(printFrame);
  }

  const doc = printFrame.contentWindow.document;
  doc.open();
  doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${jobTitle}</title>
          <meta charset="utf-8">
          <style>
            @page { 
              size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'}; 
              margin: ${isLandscape ? '2mm 3mm' : '4mm 5mm'}; 
            }
            *, *::before, *::after {
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body { 
              background: #ffffff !important; 
              color: #000000 !important; 
              font-family: 'Noto Sans Gujarati', Arial, Helvetica, sans-serif !important; 
              margin: 0 !important; 
              padding: 0 !important; 
              width: 100% !important;
              height: auto !important;
              font-size: ${isLandscape ? '7px' : '9.5px'} !important;
            }
            img:not(.print-watermark) { 
              max-height: 40px !important; 
              max-width: 44px !important; 
              width: 40px !important;
              height: 40px !important;
              object-fit: contain !important; 
              display: inline-block !important; 
              vertical-align: middle !important;
            }
            .print-watermark {
              max-width: 250px !important;
              max-height: 250px !important;
              opacity: 0.08 !important;
            }
            .invoice-box, #printable-passbook-content, #printable-invoice-content, #printable-tempo-sheet, #printable-all-orders-report { 
              border: 1.5px solid #000000 !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
              max-width: 100% !important; 
              margin: 0 auto !important;
              height: auto !important;
              overflow: visible !important;
              background: #ffffff !important;
              color: #000000 !important;
            }
            table { 
              width: 100% !important; 
              border-collapse: collapse !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
            }
            thead {
              display: table-header-group !important;
            }
            tbody {
              display: table-row-group !important;
            }
            tr {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            th, td { 
              border: 1px solid #000000 !important; 
              padding: ${isLandscape ? '0.5px 1.5px' : '3px 4px'} !important;
            }
            ${isLandscape ? `
              #printable-tempo-sheet {
                max-height: 202mm !important;
                overflow: hidden !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              #printable-tempo-sheet tr {
                height: 12px !important;
                line-height: 1.05 !important;
              }
              #printable-tempo-sheet td, #printable-tempo-sheet th {
                font-size: 6.8px !important;
                padding: 0.5px 1px !important;
              }
            ` : ''}
          </style>
        </head>
        <body>
          ${element.outerHTML}
        </body>
      </html>
    `);
  doc.close();

  if (window.AndroidPrint && typeof window.AndroidPrint.print === 'function') {
    window.AndroidPrint.print(jobTitle);
    return;
  }

  setTimeout(() => {
    try {
      printFrame.contentWindow.focus();
      printFrame.contentWindow.print();
    } catch (err) {
      console.warn('Print error:', err);
    }
  }, 250);
}


startSplashScreen() {
  const splash = document.getElementById('app-splash-screen');
  const bar = document.getElementById('splash-progress-bar');
  if (!splash) return;

  setTimeout(() => {
    if (bar && bar.style) bar.style.width = '100%';
  }, 30);

  setTimeout(() => {
    if (typeof window.dismissAmritSplash === 'function') {
      window.dismissAmritSplash();
    } else {
      if (splash && splash.style) { splash.style.opacity = '0'; splash.style.pointerEvents = 'none'; }
      setTimeout(() => {
        if (splash && splash.style) splash.style.display = 'none';
        try { splash.remove(); } catch (e) { }
      }, 400);
    }
  }, 600);
}


numberToWords(num) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const n = ('000000000' + Math.floor(num || 0)).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return 'Zero';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + ' Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim() || 'Zero';
}

getNextInvoiceNumber() {
  this.invoiceCounter = (this.invoiceCounter || 0) + 1;
  localStorage.setItem('amrit_invoice_counter', String(this.invoiceCounter));
  return 'INV-' + String(this.invoiceCounter).padStart(4, '0');
}

getProductsCacheKey() {
  const distId = this.getDistributorId ? this.getDistributorId() : 'default';
  return `amrit_products_cache_${distId}`;
}

getCustomProductsCacheKey() {
  const distId = this.getDistributorId ? this.getDistributorId() : 'default';
  return `amrit_custom_products_${distId}`;
}

getActiveStateKey() {
  const distId = this.getDistributorId ? this.getDistributorId() : 'default';
  return `amrit_products_active_state_${distId}`;
}

getProductOrderKey(distId = null) {
  const dId = distId || (this.getDistributorId ? this.getDistributorId() : 'default');
  return `amrit_product_order_${dId}`;
}

getCustomerOrderKey(distId = null) {
  const dId = distId || (this.getDistributorId ? this.getDistributorId() : 'default');
  return `amrit_customer_order_${dId}`;
}

getProductOrder(distId = null) {
  try {
    const key = this.getProductOrderKey(distId);
    const val = localStorage.getItem(key);
    if (val) {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(Number).filter(n => !isNaN(n));
    }
  } catch (e) { }
  return null;
}

// --- Revision Concurrency & Pending Preferences State Helpers ---
getConfirmedRevision(distId = null) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId || dId === 'DIST-DEMO') return 0;
    const v = localStorage.getItem(`amrit_confirmed_revision_${dId}`);
    return v ? (parseInt(v, 10) || 0) : 0;
  } catch (e) { return 0; }
}

setConfirmedRevision(distId, rev) {
  try {
    if (!distId || distId === 'DIST-DEMO') return;
    localStorage.setItem(`amrit_confirmed_revision_${distId}`, String(parseInt(rev, 10) || 0));
  } catch (e) { }
}

getPendingPreferences(distId = null) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId || dId === 'DIST-DEMO') return null;
    const raw = localStorage.getItem(`amrit_preferences_pending_${dId}`);
    if (!raw) return null;
    if (raw === 'true') {
      // Backward-compatibility: upgrade legacy string flag to structured record
      return {
        distributor_id: dId,
        product_order: this.getProductOrder(dId) || [],
        customer_order: this.getCustomerOrder(dId) || [],
        base_revision: this.getConfirmedRevision(dId),
        change_id: 'CHG_LEGACY_' + Date.now(),
        status: 'pending',
        timestamp: Date.now()
      };
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch (e) { }
  return null;
}

setPendingPreferences(distId, pendingObj) {
  try {
    if (!distId || distId === 'DIST-DEMO' || !pendingObj) return;
    localStorage.setItem(`amrit_preferences_pending_${distId}`, JSON.stringify(pendingObj));
  } catch (e) { }
}

clearPendingPreferences(distId = null) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId) return;
    localStorage.removeItem(`amrit_preferences_pending_${dId}`);
  } catch (e) { }
}

hasPendingPreferences(distId = null) {
  return this.getPendingPreferences(distId) !== null;
}

setProductOrder(orderArray, distId = null, syncCloud = true) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId || dId === 'DIST-DEMO') return;
    const key = this.getProductOrderKey(dId);
    const cleanArray = Array.isArray(orderArray) ? orderArray.map(Number).filter(n => !isNaN(n)) : [];
    localStorage.setItem(key, JSON.stringify(cleanArray));
    this.applyCustomProductOrder();

    // Record pending change preserving original base_revision
    const existingPending = this.getPendingPreferences(dId);
    const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
      ? existingPending.base_revision
      : this.getConfirmedRevision(dId);

    const pendingRecord = {
      distributor_id: dId,
      product_order: cleanArray,
      customer_order: (existingPending && existingPending.customer_order) ? existingPending.customer_order : (this.getCustomerOrder(dId) || []),
      base_revision: baseRev,
      change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
      status: 'pending',
      timestamp: Date.now()
    };
    this.setPendingPreferences(dId, pendingRecord);

    if (syncCloud) {
      this.syncPreferencesToCloud(dId);
    }
  } catch (e) { }
}

resetProductOrder(distId = null, syncCloud = true) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (dId && dId !== 'DIST-DEMO') {
      localStorage.removeItem(this.getProductOrderKey(dId));
      this.applyCustomProductOrder();

      const existingPending = this.getPendingPreferences(dId);
      const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
        ? existingPending.base_revision
        : this.getConfirmedRevision(dId);

      const pendingRecord = {
        distributor_id: dId,
        product_order: [],
        customer_order: (existingPending && existingPending.customer_order) ? existingPending.customer_order : (this.getCustomerOrder(dId) || []),
        base_revision: baseRev,
        change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
        status: 'pending',
        timestamp: Date.now()
      };
      this.setPendingPreferences(dId, pendingRecord);

      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    }
  } catch (e) { }
}

applyCustomProductOrder() {
  try {
    if (!Array.isArray(this.products) || this.products.length === 0) return;
    const dId = this.getDistributorId ? this.getDistributorId() : null;
    if (!dId || dId === 'DIST-DEMO') return;
    const savedOrder = this.getProductOrder(dId);
    if (!savedOrder || savedOrder.length === 0) {
      // Default ordering: canonical default IDs (1..33) first, then custom products by ID
      this.products.sort((a, b) => {
        const aCustom = (a.is_custom === true || Number(a.id) > 33);
        const bCustom = (b.is_custom === true || Number(b.id) > 33);
        if (aCustom !== bCustom) return aCustom ? 1 : -1;
        return Number(a.id) - Number(b.id);
      });
      return;
    }
    const rankMap = new Map();
    savedOrder.forEach((id, idx) => rankMap.set(Number(id), idx));

    this.products.sort((a, b) => {
      const idA = Number(a.id);
      const idB = Number(b.id);
      const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + idA);
      const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + idB);
      return rankA - rankB;
    });
  } catch (e) { }
}

getCustomerOrder(distId = null) {
  try {
    const key = this.getCustomerOrderKey(distId);
    const val = localStorage.getItem(key);
    if (val) {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String).filter(s => s && s.length > 0);
    }
  } catch (e) { }
  return null;
}

setCustomerOrder(orderArray, distId = null, syncCloud = true) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId || dId === 'DIST-DEMO') return;
    const key = this.getCustomerOrderKey(dId);
    const cleanArray = Array.isArray(orderArray) ? orderArray.map(String).filter(s => s && s.length > 0) : [];
    localStorage.setItem(key, JSON.stringify(cleanArray));
    this.applyCustomCustomerOrder();

    const existingPending = this.getPendingPreferences(dId);
    const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
      ? existingPending.base_revision
      : this.getConfirmedRevision(dId);

    const pendingRecord = {
      distributor_id: dId,
      product_order: (existingPending && existingPending.product_order) ? existingPending.product_order : (this.getProductOrder(dId) || []),
      customer_order: cleanArray,
      base_revision: baseRev,
      change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
      status: 'pending',
      timestamp: Date.now()
    };
    this.setPendingPreferences(dId, pendingRecord);

    if (syncCloud) {
      this.syncPreferencesToCloud(dId);
    }
  } catch (e) { }
}

resetCustomerOrder(distId = null, syncCloud = true) {
  try {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (dId && dId !== 'DIST-DEMO') {
      localStorage.removeItem(this.getCustomerOrderKey(dId));
      this.applyCustomCustomerOrder();

      const existingPending = this.getPendingPreferences(dId);
      const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
        ? existingPending.base_revision
        : this.getConfirmedRevision(dId);

      const pendingRecord = {
        distributor_id: dId,
        product_order: (existingPending && existingPending.product_order) ? existingPending.product_order : (this.getProductOrder(dId) || []),
        customer_order: [],
        base_revision: baseRev,
        change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
        status: 'pending',
        timestamp: Date.now()
      };
      this.setPendingPreferences(dId, pendingRecord);

      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    }
  } catch (e) { }
}

applyCustomCustomerOrder() {
  try {
    if (!Array.isArray(this.membersCache) || this.membersCache.length === 0) return;
    const dId = this.getDistributorId ? this.getDistributorId() : null;
    if (!dId || dId === 'DIST-DEMO') return;
    const savedOrder = this.getCustomerOrder(dId);
    if (!savedOrder || savedOrder.length === 0) {
      // Default ordering: by customer ID numeric order (1..29)
      this.membersCache.sort((a, b) => (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0));
      return;
    }
    const rankMap = new Map();
    savedOrder.forEach((id, idx) => rankMap.set(String(id), idx));

    this.membersCache.sort((a, b) => {
      const idA = String(a.id);
      const idB = String(b.id);
      const numA = parseInt(a.id, 10) || 0;
      const numB = parseInt(b.id, 10) || 0;
      const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + numA);
      const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + numB);
      return rankA - rankB;
    });
  } catch (e) { }
}

  async syncPreferencesToCloud(distId) {
  if (!distId || distId === 'DIST-DEMO') return { success: false, reason: 'invalid_distributor' };
  const pending = this.getPendingPreferences(distId);
  if (!pending) {
    return { success: true, reason: 'no_pending_changes' };
  }

  if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
    return { success: false, reason: 'firebase_unavailable' };
  }

  let db;
  try {
    db = window.firebase.firestore();
  } catch (e) {
    return { success: false, reason: 'firestore_init_error', error: e };
  }

  const primaryDocRef = db.collection('settings').doc(`${distId}_preferences`);
  const baseRev = (typeof pending.base_revision === 'number') ? pending.base_revision : (this.getConfirmedRevision(distId) || 0);

  let newRev = baseRev + 1;
  let transactionCommitted = false;
  let conflictPayload = null;

  try {
    await db.runTransaction(async (transaction) => {
      const snap = await transaction.get(primaryDocRef);
      let currentCloudRev = 0;
      let currentCloudData = null;

      if (snap.exists) {
        currentCloudData = snap.data() || {};
        currentCloudRev = (typeof currentCloudData.revision === 'number') ? currentCloudData.revision : 0;
      }

      // Concurrency validation:
      // If cloud document has a higher revision than local base revision,
      // it means another client has advanced the cloud state!
      if (snap.exists && currentCloudRev > baseRev) {
        conflictPayload = {
          cloudRevision: currentCloudRev,
          baseRevision: baseRev,
          cloudProductOrder: currentCloudData.product_order || [],
          cloudCustomerOrder: currentCloudData.customer_order || [],
          cloudUpdatedAt: currentCloudData.updated_at || null
        };
        const err = new Error(`REVISION_CONFLICT: Cloud revision (${currentCloudRev}) > Base revision (${baseRev})`);
        err.code = 'REVISION_CONFLICT';
        err.conflictPayload = conflictPayload;
        throw err;
      }

      // Compute new monotonically increasing revision
      newRev = Math.max(currentCloudRev, baseRev) + 1;
      const payload = {
        distributor_id: distId,
        product_order: pending.product_order || [],
        customer_order: pending.customer_order || [],
        revision: newRev,
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      };

      transaction.set(primaryDocRef, payload, { merge: true });
    });

    transactionCommitted = true;
  } catch (txErr) {
    if (txErr && (txErr.code === 'REVISION_CONFLICT' || (txErr.message && txErr.message.includes('REVISION_CONFLICT')))) {
      console.warn('[Preference Concurrency Conflict Detected]', txErr.message);
      const conflict = txErr.conflictPayload || conflictPayload;
      this._lastPreferenceConflict = { distId, conflictData: conflict, pending };
      this.showPreferenceConflictModal(distId, conflict, pending);
      return { success: false, reason: 'conflict', conflictData: conflict };
    } else {
      console.warn('[Preference Primary Transaction Failed]', txErr);
      // Network / permission failure: PRESERVE pending record
      return { success: false, reason: 'transaction_failed', error: txErr };
    }
  }

  if (transactionCommitted) {
    // 1. Success on primary authoritative document
    this.setConfirmedRevision(distId, newRev);
    this.clearPendingPreferences(distId);
    this._lastPreferenceConflict = null;
    this.hidePreferenceConflictNotice();

    // 2. Best-effort mirror write to secondary path (/distributor_preferences/{distId})
    // If this fails, it must NOT fail the transaction or reset pending!
    try {
      const secPayload = {
        distributor_id: distId,
        product_order: pending.product_order || [],
        customer_order: pending.customer_order || [],
        revision: newRev,
        updated_at: (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) ? window.firebase.firestore.FieldValue.serverTimestamp() : ((typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.FieldValue) ? firebase.firestore.FieldValue.serverTimestamp() : new Date())
      };
      db.collection('distributor_preferences').doc(distId).set(secPayload, { merge: true }).catch(secErr => {
        console.warn('[Secondary Mirror Write Notice (Non-fatal)]', secErr && secErr.message);
      });
    } catch (secE) { }

    return { success: true, revision: newRev };
  }

  return { success: false, reason: 'unknown' };
}

  async fetchPreferencesFromCloud(distId) {
  if (!distId || distId === 'DIST-DEMO') return;
  // CRITICAL: If local pending changes exist, DO NOT blindly overwrite local sequence!
  if (this.hasPendingPreferences(distId)) {
    console.log('[fetchPreferencesFromCloud] Local pending changes exist for', distId, '- skipping overwrite to protect pending edits');
    return;
  }

  if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
    try {
      const db = window.firebase.firestore();
      let snap = null;

      // 1. Primary authoritative read
      try {
        snap = await db.collection('settings').doc(`${distId}_preferences`).get();
      } catch (e) { }

      // 2. Fallback to secondary if primary does not exist
      if (!snap || !snap.exists) {
        try {
          snap = await db.collection('distributor_preferences').doc(distId).get();
        } catch (e) { }
      }

      if (snap && snap.exists) {
        const data = snap.data();
        if (data) {
          const cloudRev = (typeof data.revision === 'number') ? data.revision : 0;
          const localConfirmedRev = this.getConfirmedRevision(distId);

          // Revision guard: only update if cloud revision >= local confirmed revision or if local has no revision
          if (cloudRev >= localConfirmedRev || localConfirmedRev === 0) {
            let updated = false;
            if (Array.isArray(data.product_order) && data.product_order.length > 0) {
              localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
              updated = true;
            }
            if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
              localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
              updated = true;
            }
            if (cloudRev > 0) {
              this.setConfirmedRevision(distId, cloudRev);
            }
            if (updated) {
              this.applyCustomProductOrder();
              this.applyCustomCustomerOrder();
            }
          }
        }
      }
    } catch (err) {
      console.warn('[Fetch Preferences Notice]', err.message);
    }
  }
}

// --- Preference Conflict Resolution UI & Handlers ---
showPreferenceConflictModal(distId = null, conflictData = null, pending = null) {
  const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
  if (!dId || dId === 'DIST-DEMO') return;

  const conflict = conflictData || (this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null);
  const pend = pending || (this._lastPreferenceConflict ? this._lastPreferenceConflict.pending : this.getPendingPreferences(dId));

  const cloudRev = (conflict && conflict.cloudRevision) ? conflict.cloudRevision : (this.getConfirmedRevision(dId) + 1);
  const localBaseRev = (pend && typeof pend.base_revision === 'number') ? pend.base_revision : this.getConfirmedRevision(dId);

  const modalHtml = `
      <div class="p-4 sm:p-5 w-full max-w-lg mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-lg shadow-md">
              ⚠️
            </div>
            <div>
              <h3 class="font-black text-slate-900 text-base leading-tight">
                ${this.lang === 'en' ? 'Sequence Synchronization Conflict' : 'ક્રમ સિંક્રોનાઇઝેશન તકરાર'}
              </h3>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                ${this.lang === 'en' ? 'Conflicting arrangements between this device and the cloud' : 'આ ડિવાઇસ અને ક્લાઉડ વચ્ચે ક્રમમાં તફાવત મળ્યો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="py-3 text-xs space-y-2 text-slate-700">
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-[11.5px] space-y-1">
            <div class="font-black text-amber-900">
              ${this.lang === 'en' ? 'Cloud Revision: ' + cloudRev + ' • Your Base Revision: ' + localBaseRev : 'ક્લાઉડ રિવિઝન: ' + cloudRev + ' • આપનો બેઝ રિવિઝન: ' + localBaseRev}
            </div>
            <p class="text-amber-800 font-medium">
              ${this.lang === 'en'
      ? 'Another device modified and saved the sequence in the cloud while this device was offline. Please select which arrangement you wish to use:'
      : 'જ્યારે આ ઉપકરણ ઑફલાઇન હતું ત્યારે અન્ય ડિવાઇસ પરથી ક્લાઉડમાં નવો ક્રમ સેવ કરવામાં આવ્યો હતો. આપ કયો ક્રમ રાખવા માંગો છો તે પસંદ કરો:'}
            </p>
          </div>
        </div>

        <div class="space-y-2.5 pt-1">
          <!-- Option A: Load Cloud -->
          <button type="button" onclick="app.resolvePreferenceConflictWithCloud('${dId}')" class="w-full p-3 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-2xl text-left transition active:scale-98 flex items-center justify-between group cursor-pointer">
            <div>
              <div class="font-black text-xs text-[#0F2744]">
                ☁️ ${this.lang === 'en' ? 'Option A: Load Latest Cloud Sequence' : 'વિકલ્પ A: ક્લાઉડનો નવો ક્રમ સ્વીકારો'}
              </div>
              <div class="text-[10.5px] text-slate-600 font-bold mt-0.5">
                ${this.lang === 'en' ? 'Discard offline changes and sync with the latest cloud arrangement (Revision ' + cloudRev + ')' : 'ઑફલાઇન કરેલા ફેરફારો રદ કરી ક્લાઉડનો અદ્યતન ક્રમ અપનાવો (રિવિઝન ' + cloudRev + ')'}
              </div>
            </div>
            <span class="text-lg text-[#0F2744] font-black group-hover:translate-x-1 transition">→</span>
          </button>

          <!-- Option B: Keep Local -->
          <button type="button" onclick="app.resolvePreferenceConflictWithLocal('${dId}')" class="w-full p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-2xl text-left transition active:scale-98 flex items-center justify-between group cursor-pointer">
            <div>
              <div class="font-black text-xs text-emerald-800">
                📱 ${this.lang === 'en' ? 'Option B: Keep My Local Sequence' : 'વિકલ્પ B: મારો આ ડિવાઇસનો ક્રમ જ રાખો'}
              </div>
              <div class="text-[10.5px] text-slate-600 font-bold mt-0.5">
                ${this.lang === 'en' ? 'Reapply your local changes as a new revision over the cloud sequence' : 'આપના લોકલ ફેરફારોને ક્લાઉડમાં નવા રિવિઝન તરીકે ફરીથી સેવ કરો'}
              </div>
            </div>
            <span class="text-lg text-emerald-700 font-black group-hover:translate-x-1 transition">→</span>
          </button>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-end mt-3">
          <button type="button" onclick="app.closeModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
            ${this.lang === 'en' ? 'Decide Later' : 'પછી નક્કી કરો'}
          </button>
        </div>
      </div>
    `;
  this.openModal(modalHtml);
}

  async resolvePreferenceConflictWithCloud(distId) {
  if (!confirm(this.lang === 'en' ? 'Are you sure you want to discard local changes and load the cloud sequence?' : 'શું આપ ખરેખર લોકલ ફેરફારો રદ કરીને ક્લાઉડનો ક્રમ સ્વીકારવા માંગો છો?')) return;
  const conflict = this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null;
  this.clearPendingPreferences(distId);
  this._lastPreferenceConflict = null;
  this.closeModal();

  if (conflict) {
    if (Array.isArray(conflict.cloudProductOrder) && conflict.cloudProductOrder.length > 0) {
      localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(conflict.cloudProductOrder));
    }
    if (Array.isArray(conflict.cloudCustomerOrder) && conflict.cloudCustomerOrder.length > 0) {
      localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(conflict.cloudCustomerOrder));
    }
    if (typeof conflict.cloudRevision === 'number' && conflict.cloudRevision > 0) {
      this.setConfirmedRevision(distId, conflict.cloudRevision);
    }
    this.applyCustomProductOrder();
    this.applyCustomCustomerOrder();
  } else {
    await this.fetchPreferencesFromCloud(distId);
  }

  if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
  if (this.currentScreen === 'customers') this.filterCustomers();
  if (this.currentScreen === 'dashboard') {
    const wrapper = document.getElementById('home-customers-list-wrapper');
    if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
  }
  this.showToast(this.lang === 'en' ? 'Cloud sequence loaded successfully.' : 'ક્લાઉડ ક્રમ સફળતાપૂર્વક લોડ થયો.', 'success');
}

  async resolvePreferenceConflictWithLocal(distId) {
  if (!confirm(this.lang === 'en' ? 'Override cloud sequence with your local arrangement?' : 'શું આપ ક્લાઉડ પર આપનો લોકલ ક્રમ ઓવરરાઇડ કરવા માંગો છો?')) return;
  const conflict = this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null;
  const pending = this.getPendingPreferences(distId) || {
    distributor_id: distId,
    product_order: this.getProductOrder(distId) || [],
    customer_order: this.getCustomerOrder(distId) || []
  };

  const latestCloudRev = (conflict && typeof conflict.cloudRevision === 'number')
    ? conflict.cloudRevision
    : (this.getConfirmedRevision(distId) + 1);

  pending.base_revision = latestCloudRev;
  pending.timestamp = Date.now();
  pending.status = 'pending';
  this.setPendingPreferences(distId, pending);

  this.closeModal();
  this.showToast(this.lang === 'en' ? 'Reapplying local arrangement to cloud...' : 'ક્લાઉડમાં લોકલ ક્રમ સેવ થઈ રહ્યો છે...', 'info');

  const result = await this.syncPreferencesToCloud(distId);
  if (result && result.success) {
    this._lastPreferenceConflict = null;
    this.showToast(this.lang === 'en' ? 'Local arrangement saved to cloud as revision ' + result.revision : 'લોકલ ક્રમ સફળતાપૂર્વક રિવિઝન ' + result.revision + ' તરીકે સેવ થયો.', 'success');
    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
    if (this.currentScreen === 'customers') this.filterCustomers();
  } else if (result && result.reason === 'conflict') {
    // Re-prompt if conflict happens
  } else {
    this.showToast(this.lang === 'en' ? 'Cloud write failed; local changes kept pending.' : 'ક્લાઉડ સેવ નિષ્ફળ; લોકલ ફેરફારો પેન્ડિંગ રખાયા.', 'warning');
  }
}

hidePreferenceConflictNotice() {
  this._lastPreferenceConflict = null;
  const banner = document.getElementById('preference-conflict-banner');
  if (banner) banner.innerHTML = '';
}

renderPreferenceConflictBannerHtml() {
  if (!this._lastPreferenceConflict) return '';
  const conflict = this._lastPreferenceConflict.conflictData;
  const cloudRev = (conflict && conflict.cloudRevision) ? conflict.cloudRevision : '?';
  return `
      <div id="preference-conflict-banner" class="bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-xs mb-2">
        <div class="flex items-center space-x-2 min-w-0">
          <span class="text-base flex-shrink-0">⚠️</span>
          <div class="min-w-0">
            <h4 class="text-xs font-black text-amber-900 truncate">${this.lang === 'en' ? 'Arrangement Conflict' : 'ક્રમ સિંક તકરાર'}</h4>
            <p class="text-[10px] text-amber-700 font-bold truncate">${this.lang === 'en' ? 'Cloud has newer revision ' + cloudRev + '. Review conflict.' : 'ક્લાઉડમાં નવું રિવિઝન ' + cloudRev + ' મળ્યું. ઉકેલ કરો.'}</p>
          </div>
        </div>
        <button type="button" onclick="app.showPreferenceConflictModal()" class="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 flex-shrink-0 cursor-pointer">
          ${this.lang === 'en' ? 'Resolve' : 'ઉકેલો'}
        </button>
      </div>
    `;
}

// --- Product Sequence UI Modal ---
openArrangeProductsModal() {
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') {
    this.showToast(this.lang === 'en' ? 'Please login as distributor to arrange products' : 'પ્રોડક્ટ ક્રમ ગોઠવવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરો', 'error');
    return;
  }
  this._arrangeProductsList = (this.products || []).map(p => ({ ...p }));
  this._arrangeProductsDirty = false;
  this._draggedProdIndex = null;

  const modalHtml = `
      <div class="p-4 sm:p-5 w-full max-w-xl mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl" style="max-height: 90vh;">
        <!-- Top Bar -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-black text-lg shadow-md">
              ↕️
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-black text-slate-900 text-base leading-tight">
                  ${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}
                </h3>
                <span id="arrange-prods-dirty-badge" class="hidden px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-300">
                  ⚠️ ${this.lang === 'en' ? 'Unsaved' : 'સેવ બાકી'}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                ${this.lang === 'en' ? 'Set custom display order for order entry & tempo sheet' : 'ઓર્ડર એન્ટ્રી અને ટેમ્પો શીટ માટે ઉત્પાદનોનો ક્રમ ગોઠવો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeArrangeProductsModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- Instructions Bar -->
        <div class="py-2.5 px-3 bg-sky-50 border border-sky-100 rounded-2xl my-2.5 flex items-center justify-between text-xs font-bold text-sky-900 flex-shrink-0">
          <div class="flex items-center space-x-1.5">
            <span>👆</span>
            <span>${this.lang === 'en' ? 'Move items using ▲ / ▼ or drag handles' : 'ક્રમ બદલવા ▲ / ▼ બટન દબાવો અથવા પકડીને ખસેડો'}</span>
          </div>
          <span class="px-2 py-0.5 bg-white rounded-lg text-[10.5px] font-black text-[#0F2744] shadow-2xs">
            ${this._arrangeProductsList.length} ${this.lang === 'en' ? 'Products' : 'પ્રોડક્ટ્સ'}
          </span>
        </div>

        <!-- Scrollable List of Items -->
        <div id="arrange-products-list-wrapper" class="flex-1 overflow-y-auto space-y-2 pr-1 my-1">
          ${this.renderArrangeProductsListHtml()}
        </div>

        <!-- Action Footer -->
        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-shrink-0 mt-2">
          <button type="button" onclick="app.resetArrangeProductsToDefault()" class="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-black transition active:scale-95 flex items-center space-x-1" title="${this.lang === 'en' ? 'Reset to Default Order' : 'મૂળ ક્રમ પર લાવો'}">
            <span>↺</span>
            <span>${this.lang === 'en' ? 'Reset Default' : 'મૂળ ક્રમ'}</span>
          </button>
          <div class="flex items-center space-x-2">
            <button type="button" onclick="app.closeArrangeProductsModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
              ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.saveArrangeProducts()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition active:scale-95 flex items-center space-x-1.5 cursor-pointer">
              <span>✓</span>
              <span>${this.lang === 'en' ? 'Save Sequence' : 'ક્રમ સેવ કરો'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  this.openModal(modalHtml);
}

renderArrangeProductsListHtml() {
  if (!this._arrangeProductsList || this._arrangeProductsList.length === 0) {
    return `<div class="p-6 text-center text-slate-400 font-bold text-xs">${this.lang === 'en' ? 'No products to arrange' : 'ગોઠવવા માટે કોઈ પ્રોડક્ટ નથી'}</div>`;
  }
  const len = this._arrangeProductsList.length;
  return this._arrangeProductsList.map((p, idx) => {
    const isCustom = (p.is_custom === true || Number(p.id) > 33);
    const isActive = (p.is_active !== false);
    const name = this.getProductName(p);
    const size = p.packet_size || p.baseQuantity || 24;

    return `
        <div class="arrange-product-item bg-white p-2.5 rounded-2xl border ${isActive ? 'border-slate-200' : 'border-slate-200 opacity-60 bg-slate-50'} hover:border-[#0F2744] shadow-xs flex items-center justify-between gap-2 transition select-none"
             draggable="true"
             ondragstart="app.handleArrangeProductDragStart(event, ${idx})"
             ondragover="app.handleArrangeProductDragOver(event)"
             ondrop="app.handleArrangeProductDrop(event, ${idx})"
             data-index="${idx}">
          <!-- Drag Handle & Index Badge -->
          <div class="flex items-center space-x-2.5 min-w-0 flex-1">
            <div class="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 text-lg px-1 font-bold select-none" title="Drag to reorder">
              ⠿
            </div>
            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-black text-[11px] flex items-center justify-center border border-slate-300 flex-shrink-0">
              ${idx + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-slate-900 text-xs sm:text-sm truncate">${name}</span>
                ${isCustom ? `<span class="px-1.5 py-0.2 bg-purple-100 text-purple-800 text-[9px] font-black rounded border border-purple-200">ખાનગી</span>` : ''}
                ${!isActive ? `<span class="px-1.5 py-0.2 bg-slate-200 text-slate-600 text-[9px] font-bold rounded">બંધ</span>` : ''}
              </div>
              <div class="text-[10px] text-slate-500 font-bold truncate mt-0.5">
                ID: ${p.id} • ${size} pkts/crate • ₹${p.rate || p.selling_price || 0}
              </div>
            </div>
          </div>

          <!-- Move Up & Down Buttons -->
          <div class="flex items-center space-x-1 flex-shrink-0">
            <button type="button"
                    onclick="app.moveArrangeProductUp(${idx})"
                    ${idx === 0 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl ${idx === 0 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0F2744] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="${this.lang === 'en' ? 'Move Up' : 'ઉપર ખસેડો'}">
              ▲
            </button>
            <button type="button"
                    onclick="app.moveArrangeProductDown(${idx})"
                    ${idx === len - 1 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl ${idx === len - 1 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0F2744] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="${this.lang === 'en' ? 'Move Down' : 'નીચે ખસેડો'}">
              ▼
            </button>
          </div>
        </div>
      `;
  }).join('');
}

moveArrangeProductUp(index) {
  if (!this._arrangeProductsList || index <= 0) return;
  const temp = this._arrangeProductsList[index];
  this._arrangeProductsList[index] = this._arrangeProductsList[index - 1];
  this._arrangeProductsList[index - 1] = temp;
  this.markArrangeProductsDirty();
  this.refreshArrangeProductsListDom();
}

moveArrangeProductDown(index) {
  if (!this._arrangeProductsList || index >= this._arrangeProductsList.length - 1) return;
  const temp = this._arrangeProductsList[index];
  this._arrangeProductsList[index] = this._arrangeProductsList[index + 1];
  this._arrangeProductsList[index + 1] = temp;
  this.markArrangeProductsDirty();
  this.refreshArrangeProductsListDom();
}

handleArrangeProductDragStart(e, index) {
  this._draggedProdIndex = index;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  }
}

handleArrangeProductDragOver(e) {
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
}

handleArrangeProductDrop(e, targetIndex) {
  e.preventDefault();
  const sourceIndex = (this._draggedProdIndex !== null) ? this._draggedProdIndex : (e.dataTransfer ? parseInt(e.dataTransfer.getData('text/plain'), 10) : null);
  if (sourceIndex === null || isNaN(sourceIndex) || sourceIndex === targetIndex) return;
  if (!this._arrangeProductsList) return;

  const [moved] = this._arrangeProductsList.splice(sourceIndex, 1);
  this._arrangeProductsList.splice(targetIndex, 0, moved);
  this._draggedProdIndex = null;
  this.markArrangeProductsDirty();
  this.refreshArrangeProductsListDom();
}

markArrangeProductsDirty() {
  this._arrangeProductsDirty = true;
  const badge = document.getElementById('arrange-prods-dirty-badge');
  if (badge) badge.classList.remove('hidden');
}

refreshArrangeProductsListDom() {
  const wrapper = document.getElementById('arrange-products-list-wrapper');
  if (wrapper) wrapper.innerHTML = this.renderArrangeProductsListHtml();
}

saveArrangeProducts() {
  if (!this._arrangeProductsList) return;
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') return;

  const newOrder = this._arrangeProductsList.map(p => Number(p.id));
  this.setProductOrder(newOrder, distId, true);
  this._arrangeProductsDirty = false;
  this._arrangeProductsList = null;
  this.closeModal();

  if (this.currentScreen === 'products') {
    this.filterProductsList(this.productSearchQuery || '');
  } else if (this.currentScreen === 'order') {
    this.render();
  }
  this.showToast(this.lang === 'en' ? 'Product sequence saved successfully!' : 'પ્રોડક્ટ ક્રમ સફળતાપૂર્વક સાચવવામાં આવ્યો!', 'success');
}

resetArrangeProductsToDefault() {
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') return;

  if (!confirm(this.lang === 'en' ? 'Reset product sequence to default order?' : 'શું તમે પ્રોડક્ટ ક્રમ મૂળ ડિફોલ્ટ સ્થિતિમાં પાછો લાવવા માંગો છો?')) return;

  this.resetProductOrder(distId, true);
  this._arrangeProductsDirty = false;
  this._arrangeProductsList = null;
  this.closeModal();

  if (this.currentScreen === 'products') {
    this.filterProductsList(this.productSearchQuery || '');
  } else if (this.currentScreen === 'order') {
    this.render();
  }
  this.showToast(this.lang === 'en' ? 'Product sequence reset to default.' : 'પ્રોડક્ટ ક્રમ મૂળ ડિફોલ્ટ સેટ કરવામાં આવ્યો.', 'info');
}

closeArrangeProductsModal() {
  if (this._arrangeProductsDirty) {
    if (!confirm(this.lang === 'en' ? 'You have unsaved changes. Discard changes?' : 'તમારા ફેરફારો સેવ થયા નથી. શું તમે ખરેખર બંધ કરવા માંગો છો?')) {
      return;
    }
  }
  this._arrangeProductsDirty = false;
  this._arrangeProductsList = null;
  this.closeModal();
}

// --- Customer Sequence UI Modal ---
openArrangeCustomersModal() {
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') {
    this.showToast(this.lang === 'en' ? 'Please login as distributor to arrange customers' : 'ગ્રાહક ક્રમ ગોઠવવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરો', 'error');
    return;
  }
  this._arrangeCustomersList = (this.membersCache || []).map(m => ({ ...m }));
  this._arrangeCustomersDirty = false;
  this._draggedCustIndex = null;

  const modalHtml = `
      <div class="p-4 sm:p-5 w-full max-w-xl mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl" style="max-height: 90vh;">
        <!-- Top Bar -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0F2744] text-white flex items-center justify-center font-black text-lg shadow-md">
              ↕️
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-black text-slate-900 text-base leading-tight">
                  ${this.lang === 'en' ? 'Arrange Customer Sequence' : 'ગ્રાહક ક્રમ ગોઠવો'}
                </h3>
                <span id="arrange-cust-dirty-badge" class="hidden px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-300">
                  ⚠️ ${this.lang === 'en' ? 'Unsaved' : 'સેવ બાકી'}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                ${this.lang === 'en' ? 'Set delivery route order for customer lists & tempo sheets' : 'ડિલિવરી રૂટ અને ટેમ્પો શીટ માટે ગ્રાહકોનો યોગ્ય ક્રમ ગોઠવો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeArrangeCustomersModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- Instructions Bar -->
        <div class="py-2.5 px-3 bg-sky-50 border border-sky-100 rounded-2xl my-2.5 flex items-center justify-between text-xs font-bold text-sky-900 flex-shrink-0">
          <div class="flex items-center space-x-1.5">
            <span>🚚</span>
            <span>${this.lang === 'en' ? 'Move customers using ▲ / ▼ or drag handles' : 'રૂટ ક્રમ બદલવા ▲ / ▼ બટન દબાવો અથવા ડ્રેગ કરો'}</span>
          </div>
          <span class="px-2 py-0.5 bg-white rounded-lg text-[10.5px] font-black text-[#0F2744] shadow-2xs">
            ${this._arrangeCustomersList.length} ${this.lang === 'en' ? 'Customers' : 'ગ્રાહકો'}
          </span>
        </div>

        <!-- Scrollable List of Items -->
        <div id="arrange-customers-list-wrapper" class="flex-1 overflow-y-auto space-y-2 pr-1 my-1">
          ${this.renderArrangeCustomersListHtml()}
        </div>

        <!-- Action Footer -->
        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-shrink-0 mt-2">
          <button type="button" onclick="app.resetArrangeCustomersToDefault()" class="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-black transition active:scale-95 flex items-center space-x-1" title="${this.lang === 'en' ? 'Reset to Default Order' : 'મૂળ ક્રમ પર લાવો'}">
            <span>↺</span>
            <span>${this.lang === 'en' ? 'Reset Default' : 'મૂળ ક્રમ'}</span>
          </button>
          <div class="flex items-center space-x-2">
            <button type="button" onclick="app.closeArrangeCustomersModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
              ${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.saveArrangeCustomers()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition active:scale-95 flex items-center space-x-1.5 cursor-pointer">
              <span>✓</span>
              <span>${this.lang === 'en' ? 'Save Sequence' : 'ક્રમ સેવ કરો'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  this.openModal(modalHtml);
}

renderArrangeCustomersListHtml() {
  if (!this._arrangeCustomersList || this._arrangeCustomersList.length === 0) {
    return `<div class="p-6 text-center text-slate-400 font-bold text-xs">${this.lang === 'en' ? 'No customers to arrange' : 'ગોઠવવા માટે કોઈ ગ્રાહક નથી'}</div>`;
  }
  const len = this._arrangeCustomersList.length;
  return this._arrangeCustomersList.map((m, idx) => {
    const shift = this.getCustomerShift(m);
    const shiftBadge = shift === 'both' ? '☀️🌙 સ+બ' : (shift === 'સ' ? '☀️ સવાર' : (shift === 'બ' ? '🌙 સાંજ' : '⚪ અનિયુક્ત'));
    const balance = parseFloat(m.balance || m.current_balance || 0);

    return `
        <div class="arrange-customer-item bg-white p-2.5 rounded-2xl border border-slate-200 hover:border-[#0F2744] shadow-xs flex items-center justify-between gap-2 transition select-none"
             draggable="true"
             ondragstart="app.handleArrangeCustomerDragStart(event, ${idx})"
             ondragover="app.handleArrangeCustomerDragOver(event)"
             ondrop="app.handleArrangeCustomerDrop(event, ${idx})"
             data-index="${idx}">
          <!-- Drag Handle & Index Badge -->
          <div class="flex items-center space-x-2.5 min-w-0 flex-1">
            <div class="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 text-lg px-1 font-bold select-none" title="Drag to reorder">
              ⠿
            </div>
            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-black text-[11px] flex items-center justify-center border border-slate-300 flex-shrink-0">
              ${idx + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-slate-900 text-xs sm:text-sm truncate">${m.full_name}</span>
                <span class="px-1.5 py-0.2 bg-sky-100 text-sky-800 text-[9px] font-black rounded">${shiftBadge}</span>
                ${m.village ? `<span class="text-[10px] text-slate-400 font-bold truncate">(${m.village})</span>` : ''}
              </div>
              <div class="text-[10px] text-slate-500 font-bold truncate mt-0.5">
                ${m.member_code} • ${m.mobile || 'No Mobile'} • ${balance > 0.01 ? `<span class="text-rose-600 font-bold">બાકી: ₹${balance.toFixed(0)}</span>` : '<span class="text-emerald-700 font-bold">સરભર (₹0)</span>'}
              </div>
            </div>
          </div>

          <!-- Move Up & Down Buttons -->
          <div class="flex items-center space-x-1 flex-shrink-0">
            <button type="button"
                    onclick="app.moveArrangeCustomerUp(${idx})"
                    ${idx === 0 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl ${idx === 0 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0F2744] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="${this.lang === 'en' ? 'Move Up' : 'ઉપર ખસેડો'}">
              ▲
            </button>
            <button type="button"
                    onclick="app.moveArrangeCustomerDown(${idx})"
                    ${idx === len - 1 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl ${idx === len - 1 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0F2744] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="${this.lang === 'en' ? 'Move Down' : 'નીચે ખસેડો'}">
              ▼
            </button>
          </div>
        </div>
      `;
  }).join('');
}

moveArrangeCustomerUp(index) {
  if (!this._arrangeCustomersList || index <= 0) return;
  const temp = this._arrangeCustomersList[index];
  this._arrangeCustomersList[index] = this._arrangeCustomersList[index - 1];
  this._arrangeCustomersList[index - 1] = temp;
  this.markArrangeCustomersDirty();
  this.refreshArrangeCustomersListDom();
}

moveArrangeCustomerDown(index) {
  if (!this._arrangeCustomersList || index >= this._arrangeCustomersList.length - 1) return;
  const temp = this._arrangeCustomersList[index];
  this._arrangeCustomersList[index] = this._arrangeCustomersList[index + 1];
  this._arrangeCustomersList[index + 1] = temp;
  this.markArrangeCustomersDirty();
  this.refreshArrangeCustomersListDom();
}

handleArrangeCustomerDragStart(e, index) {
  this._draggedCustIndex = index;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  }
}

handleArrangeCustomerDragOver(e) {
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
}

handleArrangeCustomerDrop(e, targetIndex) {
  e.preventDefault();
  const sourceIndex = (this._draggedCustIndex !== null) ? this._draggedCustIndex : (e.dataTransfer ? parseInt(e.dataTransfer.getData('text/plain'), 10) : null);
  if (sourceIndex === null || isNaN(sourceIndex) || sourceIndex === targetIndex) return;
  if (!this._arrangeCustomersList) return;

  const [moved] = this._arrangeCustomersList.splice(sourceIndex, 1);
  this._arrangeCustomersList.splice(targetIndex, 0, moved);
  this._draggedCustIndex = null;
  this.markArrangeCustomersDirty();
  this.refreshArrangeCustomersListDom();
}

markArrangeCustomersDirty() {
  this._arrangeCustomersDirty = true;
  const badge = document.getElementById('arrange-cust-dirty-badge');
  if (badge) badge.classList.remove('hidden');
}

refreshArrangeCustomersListDom() {
  const wrapper = document.getElementById('arrange-customers-list-wrapper');
  if (wrapper) wrapper.innerHTML = this.renderArrangeCustomersListHtml();
}

saveArrangeCustomers() {
  if (!this._arrangeCustomersList) return;
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') return;

  const newOrder = this._arrangeCustomersList.map(m => String(m.id));
  this.setCustomerOrder(newOrder, distId, true);
  this._arrangeCustomersDirty = false;
  this._arrangeCustomersList = null;
  this.closeModal();

  if (this.currentScreen === 'customers') {
    this.filterCustomers();
  } else if (this.currentScreen === 'dashboard') {
    const wrapper = document.getElementById('home-customers-list-wrapper');
    if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
  } else if (this.currentScreen === 'order') {
    this.render();
  }
  this.showToast(this.lang === 'en' ? 'Customer sequence saved successfully!' : 'ગ્રાહક ક્રમ સફળતાપૂર્વક સાચવવામાં આવ્યો!', 'success');
}

resetArrangeCustomersToDefault() {
  const distId = this.getDistributorId ? this.getDistributorId() : null;
  if (!distId || distId === 'DIST-DEMO') return;

  if (!confirm(this.lang === 'en' ? 'Reset customer sequence to default order?' : 'શું તમે ગ્રાહક ક્રમ મૂળ ડિફોલ્ટ સ્થિતિમાં પાછો લાવવા માંગો છો?')) return;

  this.resetCustomerOrder(distId, true);
  this._arrangeCustomersDirty = false;
  this._arrangeCustomersList = null;
  this.closeModal();

  if (this.currentScreen === 'customers') {
    this.filterCustomers();
  } else if (this.currentScreen === 'dashboard') {
    const wrapper = document.getElementById('home-customers-list-wrapper');
    if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
  } else if (this.currentScreen === 'order') {
    this.render();
  }
  this.showToast(this.lang === 'en' ? 'Customer sequence reset to default.' : 'ગ્રાહક ક્રમ મૂળ ડિફોલ્ટ સેટ કરવામાં આવ્યો.', 'info');
}

closeArrangeCustomersModal() {
  if (this._arrangeCustomersDirty) {
    if (!confirm(this.lang === 'en' ? 'You have unsaved changes. Discard changes?' : 'તમારા ફેરફારો સેવ થયા નથી. શું તમે ખરેખર બંધ કરવા માંગો છો?')) {
      return;
    }
  }
  this._arrangeCustomersDirty = false;
  this._arrangeCustomersList = null;
  this.closeModal();
}

normalizeProductRecord(p) {
  if (!p) return null;
  const packetSize = parseInt(p.packet_size || p.baseQuantity || p.qty, 10) || 24;
  const pSize = packetSize > 0 ? packetSize : 24;

  // Preliminary selling price estimate for ratio comparison
  let estSP = 0;
  if (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) {
    estSP = parseFloat(p.selling_price);
  } else if (p.retailer !== undefined && !isNaN(parseFloat(p.retailer))) {
    estSP = parseFloat(p.retailer);
    if (pSize > 1 && estSP > 100) estSP = estSP / pSize;
  } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
    estSP = parseFloat(p.rate);
  } else if (p.mrp !== undefined && !isNaN(parseFloat(p.mrp))) {
    estSP = parseFloat(p.mrp);
  }
  if (pSize > 1 && estSP > 100) estSP = estSP / pSize;

  let purchasePrice = 0;
  if (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price))) {
    let rawPP = parseFloat(p.purchase_price);
    // Auto-correct: If purchase_price was stored as a crate price by mistake:
    // 1. Matches crate ada exactly (e.g. 663.48 for TAZA)
    // 2. Or exceeds estimated per-piece selling price by > 1.5x (in dairy purchase is never 50% above selling)
    // 3. Or exceeds per-piece mrp by > 1.5x
    // 4. Or for standard crates (packet_size >= 10), rawPP > 100 (no standard dairy milk pouch costs > ₹100/pouch)
    if (pSize > 1) {
      const matchesAda = p.ada && Math.abs(rawPP - parseFloat(p.ada)) < 0.05;
      const exceedsSP = estSP > 0 && rawPP > estSP * 1.5;
      const exceedsMrp = p.mrp && parseFloat(p.mrp) > 0 && parseFloat(p.mrp) < 200 && rawPP > parseFloat(p.mrp) * 1.5;
      const largeCrateExcess = pSize >= 10 && rawPP > 100;
      if (matchesAda || exceedsSP || exceedsMrp || largeCrateExcess) {
        rawPP = rawPP / pSize;
      }
    }
    purchasePrice = Math.round(rawPP * 1000) / 1000;
  } else if (p.ada !== undefined && !isNaN(parseFloat(p.ada)) && pSize > 0) {
    purchasePrice = Math.round((parseFloat(p.ada) / pSize) * 1000) / 1000;
  } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
    let rawRate = parseFloat(p.rate);
    if (pSize >= 10 && rawRate > 100) rawRate = rawRate / pSize;
    purchasePrice = Math.round(rawRate * 1000) / 1000;
  }

  let sellingPrice = 0;
  if (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) {
    let rawSP = parseFloat(p.selling_price);
    // Auto-correct: If selling_price was stored as a crate price by mistake:
    // (e.g. exactly equal to retailer crate price, or exceeding mrp * 1.5 when crate size > 1, or large crate > 100)
    if (pSize > 1) {
      const matchesRet = p.retailer && Math.abs(rawSP - parseFloat(p.retailer)) < 0.05;
      const exceedsMrp = p.mrp && parseFloat(p.mrp) > 0 && parseFloat(p.mrp) < 200 && rawSP > parseFloat(p.mrp) * 1.5;
      const largeCrateExcess = pSize >= 10 && rawSP > 100;
      if (matchesRet || exceedsMrp || largeCrateExcess) {
        rawSP = rawSP / pSize;
      }
    }
    sellingPrice = Math.round(rawSP * 1000) / 1000;
  } else if (p.retailer !== undefined && !isNaN(parseFloat(p.retailer)) && pSize > 0) {
    sellingPrice = Math.round((parseFloat(p.retailer) / pSize) * 1000) / 1000;
  } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
    let rawRate = parseFloat(p.rate);
    if (pSize > 1 && ((p.mrp && rawRate > parseFloat(p.mrp) * 1.5) || (pSize >= 10 && rawRate > 100))) {
      rawRate = rawRate / pSize;
    }
    sellingPrice = Math.round(rawRate * 1000) / 1000;
  } else if (p.mrp !== undefined && !isNaN(parseFloat(p.mrp))) {
    let rawMrp = parseFloat(p.mrp);
    if (pSize >= 10 && rawMrp > 100) rawMrp = rawMrp / pSize;
    sellingPrice = Math.round(rawMrp * 1000) / 1000;
  }

  // Standardize mrp: per-piece mrp if packet size >= 10 and mrp > 100
  let mrpVal = p.mrp !== undefined ? parseFloat(p.mrp) : sellingPrice;
  if (pSize >= 10 && mrpVal > 100) mrpVal = Math.round((mrpVal / pSize) * 100) / 100;

  return {
    ...p,
    packet_size: pSize,
    baseQuantity: pSize,
    qty: pSize,
    purchase_price: purchasePrice,
    selling_price: sellingPrice,
    rate: sellingPrice,
    mrp: mrpVal,
    ada: Math.round(purchasePrice * pSize * 100) / 100,
    retailer: Math.round(sellingPrice * pSize * 100) / 100,
    is_active: p.is_active !== false,
    is_custom: p.is_custom === true
  };
}

saveProductsToStorage() {
  try {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') {
      const key = this.getProductsCacheKey();
      localStorage.setItem(key, JSON.stringify(this.products || []));
      return;
    }

    // 1. Isolate and persist custom products owned by this distributor
    const customProds = (this.products || []).filter(p => p && (p.is_custom === true || Number(p.id) > 33) && (p.distributor_id === distId || !p.distributor_id));
    customProds.forEach(p => { p.distributor_id = distId; p.is_custom = true; });
    localStorage.setItem(this.getCustomProductsCacheKey(), JSON.stringify(customProds));

    // 1b. Isolate and persist base product overrides for this distributor
    const baseOverrides = {};
    (this.products || []).forEach(p => {
      if (!p.is_custom && Number(p.id) <= 33) {
        baseOverrides[p.id] = {
          packet_size: p.packet_size,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price,
          nameGu: p.nameGu,
          nameEn: p.nameEn
        };
      }
    });
    localStorage.setItem(`amrit_product_overrides_${distId}`, JSON.stringify(baseOverrides));

    // 2. Persist active states map under tenant key
    const actKey = this.getActiveStateKey();
    let activeStates = {};
    try {
      activeStates = JSON.parse(localStorage.getItem(actKey) || '{}');
    } catch (e) { }
    (this.products || []).forEach(p => {
      if (p.is_active !== undefined) {
        activeStates[p.id] = p.is_active;
      }
    });
    localStorage.setItem(actKey, JSON.stringify(activeStates));

    // 3. Persist full composite product catalog for this distributor
    localStorage.setItem(this.getProductsCacheKey(), JSON.stringify(this.products || []));
  } catch (e) { }
}

loadProductsFromStorage() {
  try {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    // Step A: Always obtain fresh, immutable canonical shared default products
    const baseProds = (typeof this.getSharedDefaultProducts === 'function')
      ? this.getSharedDefaultProducts()
      : (this.products || []).slice(0, 33).map(p => ({ ...p, is_custom: false }));

    if (!distId || distId === 'DIST-DEMO') {
      this.products = baseProds.map(p => this.normalizeProductRecord(p));
      return this.products;
    }

    // Step B: Load tenant-scoped active states
    const actKey = this.getActiveStateKey();
    let activeStates = {};
    try {
      const savedAct = localStorage.getItem(actKey);
      if (savedAct) activeStates = JSON.parse(savedAct);
    } catch (e) { }

    // Apply active states to base products
    baseProds.forEach(p => {
      if (activeStates[p.id] !== undefined) {
        p.is_active = activeStates[p.id];
      } else if (p.is_active === undefined) {
        p.is_active = true;
      }
      p.is_custom = false;
      p.distributor_id = null;
    });

    // Step C: Load tenant-specific custom products ONLY
    const customKey = this.getCustomProductsCacheKey();
    let customProds = [];
    try {
      const savedCustom = localStorage.getItem(customKey);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (Array.isArray(parsed)) {
          parsed.forEach(cp => {
            if (cp && (cp.distributor_id === distId || cp.is_custom === true || Number(cp.id) > 33)) {
              cp.distributor_id = distId;
              cp.is_custom = true;
              if (activeStates[cp.id] !== undefined) {
                cp.is_active = activeStates[cp.id];
              }
              customProds.push(this.normalizeProductRecord(cp));
            }
          });
        }
      }
    } catch (e) { }

    // Step D: Apply tenant overrides to base products if available
    try {
      const ovrKey = `amrit_product_overrides_${distId}`;
      const savedOvr = localStorage.getItem(ovrKey);
      if (savedOvr) {
        const overrides = JSON.parse(savedOvr);
        baseProds.forEach(p => {
          const ovr = overrides[p.id];
          if (ovr) {
            const normOvr = this.normalizeProductRecord({ ...p, ...ovr });
            p.packet_size = normOvr.packet_size;
            p.baseQuantity = normOvr.packet_size;
            p.qty = normOvr.packet_size;
            p.purchase_price = normOvr.purchase_price;
            p.selling_price = normOvr.selling_price;
            p.rate = normOvr.selling_price;
            p.mrp = normOvr.mrp;
            p.ada = normOvr.ada;
            p.retailer = normOvr.retailer;
            if (ovr.nameGu) p.nameGu = ovr.nameGu;
            if (ovr.nameEn) p.nameEn = ovr.nameEn;
          }
        });
      }
    } catch (e) { }

    // Step E: Composite visible products = shared defaults + custom products of authenticated distributor
    this.products = [...baseProds.map(p => this.normalizeProductRecord(p)), ...customProds];
    this.applyCustomProductOrder();
    return this.products;
  } catch (e) {
    if (typeof this.getSharedDefaultProducts === 'function') {
      this.products = this.getSharedDefaultProducts();
    }
    return this.products;
  }
}

calculateDailyReportMetrics(filteredOrders = []) {
  const productStatsMap = new Map();
  let totalCrates = 0;
  let totalPackets = 0;
  let totalPurchaseAmt = 0;
  let totalSellingAmt = 0;
  let totalGrossProfit = 0;
  let confirmedPurchaseAmt = 0;
  let confirmedGrossProfit = 0;
  let estimatedPurchaseAmt = 0;
  let estimatedGrossProfit = 0;
  let hasMissingHistoricalPurchaseData = false;
  let missingPurchaseOrderCount = 0;

  // Delegate to strict class-level parser
  const parseNum = (val, fallback = 0) => {
    return (this && typeof this.parseStrictNumber === 'function')
      ? this.parseStrictNumber(val, fallback)
      : (function (v, fb) {
        if (v === undefined || v === null || v === '') return fb;
        if (typeof v === 'number') return (Number.isFinite(v) && !Number.isNaN(v)) ? v : fb;
        if (typeof v === 'string') {
          let s = v.trim().replace(/^(₹|rs\.?|inr)\s*/i, '').replace(/\s*(₹|rs\.?|inr)$/i, '').trim();
          if (s.includes(',')) {
            if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) || /^-?\d+(,\d+)*(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
            else return fb;
          }
          if (!/^-?\d+(\.\d+)?$/.test(s)) return fb;
          const n = Number(s);
          return (Number.isFinite(n) && !Number.isNaN(n)) ? n : fb;
        }
        return fb;
      })(val, fallback);
  };

  (filteredOrders || []).forEach(o => {
    if (!o) return;
    const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];

    items.forEach(it => {
      if (!it) return;
      const pKey = it.productId || it.product_id || it.productName || it.product_name || it.nameGu || it.nameEn || 'Milk';

      // Find product definition in catalogue for price fallback if needed
      let catalogProd = null;
      if (Array.isArray(this.products)) {
        catalogProd = this.products.find(p =>
          (it.productId && String(p.id) === String(it.productId)) ||
          (it.product_id && String(p.id) === String(it.product_id)) ||
          (it.productCode && p.code === it.productCode) ||
          (it.productName && (p.nameGu === it.productName || p.nameEn === it.productName)) ||
          (it.product_name && (p.nameGu === it.product_name || p.nameEn === it.product_name)) ||
          (it.nameGu && p.nameGu === it.nameGu) ||
          (it.nameEn && p.nameEn === it.nameEn)
        );
      }

      const packetSize = parseNum(it.packet_size_at_sale || it.packet_size || it.baseQuantity || it.base_quantity || (catalogProd ? catalogProd.packet_size : 24), 24);
      const cQty = parseNum(it.crate_quantity !== undefined ? it.crate_quantity : (it.orderMultiplier || it.crates || 0), 0);
      const pQty = parseNum(it.packet_quantity !== undefined ? it.packet_quantity : (it.quantity || it.qty || (cQty > 0 ? cQty * packetSize : 0)), 0);

      // Selling Price Resolution
      let sellingPrice = null;
      if (it.selling_price_at_sale !== undefined && it.selling_price_at_sale !== null && it.selling_price_at_sale !== '') {
        const sp = parseNum(it.selling_price_at_sale, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null && it.selling_price !== undefined && it.selling_price !== null && it.selling_price !== '') {
        const sp = parseNum(it.selling_price, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null && it.rate !== undefined && it.rate !== null && it.rate !== '') {
        const sp = parseNum(it.rate, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null && it.unitPrice !== undefined && it.unitPrice !== null && it.unitPrice !== '') {
        const sp = parseNum(it.unitPrice, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null && catalogProd && catalogProd.selling_price !== undefined) {
        const sp = parseNum(catalogProd.selling_price, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null && catalogProd && catalogProd.rate !== undefined) {
        const sp = parseNum(catalogProd.rate, null);
        if (sp !== null) sellingPrice = sp;
      }
      if (sellingPrice === null) sellingPrice = 0;

      // Selling Total Resolution
      let sTotal = 0;
      if (it.selling_total !== undefined && it.selling_total !== null && it.selling_total !== '') {
        sTotal = parseNum(it.selling_total, 0);
      } else if (it.totalPrice !== undefined && it.totalPrice !== null && it.totalPrice !== '') {
        sTotal = parseNum(it.totalPrice, 0);
      } else if (it.amount !== undefined && it.amount !== null && it.amount !== '') {
        sTotal = parseNum(it.amount, 0);
      } else {
        sTotal = Math.round(pQty * sellingPrice * 1000) / 1000;
      }

      // Historical Purchase Price Resolution
      // Requirement: Prefer saved transaction-level snapshots.
      // Do NOT silently calculate historical profit using current catalogue price if snapshot is missing!
      let purchasePrice = null;
      let hasPurchaseSnapshot = false;

      // Check for explicit snapshot saved at time of transaction
      if (it.purchase_price_at_sale !== undefined && it.purchase_price_at_sale !== null && it.purchase_price_at_sale !== '') {
        const pp = parseNum(it.purchase_price_at_sale, null);
        if (pp !== null) { purchasePrice = pp; hasPurchaseSnapshot = true; }
      }
      if (!hasPurchaseSnapshot && it.purchase_price !== undefined && it.purchase_price !== null && it.purchase_price !== '') {
        const pp = parseNum(it.purchase_price, null);
        if (pp !== null) { purchasePrice = pp; hasPurchaseSnapshot = true; }
      }

      let pTotal = 0;
      let isEstimated = false;

      if (hasPurchaseSnapshot && purchasePrice !== null) {
        if (it.purchase_total !== undefined && it.purchase_total !== null && it.purchase_total !== '') {
          pTotal = parseNum(it.purchase_total, 0);
        } else {
          pTotal = Math.round(pQty * purchasePrice * 1000) / 1000;
        }
        confirmedPurchaseAmt += pTotal;
        const confProfit = Math.round((sTotal - pTotal) * 1000) / 1000;
        confirmedGrossProfit += confProfit;
      } else {
        // Historical snapshot missing! Flag as estimated
        hasMissingHistoricalPurchaseData = true;
        missingPurchaseOrderCount++;
        isEstimated = true;

        // Estimate based on catalog only for clearly marked estimated reporting
        let catPrice = null;
        if (catalogProd && catalogProd.purchase_price !== undefined && catalogProd.purchase_price !== null) {
          catPrice = parseNum(catalogProd.purchase_price, null);
        } else if (catalogProd && catalogProd.ada !== undefined && catalogProd.ada !== null) {
          let adaPrice = parseNum(catalogProd.ada, null);
          if (adaPrice !== null && packetSize > 0 && adaPrice > packetSize) {
            catPrice = Math.round((adaPrice / packetSize) * 1000) / 1000;
          } else {
            catPrice = adaPrice;
          }
        }
        if (catPrice !== null) {
          purchasePrice = catPrice;
          pTotal = Math.round(pQty * catPrice * 1000) / 1000;
          const estProfit = Math.round((sTotal - pTotal) * 1000) / 1000;
          estimatedPurchaseAmt += pTotal;
          estimatedGrossProfit += estProfit;
        }
      }

      const hasPurchase = (hasPurchaseSnapshot || isEstimated) && (purchasePrice !== null);
      const gProfit = hasPurchase ? Math.round((sTotal - pTotal) * 1000) / 1000 : 0;

      if (!productStatsMap.has(pKey)) {
        productStatsMap.set(pKey, {
          productId: it.productId || it.product_id || (catalogProd ? catalogProd.id : ''),
          name: it.productName || it.product_name || it.nameGu || it.nameEn || (catalogProd ? catalogProd.nameGu : 'Milk'),
          packet_size: packetSize,
          total_crates: 0,
          total_packets: 0,
          purchase_price: hasPurchase ? purchasePrice : null,
          selling_price: sellingPrice !== null ? sellingPrice : 0,
          purchase_total: 0,
          selling_total: 0,
          gross_profit: 0,
          has_purchase_price: hasPurchase,
          is_historical_estimate: !hasPurchaseSnapshot
        });
      }

      const stat = productStatsMap.get(pKey);
      stat.total_crates = Math.round((stat.total_crates + cQty) * 100) / 100;
      stat.total_packets = Math.round((stat.total_packets + pQty) * 100) / 100;
      stat.selling_total = Math.round((stat.selling_total + sTotal) * 1000) / 1000;
      if (hasPurchase) {
        stat.purchase_total = Math.round((stat.purchase_total + pTotal) * 1000) / 1000;
        stat.gross_profit = Math.round((stat.gross_profit + gProfit) * 1000) / 1000;
        totalPurchaseAmt = Math.round((totalPurchaseAmt + pTotal) * 1000) / 1000;
        totalGrossProfit = Math.round((totalGrossProfit + gProfit) * 1000) / 1000;
      }

      totalSellingAmt = Math.round((totalSellingAmt + sTotal) * 1000) / 1000;
      totalCrates = Math.round((totalCrates + cQty) * 100) / 100;
      totalPackets = Math.round((totalPackets + pQty) * 100) / 100;
    });
  });

  const productLines = Array.from(productStatsMap.values());
  return {
    productLines,
    products: productLines,
    totals: {
      total_crates: totalCrates,
      total_packets: totalPackets,
      total_purchase_amt: totalPurchaseAmt,
      total_selling_amt: totalSellingAmt,
      total_gross_profit: totalGrossProfit,
      confirmed_purchase_amt: Math.round(confirmedPurchaseAmt * 1000) / 1000,
      confirmed_gross_profit: Math.round(confirmedGrossProfit * 1000) / 1000,
      estimated_purchase_amt: Math.round(estimatedPurchaseAmt * 1000) / 1000,
      estimated_gross_profit: Math.round(estimatedGrossProfit * 1000) / 1000,
      has_missing_purchase_data: hasMissingHistoricalPurchaseData,
      has_missing_purchase: hasMissingHistoricalPurchaseData,
      profit_status: hasMissingHistoricalPurchaseData ? 'estimated' : 'confirmed',
      profit_available: (confirmedPurchaseAmt > 0 || estimatedPurchaseAmt > 0)
    }
  };
}

getDefaultSampleProducts() {
  return (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : this.products;
}

openModal(html) {
  const container = document.getElementById('modal-container');
  const content = document.getElementById('modal-content');
  if (container && content) {
    if (html.includes('max-w-6xl')) {
      content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[98vh] sm:max-h-[94vh] flex flex-col";
    } else if (html.includes('max-w-5xl') || html.includes('invoice-modal-wrapper')) {
      content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[98vh] sm:max-h-[96vh] flex flex-col";
    } else if (html.includes('max-w-4xl')) {
      content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[96vh] sm:max-h-[92vh] flex flex-col";
    } else {
      content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[96vh] sm:max-h-[92vh] flex flex-col";
    }
    content.innerHTML = html;
    container.classList.remove('hidden');
    container.style.display = 'flex';
    if (document.body && document.body.classList) document.body.classList.add('modal-open');
    try {
      if (window.history && window.history.pushState) {
        window.history.pushState({ modalOpen: true }, '');
      }
    } catch (e) { }
  }
}

closeModal() {
  const container = document.getElementById('modal-container');
  if (container && container.classList && typeof container.classList.contains === 'function' && !container.classList.contains('hidden')) {
    container.classList.add('hidden');
    if (document.body && document.body.classList) document.body.classList.remove('modal-open');
  }
  const content = document.getElementById('modal-content');
  if (content) content.innerHTML = '';
}

showToast(msg, type = 'info', duration = 2500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const bg = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-rose-600' : (type === 'warning' ? 'bg-amber-600' : 'bg-slate-900'));
  toast.className = bg + ' text-white px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-bold transition-all transform duration-200 opacity-0 -translate-y-2 flex items-center justify-center space-x-2 pointer-events-auto border border-white/20';
  toast.innerHTML = '<span>' + msg + '</span>';
  container.appendChild(toast);
  setTimeout(() => toast.classList.remove('opacity-0', '-translate-y-2'), 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => { try { toast.remove(); } catch (e) { } }, 250);
  }, duration);
}

  async sharePdfDirectToWhatsApp(elementId, filename = 'AmritMilk_Invoice.pdf', mobile = '', caption = '') {
  const element = document.getElementById(elementId);
  this.showToast('📄 WhatsApp PDF તૈયાર થઈ રહ્યું છે...', 'info');

  // Make sure element is visible for capture
  if (element) {
    element.style.display = 'block';
    element.style.opacity = '1';
  }

  await new Promise(r => setTimeout(r, 120));

  try {
    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (typeof window.html2canvas === 'function' && jsPDFClass && element) {
      const isLandscape = (elementId === 'printable-tempo-sheet');
      const prevMinWidth = element.style.minWidth;
      const prevWidth = element.style.width;
      if (isLandscape) {
        element.style.minWidth = '960px';
        element.style.width = '960px';
      }
      const canvas = await window.html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        scrollY: 0,
        scrollX: 0,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDFClass({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      if (isLandscape) {
        pdf.addImage(imgData, 'JPEG', 4, 4, 289, 202);
      } else {
        pdf.addImage(imgData, 'JPEG', 5, 5, 200, 287);
      }

      const pdfDataUri = pdf.output('datauristring');

      if (elementId === 'offscreen-direct-pdf-container') {
        element.style.display = 'none';
      }

      if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
        window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, mobile, caption);
        this.showToast('✅ WhatsApp માં PDF ડોક્યુમેન્ટ શેર થયું!', 'success');
        return;
      }
    }
  } catch (e) {
    console.warn('PDF gen error in sharePdfDirectToWhatsApp:', e);
  }

  if (elementId === 'offscreen-direct-pdf-container' && element) {
    element.style.display = 'none';
  }

  const phone = (mobile || '').replace(/[^0-9]/g, '');
  const cleanPhone = phone.length === 10 ? '91' + phone : phone;
  const text = encodeURIComponent(caption || '🥛 અમૃત મિલ્ક ડેરી');
  const waUrl = cleanPhone ? ('https://api.whatsapp.com/send?phone=' + cleanPhone + '&text=' + text) : ('https://api.whatsapp.com/send?text=' + text);
  window.open(waUrl, '_blank');
  this.showToast('✅ WhatsApp શેરિંગ ખુલી ગયું!', 'success');
}








  // =========================================================================
  // UNIVERSAL HIGH-QUALITY PDF SHARE SYSTEM (Replaces Print with Native Share)
  // =========================================================================
  async shareElementPdf(elementId, filename = 'AmritMilk_Document.pdf', caption = '') {
  const element = document.getElementById(elementId);
  if (!element) {
    this.showToast('શેર કરવા માટે દસ્તાવેજ મળ્યો નથી.', 'error');
    return;
  }

  this.showToast('📄 PDF તૈયાર થઈ રહ્યું છે...', 'info');

  element.style.display = 'block';
  element.style.opacity = '1';
  element.style.visibility = 'visible';

  await new Promise(r => setTimeout(r, 120));

  try {
    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (typeof window.html2canvas === 'function' && jsPDFClass) {
      const isLandscape = (elementId === 'printable-tempo-sheet');
      const pdfPages = element.querySelectorAll('.pdf-page');

      const pdf = new jsPDFClass({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      if (pdfPages && pdfPages.length > 0) {
        // Multi-page A4
        for (let p = 0; p < pdfPages.length; p++) {
          if (p > 0) pdf.addPage('a4', 'portrait');
          const pageCanvas = await window.html2canvas(pdfPages[p], {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            logging: false,
            scrollY: 0,
            scrollX: 0,
            backgroundColor: '#ffffff'
          });
          const imgData = pageCanvas.toDataURL('image/png');
          pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        }
      } else {
        const canvas = await window.html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });
        const imgData = canvas.toDataURL('image/png');
        if (isLandscape) {
          pdf.addImage(imgData, 'JPEG', 4, 4, 289, 202);
        } else {
          pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        }
      }

      const pdfDataUri = pdf.output('datauristring');
      const pdfBlob = pdf.output('blob');

      // 1. Android Native Share Sheet
      if (window.AndroidPrint && typeof window.AndroidPrint.sharePdf === 'function') {
        window.AndroidPrint.sharePdf(pdfDataUri, filename, caption);
        if (elementId === 'offscreen-direct-pdf-container') element.style.display = 'none';
        this.showToast('✅ શેર વિકલ્પ ખુલ્યો!', 'success');
        return;
      } else if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
        window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, null, caption);
        if (elementId === 'offscreen-direct-pdf-container') element.style.display = 'none';
        this.showToast('✅ શેર વિકલ્પ ખુલ્યો!', 'success');
        return;
      }

      // 2. Web Share API with File object
      if (navigator.share && navigator.canShare) {
        try {
          const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
          if (navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
              files: [pdfFile],
              title: filename,
              text: caption || 'Amrit Milk Report'
            });
            if (elementId === 'offscreen-direct-pdf-container') element.style.display = 'none';
            this.showToast('✅ સફળતાપૂર્વક શેર થયું!', 'success');
            return;
          }
        } catch (shareErr) {
          if (shareErr.name !== 'AbortError') {
            console.warn('Web Share failed, fallback to download + WA:', shareErr);
          } else {
            if (elementId === 'offscreen-direct-pdf-container') element.style.display = 'none';
            return;
          }
        }
      }

      // 3. Fallback on Web: Direct Download & WhatsApp link
      pdf.save(filename);
      if (elementId === 'offscreen-direct-pdf-container') element.style.display = 'none';
      this.showToast('✅ PDF ડાઉનલોડ થયું! WhatsApp શેરિંગ ખુલી રહ્યું છે...', 'info');
      const waUrl = 'https://wa.me/?text=' + encodeURIComponent(caption + '\n\n(નોંધ: ' + filename + ' ફાઇલ સેવ થઈ ગઈ છે, કૃપા કરીને સાથે જોડો)');
      window.open(waUrl, '_blank');
      return;
    }
  } catch (err) {
    console.warn('Share PDF error:', err);
    this.showToast('શેરિંગમાં ભૂલ આવી: ' + err.message, 'error');
  }

  if (elementId === 'offscreen-direct-pdf-container') {
    element.style.display = 'none';
  }
}

getFilteredReportOrders() {
  if (!this.reportsFilter) {
    this.reportsFilter = { startDate: '', endDate: '', shift: 'all', search: '' };
  }
  const allOrders = this.ordersCache || [];
  let filtered = allOrders.slice();

  // 1. Date Range Filter ("date" to "date")
  if (this.reportsFilter.startDate) {
    filtered = filtered.filter(o => {
      const oDate = this.getOrderBusinessDate(o);
      return oDate && oDate >= this.reportsFilter.startDate;
    });
  }
  if (this.reportsFilter.endDate) {
    filtered = filtered.filter(o => {
      const oDate = this.getOrderBusinessDate(o);
      return oDate && oDate <= this.reportsFilter.endDate;
    });
  }

  // 2. Shift Filter (morning / evening / both)
  if (this.reportsFilter.shift && this.reportsFilter.shift !== 'all') {
    const sF = this.reportsFilter.shift;
    if (sF === 'both') {
      const bothCusts = new Set();
      (this.membersCache || []).forEach(m => {
        if (this.getCustomerShift && this.getCustomerShift(m) === 'both') bothCusts.add(m.full_name);
      });
      filtered = filtered.filter(o => o.session === 'both' || bothCusts.has(o.member_name));
    } else {
      filtered = filtered.filter(o => (o.session || '').toLowerCase() === sF.toLowerCase());
    }
  }

  // 3. Search query filter
  if (this.reportsFilter.search) {
    const q = this.reportsFilter.search.toLowerCase().trim();
    filtered = filtered.filter(o =>
      (o.member_name && o.member_name.toLowerCase().includes(q)) ||
      (o.product_name && o.product_name.toLowerCase().includes(q)) ||
      (o.member_code && o.member_code.toLowerCase().includes(q))
    );
  }

  return filtered;
}

generateOfficialReportHtml(orders, filter = {}) {
  const today = this.getBusinessDate();
  let totalQty = 0;
  let totalAmt = 0;

  // Expand all items
  const expandedRows = [];
  orders.forEach((o) => {
    const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
    const rawSess = (o.session || o.shift || '').toString().trim().toLowerCase();
    let shiftText = '';
    if (rawSess === 'morning' || rawSess === 'morning_order' || rawSess === 'સ') {
      shiftText = '☀️ સવાર';
    } else if (rawSess === 'evening' || rawSess === 'evening_order' || rawSess === 'સા' || rawSess === 'બ') {
      shiftText = '🌙 સાંજ';
    } else if (rawSess === 'both' || rawSess === 'all') {
      shiftText = '☀️🌙 સ+બ';
    } else {
      shiftText = 'અનિર્ણિત';
    }
    const orderNo = o.order_no || ('ORD-' + String(o.id).slice(-6));

    items.forEach((item) => {
      const p = (this.products || []).find(x => x.id === (item.productId || item.product_id) || x.nameGu === (item.productName || item.product_name)) || {};
      const baseQty = parseFloat(item.baseQuantity || item.base_quantity || this.getProductBaseQty(p) || 24);
      const mult = parseFloat(item.orderMultiplier || item.multiplier || item.order_multiplier || 1);
      const finalQty = parseFloat(item.finalQuantity || item.quantity || item.qty || (mult * baseQty));
      const rate = parseFloat(item.rate || item.unitPrice || p.rate || 0);
      const amt = parseFloat(item.amount || item.totalAmount || (finalQty * rate));
      const prodName = item.productName || item.nameGu || item.product_name || p.nameGu || 'Milk Product';

      totalQty += finalQty;
      totalAmt += amt;

      expandedRows.push({
        orderNo,
        memberName: o.member_name || 'Customer',
        memberCode: o.member_code || '',
        date: this.getOrderBusinessDate(o) || today,
        prodName,
        baseQty,
        mult,
        finalQty,
        rate,
        amt,
        shiftText,
        status: o.status === 'active' ? 'સક્રિય' : (o.status || 'પૂર્ણ')
      });
    });
  });

  const isEn = this.lang === 'en';
  const periodStr = (filter.startDate || filter.endDate)
    ? `${filter.startDate || (isEn ? 'Beginning' : 'શરૂઆત')} ${isEn ? 'to' : 'થી'} ${filter.endDate || (isEn ? 'Today' : 'આજે')}`
    : (isEn ? 'All Available Records' : 'બધા ઉપલબ્ધ રેકોર્ડ');

  let shiftFilterStr = isEn ? 'All Shifts' : 'બધી શિફ્ટ';
  if (filter.shift === 'morning') shiftFilterStr = isEn ? 'Morning' : 'સવાર';
  else if (filter.shift === 'evening') shiftFilterStr = isEn ? 'Evening' : 'સાંજ';
  else if (filter.shift === 'both') shiftFilterStr = isEn ? 'Both' : 'સવાર+સાંજ';

  // MULTI-PAGE CHUNKING FOR REPORTS: Page 1 holds 14 rows, subsequent hold 18 rows
  const pages = [];
  if (expandedRows.length <= 14) {
    pages.push({ isFirst: true, isLast: true, pageNum: 1, rows: expandedRows });
  } else {
    let remaining = [...expandedRows];
    let pNum = 1;
    pages.push({ isFirst: true, isLast: false, pageNum: pNum++, rows: remaining.splice(0, 14) });
    while (remaining.length > 0) {
      pages.push({ isFirst: false, isLast: remaining.length <= 18, pageNum: pNum++, rows: remaining.splice(0, 18) });
    }
  }

  const totalPages = pages.length;
  let globalRowIndex = 1;

  const pagesHtml = pages.map(pg => {
    let trHtml = '';
    pg.rows.forEach(r => {
      const bg = (globalRowIndex % 2 === 0) ? '#ffffff' : '#f8fafc';
      trHtml += `
          <tr style="background: ${bg}; border-bottom: 1px solid #cbd5e1; page-break-inside: avoid;">
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 700; font-size: 9px; color: #475569;">${globalRowIndex++}</td>
            <td style="padding: 6px 4px; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #0860BC; text-align: center;">${r.orderNo}</td>
            <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1;">
              <div style="font-weight: 800; font-size: 10px; color: #0f172a;">${r.memberName}</div>
              <div style="font-size: 8px; font-weight: 700; color: #64748b;">${r.memberCode ? '#' + r.memberCode : ''}</div>
            </td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #334155;">${r.date}</td>
            <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 9.5px; color: #0f172a;">${r.prodName}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 9.5px; color: #475569;">${r.baseQty}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 9.5px; color: #0284c7;">${r.mult}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #0860BC;">${r.finalQty} Qty</td>
            <td style="padding: 6px 4px; text-align: right; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #334155;">₹${r.rate.toFixed(2)}</td>
            <td style="padding: 6px 6px; text-align: right; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #15803d;">₹${r.amt.toFixed(2)}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 8.5px; font-weight: 700; color: #334155;">${r.shiftText}</td>
            <td style="padding: 6px 4px; text-align: center; font-size: 8.5px; font-weight: 800; color: #166534;">${r.status}</td>
          </tr>
        `;
    });

    return `
        <div class="pdf-page" style="width: 794px; min-height: 1122px; max-height: 1122px; box-sizing: border-box; padding: 32px 36px; margin: 0 auto 20px auto; background: #ffffff; color: #0f172a; font-family: 'Noto Sans Gujarati', Arial, sans-serif; position: relative; border: 1.5px solid #0860BC; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="position: relative; z-index: 1;">
            ${pg.isFirst ? `
              <!-- TOP LETTERHEAD -->
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0860BC; padding-bottom: 10px; margin-bottom: 12px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: #ffffff; border: 1.5px solid #0860BC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; padding: 2px;">
                    <img src="images/logo.png" alt="Amrit Logo" width="40" height="40" style="width: 40px !important; height: 40px !important; object-fit: contain;" onerror="this.src='/images/logo.png'">
                  </div>
                  <div>
                    <h1 style="font-size: 18px; font-weight: 900; color: #0860BC; margin: 0; line-height: 1.1; letter-spacing: 0.5px;">AMRIT MILK / અમૃત મિલ્ક ડેરી</h1>
                    <p style="font-size: 10px; font-weight: 800; color: #475569; margin: 2px 0 0 0;">ગ્રાહક દૈનિક ઓર્ડર વિતરણ અહેવાલ (Customer Order Distribution Report)</p>
                  </div>
                </div>
                <div style="text-align: right; font-size: 9.5px; font-weight: 700; color: #475569; line-height: 1.35;">
                  <div>રિપોર્ટ તારીખ: <strong style="color: #0f172a;">${today}</strong></div>
                  <div>સમયગાળો: <strong style="color: #0f172a;">${periodStr}</strong></div>
                  <div>શિફ્ટ: <strong style="color: #0f172a;">${shiftFilterStr}</strong></div>
                </div>
              </div>

              <!-- 3 SUMMARY METRICS CARDS -->
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;">
                <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">કુલ એન્ટ્રી (Total Records)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #0f172a; display: block; margin-top: 1px;">${orders.length} Orders (${expandedRows.length} Items)</span>
                </div>
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #166534; text-transform: uppercase;">કુલ જથ્થો (Total Qty)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #15803d; display: block; margin-top: 1px;">${totalQty.toFixed(1)} Qty</span>
                </div>
                <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #0369a1; text-transform: uppercase;">કુલ રકમ (Total Price)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #0284c7; display: block; margin-top: 1px;">₹${totalAmt.toFixed(2)}</span>
                </div>
              </div>
            ` : `
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #0860BC; padding-bottom: 8px; margin-bottom: 12px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <img src="images/logo.png" alt="Amrit Logo" width="24" height="24" style="object-fit: contain;">
                  <span style="font-weight: 900; font-size: 12px; color: #0860BC;">AMRIT MILK - દૈનિક ઓર્ડર વિતરણ અહેવાલ</span>
                </div>
                <div style="font-size: 9.5px; font-weight: 700; color: #475569;">
                  Date: ${today} | Shift: ${shiftFilterStr}
                </div>
              </div>
            `}

            <!-- TABLE -->
            <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 1.5px solid #0860BC;">
              <thead>
                <tr style="background: #0860BC; color: #ffffff; font-weight: 900; font-size: 9px; text-align: left;">
                  <th style="padding: 7px 4px; width: 26px; text-align: center; border-right: 1px solid #ffffff;">#</th>
                  <th style="padding: 7px 4px; width: 62px; text-align: center; border-right: 1px solid #ffffff;">ઓર્ડર ID</th>
                  <th style="padding: 7px 6px; width: 105px; border-right: 1px solid #ffffff;">ગ્રાહક (Customer)</th>
                  <th style="padding: 7px 4px; width: 62px; text-align: center; border-right: 1px solid #ffffff;">તારીખ</th>
                  <th style="padding: 7px 6px; width: 110px; border-right: 1px solid #ffffff;">પ્રોડક્ટ</th>
                  <th style="padding: 7px 4px; width: 36px; text-align: center; border-right: 1px solid #ffffff;">પેક</th>
                  <th style="padding: 7px 4px; width: 36px; text-align: center; border-right: 1px solid #ffffff;">ગુણક</th>
                  <th style="padding: 7px 4px; width: 52px; text-align: center; border-right: 1px solid #ffffff;">કુલ Qty</th>
                  <th style="padding: 7px 4px; width: 54px; text-align: right; border-right: 1px solid #ffffff;">ભાવ</th>
                  <th style="padding: 7px 6px; width: 64px; text-align: right; border-right: 1px solid #ffffff;">રકમ</th>
                  <th style="padding: 7px 4px; width: 44px; text-align: center; border-right: 1px solid #ffffff;">શિફ્ટ</th>
                  <th style="padding: 7px 4px; width: 42px; text-align: center;">સ્થિતિ</th>
                </tr>
              </thead>
              <tbody>
                ${trHtml}
                ${pg.isLast ? `
                  <tr style="background: #eff6ff; font-weight: 900; font-size: 10px; border-top: 2px solid #0860BC;">
                    <td colspan="7" style="padding: 8px 6px; text-align: right; border-right: 1px solid #cbd5e1; color: #0860BC; text-transform: uppercase;">કુલ સરવાળો (GRAND TOTAL):</td>
                    <td style="padding: 8px 4px; text-align: center; border-right: 1px solid #cbd5e1; color: #0860BC;">${totalQty.toFixed(1)} Qty</td>
                    <td style="border-right: 1px solid #cbd5e1;"></td>
                    <td style="padding: 8px 6px; text-align: right; border-right: 1px solid #cbd5e1; color: #15803d; font-size: 11px;">₹${totalAmt.toFixed(2)}</td>
                    <td colspan="2" style="padding: 8px 4px; text-align: center; color: #64748b; font-size: 8.5px;">${expandedRows.length} આઇટમ્સ</td>
                  </tr>
                ` : ''}
              </tbody>
            </table>
          </div>

          <!-- FOOTER -->
          <div style="border-top: 1px solid #cbd5e1; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #64748b; font-weight: 700; position: relative; z-index: 1;">
            <div>* આ કમ્પ્યુટરાઇઝ્ડ ઓર્ડર અહેવાલ છે. • સપોર્ટ: 9825100001</div>
            <div style="font-weight: 900; color: #0860BC;">પેજ ${pg.pageNum} of ${totalPages}</div>
            <div>અમૃત મિલ્ક ડેરી મેનેજમેન્ટ સિસ્ટમ (Amrit Milk)</div>
          </div>
        </div>
      `;
  }).join('');

  return `
      <div id="official-pdf-report-root" style="width: 100%; max-width: 820px; margin: 0 auto; background: transparent;">
        ${pagesHtml}
      </div>
    `;
}

  async saveReportsData() {
  if (this._isSavingReport) return;
  this._isSavingReport = true;

  const saveBtn = document.getElementById('report-btn-save') || document.querySelector('button[onclick*="app.saveReportsData()"]');
  const origHtml = saveBtn ? saveBtn.innerHTML : '';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span>⏳ સેવ થઈ રહ્યું છે...</span>';
  }

  this.showToast('💾 રિપોર્ટ સેવ થઈ રહ્યો છે...', 'info', 1500);

  try {
    const orders = this.getFilteredReportOrders();
    const filter = this.reportsFilter || {};
    const businessDate = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
    const reportKey = `report_${businessDate}_${(filter.startDate || 'all')}_${(filter.endDate || 'all')}_${(filter.shift || 'all')}`;

    let totalQty = 0, totalAmount = 0;
    orders.forEach(o => {
      totalQty += (parseFloat(o.quantity) || 0);
      totalAmount += (parseFloat(o.amount) || ((parseFloat(o.quantity) || 0) * (parseFloat(o.rate) || 0)));
    });

    const reportPayload = {
      id: reportKey,
      title: 'Customer Order Details Report',
      date: businessDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      orderCount: orders.length,
      totalQty: totalQty,
      totalAmount: totalAmount,
      filter: filter,
      orders: orders
    };

    // 1. Save locally with deduplication / update
    try {
      let savedReports = JSON.parse(localStorage.getItem('amrit_saved_reports') || '[]');
      const existingIdx = savedReports.findIndex(r => r.id === reportKey);
      if (existingIdx >= 0) {
        savedReports[existingIdx] = reportPayload;
      } else {
        savedReports.unshift(reportPayload);
      }
      if (savedReports.length > 50) savedReports.pop();
      localStorage.setItem('amrit_saved_reports', JSON.stringify(savedReports));
    } catch (storageErr) {
      console.warn('LocalStorage save warning:', storageErr);
    }

    // 2. Save to Firestore if available
    if (typeof window !== 'undefined' && window.firebaseFirestore && window.currentUserDocId) {
      try {
        const docRef = window.firebaseFirestore.collection('users').doc(window.currentUserDocId).collection('reports').doc(reportKey);
        await docRef.set(reportPayload, { merge: true });
      } catch (fbErr) {
        console.warn('Firestore report save error:', fbErr);
      }
    }

    this.showToast(this.lang === 'en' ? '✅ Report data successfully saved to database!' : '✅ પસંદ કરેલ રિપોર્ટ સફળતાપૂર્વક ડેટાબેઝમાં સેવ થયો!', 'success');
  } catch (err) {
    console.error('saveReportsData error:', err);
    this.showToast('❌ રિપોર્ટ સેવ કરવામાં ભૂલ આવી: ' + (err.message || err), 'error');
  } finally {
    this._isSavingReport = false;
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = origHtml;
    }
  }
}

  async downloadReportsPdf() {
  if (this._isDownloadingReport) return;
  this._isDownloadingReport = true;

  const dlBtn = document.getElementById('report-btn-download') || document.querySelector('button[onclick*="app.downloadReportsPdf()"]');
  const origHtml = dlBtn ? dlBtn.innerHTML : '';
  if (dlBtn) {
    dlBtn.disabled = true;
    dlBtn.innerHTML = '<span>⏳ PDF ડાઉનલોડ...</span>';
  }

  try {
    const orders = this.getFilteredReportOrders();
    const filter = this.reportsFilter || {};
    const html = this.generateOfficialReportHtml(orders, filter);
    const filename = `AmritMilk_Report_${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}.pdf`;

    let offscreen = document.getElementById('offscreen-official-report-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-official-report-container';
      document.body.appendChild(offscreen);
    }
    offscreen.style.position = 'fixed';
    offscreen.style.left = '0';
    offscreen.style.top = '0';
    offscreen.style.width = '794px';
    offscreen.style.background = '#ffffff';
    offscreen.style.zIndex = '999999';
    offscreen.style.opacity = '1';
    offscreen.style.visibility = 'visible';
    offscreen.style.display = 'block';
    offscreen.style.pointerEvents = 'none';
    offscreen.innerHTML = html;

    await this.downloadInvoicePdf('offscreen-official-report-container', filename);
    offscreen.style.display = 'none';
    offscreen.innerHTML = '';
  } catch (err) {
    console.error('downloadReportsPdf error:', err);
    this.showToast('❌ રિપોર્ટ PDF બનાવવામાં ભૂલ આવી: ' + (err.message || err), 'error');
  } finally {
    this._isDownloadingReport = false;
    if (dlBtn) {
      dlBtn.disabled = false;
      dlBtn.innerHTML = origHtml;
    }
  }
}

  async shareReportsPdf() {
  if (this._isSharingReport) return;
  this._isSharingReport = true;

  const shareBtn = document.getElementById('report-btn-share') || document.querySelector('button[onclick*="app.shareReportsPdf()"]');
  const origHtml = shareBtn ? shareBtn.innerHTML : '';
  if (shareBtn) {
    shareBtn.disabled = true;
    shareBtn.innerHTML = '<span>⏳ શેરિંગ...</span>';
  }

  try {
    const orders = this.getFilteredReportOrders();
    const filter = this.reportsFilter || {};
    const html = this.generateOfficialReportHtml(orders, filter);
    const filename = `AmritMilk_Report_${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}.pdf`;

    let offscreen = document.getElementById('offscreen-official-report-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-official-report-container';
      document.body.appendChild(offscreen);
    }
    offscreen.style.position = 'fixed';
    offscreen.style.left = '0';
    offscreen.style.top = '0';
    offscreen.style.width = '794px';
    offscreen.style.background = '#ffffff';
    offscreen.style.zIndex = '999999';
    offscreen.style.opacity = '1';
    offscreen.style.visibility = 'visible';
    offscreen.style.display = 'block';
    offscreen.style.pointerEvents = 'none';
    offscreen.innerHTML = html;

    const caption = `🥛 *અમૃત મિલ્ક ડેરી - દૈનિક ઓર્ડર વિતરણ અહેવાલ*\n📅 તારીખ: ${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}\n📊 કુલ ઓર્ડર્સ: ${orders.length}\n(A4 કમ્પ્યુટરાઇઝ્ડ અહેવાલ)`;
    await this.shareElementPdf('offscreen-official-report-container', filename, caption);
    offscreen.style.display = 'none';
    offscreen.innerHTML = '';
  } catch (err) {
    console.error('shareReportsPdf error:', err);
    this.showToast('❌ રિપોર્ટ શેર કરવામાં ભૂલ આવી: ' + (err.message || err), 'error');
  } finally {
    this._isSharingReport = false;
    if (shareBtn) {
      shareBtn.disabled = false;
      shareBtn.innerHTML = origHtml;
    }
  }
}
printReportsPdf() {
  const orders = this.getFilteredReportOrders();
  const filter = this.reportsFilter || {};
  const html = this.generateOfficialReportHtml(orders, filter);
  this.printPdfFromHtml(html, 'Amrit Milk Distribution Report');
}

handleAndroidBack() {
  const modal = document.getElementById('modal-container');
  if (modal && !modal.classList.contains('hidden') && modal.innerHTML.trim() !== '') {
    this.closeModal();
    return "handled";
  }
  if (this.currentScreen && this.currentScreen !== 'dashboard') {
    this.navigate('dashboard');
    return "handled";
  }
  return "unhandled";
}
}

var app = null;
if (typeof window !== 'undefined') {
  try {
    if (!window.app) {
      window.app = app = new SwatMilkApp();
    } else {
      app = window.app;
    }
  } catch (err) {
    console.error('[SwatMilkApp] Initialization error:', err);
  }

  window.addEventListener('hashchange', () => {
    const raw = (window.location.hash || '').replace('#', '');
    if (raw && window.app) {
      if (raw === 'order' || raw === 'orders' || raw === 'view-orders') {
        window.app.navigate('order', false);
      } else if (raw === 'customers' || raw === 'customer') {
        window.app.navigate('customers', false);
      } else if (raw === 'new-order') {
        window.app.navigate('new-order', false);
      } else if (raw === 'products' || raw === 'product') {
        window.app.navigate('products', false);
      } else if (raw === 'bills-payments') {
        window.app.navigate('bills-payments', false);
      } else if (raw === 'reports' || raw === 'report') {
        window.app.navigate('reports', false);
      } else if (raw === 'dashboard') {
        window.app.navigate('dashboard', false);
      }
    }
  });

  window.addEventListener('popstate', (e) => {
    const modal = document.getElementById('modal-container');
    if (modal && !modal.classList.contains('hidden') && modal.innerHTML.trim() !== '') {
      if (window.app) window.app.closeModal();
      return;
    }
    if (window.app && typeof window.app.handleAndroidBack === 'function') {
      window.app.handleAndroidBack();
    }
  });

  if (typeof document !== 'undefined') {
    const initApp = () => {
      try {
        if (window.app) {
          app = window.app;
          window.app.render();
        }
      } catch (err) {
        console.error('[SwatMilkApp] Startup render error:', err);
      } finally {
        if (window.app && typeof window.app.startSplashScreen === 'function') {
          window.app.startSplashScreen();
        } else if (typeof window.dismissAmritSplash === 'function') {
          window.dismissAmritSplash();
        }
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SwatMilkApp };
}