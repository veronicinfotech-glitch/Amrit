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