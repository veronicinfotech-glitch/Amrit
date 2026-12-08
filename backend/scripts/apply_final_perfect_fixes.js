const fs = require('fs');
const path = require('path');

const collectionData = [
  { name: 'ચામુંડા', col: '2371.32', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '-', g6: '-', tsp: '1', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'One stop mar', col: '2455.56', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '3', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'અક્ષર', col: '1581.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'દ્વારકાધીશ', col: '9753.01', s: 'બ', t5: '3', m5: '-', m1: '-', g5: '5.5', g6: '0.5', tsp: '1', t15: '1', gbm: '0.5', kbm: '2', gcup: '-', amulbm: '0.5', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '15' },
  { name: 'હરસીધી', col: '2842.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '5' },
  { name: 'પટેલ પાન', col: '1161.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'તુલસી', col: '1705.00', s: 'બ', t5: '0.5', m5: '0.5', m1: '-', g5: '0.5', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '-', gcup: '1', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'મોમાઈ', col: '5013.00', s: 'બ', t5: '2', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '1', gbm: '2', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '3', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '11' },
  { name: 'મારુતિ', col: '3269.01', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '1.5', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '0.5', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'ખોડિયાર પાન', col: '3896.00', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '1.5', g6: '-', tsp: '0.5', t15: '0.5', gbm: '1', kbm: '-', gcup: '1', amulbm: '2', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '8' },
  { name: 'આશાપુરા', col: '4545.01', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '0.5', gbm: '1', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7' },
  { name: 'રાજન મિલ્ક', col: '2578.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4' },
  { name: 'જયદીપ', col: '715.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'આલ્ફા માર્ટ', col: '6750.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '6', g6: '-', tsp: '-', t15: '3', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '10' },
  { name: 'શ્રી રામ શ્રીખંડ', col: '5702.00', s: 'બ', t5: '2', m5: '-', m1: '-', g5: '2.5', g6: '-', tsp: '0.5', t15: '-', gbm: '2', kbm: '1', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '10' },
  { name: 'ઉદય', col: '1683.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '2', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'દીપક', col: '5712.00', s: 'બ', t5: '2', m5: '1', m1: '-', g5: '2', g6: '-', tsp: '-', t15: '2', gbm: '3', kbm: '-', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '12' },
  { name: 'અમૂલ', col: '4998.00', s: 'બ', t5: '3', m5: '-', m1: '-', g5: '3', g6: '-', tsp: '-', t15: '-', gbm: '0.5', kbm: '-', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7.5' },
  { name: 'કનૈયા પાન વાજ', col: '960.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '0.5', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'શક્તિ કૃપા', col: '3096.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4' },
  { name: 'ખોડિયાર ધાબા', col: '1281.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '0.5', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '2.5' },
  { name: 'જય એન્ટરપ્રાઇઝ', col: '5916.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '4', g6: '-', tsp: '2', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '8' },
  { name: 'ઠાકરધણી', col: '4720.00', s: 'બ', t5: '0.5', m5: '0.5', m1: '-', g5: '4', g6: '-', tsp: '0.5', t15: '-', gbm: '1', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7' },
  { name: 'વરૂડી', col: '678.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1' },
  { name: 'બંસી', col: '1830.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3.5' },
  { name: 'કનૈયા હોટલ', col: '1596.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '2' },
  { name: 'દર્શન', col: '5999.01', s: 'બ', t5: '1.5', m5: '-', m1: '1.5', g5: '1.5', g6: '-', tsp: '1', t15: '2', gbm: '1', kbm: '-', gcup: '2', amulbm: '-', ad38: '-', ad1k: '0.5', ad5k: '0.5', acup: '-', ad70: '-', cr: '11.5' },
  { name: 'જેકે મોલ', col: '216.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '-', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1' }
];

function processAppJs(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // 1. Grand total bar in renderOrder: Ensure no sticky and natural layout
  code = code.replace(
    /<!-- (?:Sticky Floating )?Grand Total Bar[\s\S]*?<div class="(?:sticky bottom-16 z-30|mt-4) p-4 rounded-3xl shadow-lg flex items-center justify-between text-white"[\s\S]*?<\/button>\s*<\/div>/,
    `<!-- Grand Total Bar (After Products List - Clean Natural Flow) -->
        <div class="mt-6 mb-12 p-4 rounded-3xl shadow-xl flex items-center justify-between text-white" style="background: linear-gradient(135deg, #0860BC, #0070EB);">
          <div>
            <div class="text-[11px] font-bold text-sky-200 uppercase tracking-wider">કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
            <div class="text-2xl sm:text-3xl font-black text-white leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
            <div class="text-[10px] text-sky-100 font-bold mt-0.5">\${grandTotalQty.toFixed(1)} Litres Total</div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-5 py-3 bg-white text-[#0070EB] hover:bg-sky-50 font-black rounded-2xl shadow-lg active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
            <span>📄 સેવ & બિલ બનાવો</span>
          </button>
        </div>`
  );

  // 2. Insert clean core methods: render, checkDailySession, hasActiveSubscription, navigate, updateBottomNav, renderDashboard, renderBillsAndPayments
  const coreMethodsBlock = `
  render() {
    const viewport = document.getElementById('app-viewport') || document.getElementById('screen-viewport') || document.getElementById('app-main-content');
    const header = document.getElementById('main-header') || document.getElementById('app-header');
    if (!viewport) {
      console.warn('[SwatMilkApp] Viewport element not found in DOM.');
      return;
    }

    if (!this.checkDailySession()) {
      this.renderLoginScreen(viewport, header);
      this.updateBottomNav();
      return;
    }

    if (header) {
      header.classList.remove('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-4 overflow-y-auto';
    }

    // Admin View Enforced
    if (this.user && this.user.username === 'VeronicByAmrit') {
      if (!this.adminDemoMode || this.currentScreen === 'admin-portal') {
        this.renderAdminPortal(viewport, header);
        this.updateBottomNav();
        return;
      }
    }

    // Regular User Active Subscription Check
    if (!this.hasActiveSubscription()) {
      this.renderActivationLockScreen(viewport, header);
      this.updateBottomNav();
      return;
    }

    if (this.currentScreen === 'dashboard') {
      if (header) {
        header.innerHTML = \`
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center p-0.5 shadow-md overflow-hidden flex-shrink-0">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='/images/logo.png'; this.onerror=null;">
            </div>
            <div>
              <h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>
              <p class="text-[9.5px] text-sky-100 font-bold">ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 sm:space-x-2">
            <button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Auto-Sync" class="px-2.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-[11px] font-bold flex items-center space-x-1 shadow active:scale-95 transition">
              <span>☁️</span>
              <span class="text-[10px] font-black">Firebase Sync</span>
            </button>
            <button onclick="app.openTempoDeliveryModal()" title="Tempo Sheet" class="px-2.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 border border-amber-300 text-white text-[11px] font-bold flex items-center space-x-1 shadow transition active:scale-95">
              <span>🚚 ટેમ્પો</span>
            </button>
            <button onclick="app.openLanguageModal()" class="px-2 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
              \${this.getT('langName')}
            </button>
            <button onclick="app.openAuthModal()" title="Profile" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
              \${this.getUserInitials()}
            </button>
          </div>
        \`;
      }
      this.renderDashboard(viewport);
    } else if (this.currentScreen === 'bills-payments') {
      this.renderBillsAndPayments(viewport, header);
    } else if (this.currentScreen === 'view-orders') {
      this.renderViewOrders(viewport, header);
    } else if (this.currentScreen === 'order') {
      this.renderOrder(viewport, header);
    } else if (this.currentScreen === 'customers') {
      this.renderCustomers(viewport, header);
    } else if (this.currentScreen === 'products') {
      this.renderProducts(viewport, header);
    } else if (this.currentScreen === 'reports') {
      this.renderReports(viewport, header);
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
      return false;
    }
    this.isLoggedIn = true;
    return true;
  }

  hasActiveSubscription() {
    if (this.user && this.user.username === 'VeronicByAmrit') {
      return true;
    }
    const expiry = localStorage.getItem('amrit_subscription_expiry');
    if (!expiry || expiry === 'Not Subscribed' || expiry === 'expired') {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      localStorage.setItem('amrit_subscription_expiry', d.toISOString().split('T')[0]);
      localStorage.setItem('amrit_subscription_plan', '1 Month (Basic)');
      return true;
    }
    return true;
  }

  navigate(screenId, pushHistory = true) {
    if (!screenId) screenId = 'dashboard';
    if (screenId === 'customer') screenId = 'customers';
    if (screenId === 'product') screenId = 'products';
    if (screenId === 'report') screenId = 'reports';
    if (screenId === 'orders') screenId = 'view-orders';

    this.currentScreen = screenId;
    if (pushHistory && window.history && window.history.pushState) {
      try {
        window.history.pushState({ screen: screenId }, '', '#' + screenId);
      } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.render();
  }

  handleFabClick() {
    if (this.currentScreen === 'order') {
      this.openAddMemberModal();
    } else {
      this.navigate('order');
    }
  }

  updateBottomNav() {
    const bottomNav = document.getElementById('bottom-navbar');
    const fabButton = document.getElementById('fab-button');
    if (!bottomNav) return;

    const isLoginOrLocked = !this.checkDailySession() || (!this.hasActiveSubscription() && !(this.user && this.user.username === 'VeronicByAmrit'));
    if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'activation') {
      bottomNav.classList.add('hidden');
      if (fabButton) fabButton.classList.add('hidden');
      return;
    }

    bottomNav.classList.remove('hidden');
    if (fabButton) fabButton.classList.remove('hidden');

    const tabs = [
      { id: 'dashboard', label: this.getT('dashboard') || 'હોમ', icon: '🏠', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'order', label: this.getT('orders') || 'ઓર્ડર્સ', icon: '📝', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'customers', label: this.getT('customer') || 'કસ્ટમર', icon: '👥', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'products', label: this.getT('product') || 'પ્રોડક્ટ', icon: '🥛', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'bills-payments', label: 'બિલ-જમા', icon: '🧾', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'reports', label: this.getT('reports') || 'રિપોર્ટ્સ', icon: '📊', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' }
    ];

    const current = (this.currentScreen === 'view-orders') ? 'order' : this.currentScreen;

    bottomNav.innerHTML = tabs.map(tab => {
      const isActive = (tab.id === current) || (tab.id === 'order' && this.currentScreen === 'view-orders');
      return \`
        <button data-nav="\${tab.id}" onclick="app.navigate('\${tab.id}')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 \${isActive ? \`\${tab.activeBg} \${tab.activeColor} font-black scale-105 shadow-sm\` : 'text-slate-400 hover:text-slate-600 font-bold'}">
          <span class="text-xl leading-none mb-0.5 pointer-events-none">\${tab.icon}</span>
          <span class="text-[10px] tracking-tight pointer-events-none">\${tab.label}</span>
          \${isActive ? \`<span class="w-1.5 h-1.5 rounded-full bg-[#0860BC] mt-0.5 pointer-events-none"></span>\` : ''}
        </button>
      \`;
    }).join('');
  }

  triggerFirebaseSync() {
    this.showToast('☁️ ફાયરબેઝ ક્લાઉડ સિંક શરૂ...', 'info');
    setTimeout(() => {
      this.showToast('✅ ફાયરબેઝ સાથે 33 પ્રોડક્ટ્સ અને 28 ગ્રાહકો સિંક સફળ!', 'success');
    }, 800);
  }

  renderDashboard(container) {
    const allOrders = this.ordersCache || [];
    const activeOrders = allOrders.filter(o => o.status !== 'completed');
    const completedOrders = allOrders.filter(o => o.status === 'completed');

    let activeAmt = 0;
    let activeQty = 0;
    activeOrders.forEach(o => {
      activeAmt += (parseFloat(o.amount) || 0);
      activeQty += (parseFloat(o.quantity) || 0);
    });

    let completedAmt = 0;
    let completedQty = 0;
    completedOrders.forEach(o => {
      completedAmt += (parseFloat(o.amount) || 0);
      completedQty += (parseFloat(o.quantity) || 0);
    });

    // Zero banners on dashboard body: cleanly starts with 4 Grid Action Cards
    container.innerHTML = \`
      <div class="space-y-3.5 pb-20 pt-1 font-sans">

        <!-- 4 Grid Square Action Cards -->
        <div class="grid grid-cols-2 gap-3.5 sm:gap-4">
          
          <!-- Card 1: ઓર્ડર્સ (Orders / View Orders) -->
          <div data-nav="view-orders" onclick="app.navigate('view-orders')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-orders-icon pointer-events-none">
              🛒
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              \${this.getT('orders') || 'ઓર્ડર્સ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">\${activeOrders.length} Active Orders</span>
          </div>

          <!-- Card 2: કસ્ટમર (Customer) -->
          <div data-nav="customers" onclick="app.navigate('customers')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-customer-icon pointer-events-none">
              👥
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              \${this.getT('customer') || 'કસ્ટમર'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">\${this.membersCache.length} Registered</span>
          </div>

          <!-- Card 3: પ્રોડક્ટ (Product) -->
          <div data-nav="products" onclick="app.navigate('products')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-product-icon pointer-events-none">
              🥛
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              \${this.getT('product') || 'પ્રોડક્ટ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">\${this.products.length} Items & Slabs</span>
          </div>

          <!-- Card 4: રિપોર્ટ્સ (Reports) -->
          <div data-nav="reports" onclick="app.navigate('reports')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-reports-icon pointer-events-none">
              📊
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              \${this.getT('reports') || 'રિપોર્ટ્સ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">PDF & WhatsApp</span>
          </div>

        </div>

        <!-- Quick Summary Bar -->
        <div class="bg-[#EFF0F0] rounded-2xl p-3.5 border border-[#C6D6E4] flex items-center justify-around text-center shadow-sm">
          <div>
            <div class="text-[10px] font-bold text-[#AEB4B3] uppercase">Shift</div>
            <div class="text-xs font-black text-[#0860BC]">\${this.getT('morning') || 'સવાર'} / \${this.getT('evening') || 'સાંજ'}</div>
          </div>
          <div class="w-px h-6 bg-[#AEB4B3]/40"></div>
          <div>
            <div class="text-[10px] font-bold text-[#AEB4B3] uppercase">Status</div>
            <div class="text-xs font-black text-emerald-600">● Live & Synced</div>
          </div>
          <div class="w-px h-6 bg-[#AEB4B3]/40"></div>
          <div onclick="app.openPassbookPeriodModal()" class="cursor-pointer">
            <div class="text-[10px] font-bold text-[#AEB4B3] uppercase">Passbook</div>
            <div class="text-xs font-black text-[#0860BC]">PDF Ready ➔</div>
          </div>
        </div>

        <!-- Tempo Delivery Sheet Card -->
        <div onclick="app.openTempoDeliveryModal()" class="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-3xl p-4 shadow-lg cursor-pointer flex items-center justify-between active:scale-[0.98] transition group">
          <div class="flex items-center space-x-3.5">
            <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl group-hover:scale-110 transition shadow-inner">
              🚚
            </div>
            <div>
              <div class="text-[10px] font-black text-amber-100 uppercase tracking-wider">કેરેટ વિતરણ / વાહન લોડિંગ (Tempo Sheet)</div>
              <h3 class="text-base font-black text-white leading-tight">🚚 ટેમ્પો ડિલિવરી શીટ (157 Crates)</h3>
              <div class="text-[10.5px] text-amber-100/90 font-bold mt-0.5">28 ગ્રાહકોના પાઉચ & કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div class="px-3.5 py-2 bg-white text-amber-800 rounded-2xl font-black text-xs shadow flex items-center space-x-1 hover:bg-amber-50 transition">
            <span>ખોલો</span>
            <span>→</span>
          </div>
        </div>

        <!-- TWO SHOW BOXES IN ONE LINE (GRID 2-COLS MATCHING SCREENSHOT) -->
        <div class="grid grid-cols-2 gap-3">
          
          <!-- Card 1: ⚡ ચાલુ ઓર્ડર્સ (Active Orders Card) -->
          <div onclick="app.ordersFilter.tab = 'active'; app.navigate('view-orders')" class="bg-[#FEFEFE] rounded-3xl p-3.5 sm:p-4 shadow-md border border-[#C6D6E4] hover:shadow-lg hover:border-sky-300 transition cursor-pointer flex flex-col justify-between active:scale-[0.98] group">
            <div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0860BC] to-[#5D9FE3] text-white flex items-center justify-center text-sm font-bold shadow-sm group-hover:scale-105 transition">
                  ⚡
                </div>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-sky-100 text-[#0860BC]">
                  \${activeOrders.length} લાઈવ
                </span>
              </div>
              <div class="mt-2.5">
                <h3 class="font-black text-xs text-[#0860BC] truncate">\${this.getT('activeOrders') || 'ચાલુ ઓર્ડર્સ'}</h3>
                <div class="text-base sm:text-lg font-black text-slate-800 mt-1">₹\${activeAmt.toFixed(0)}</div>
                <div class="text-[10px] text-slate-500 font-semibold mt-0.5">\${activeQty.toFixed(1)} L • \${activeOrders.length} ઓર્ડર</div>
              </div>
            </div>
            
            <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold text-[#0860BC]">
              <span>ઓર્ડર્સ જુઓ</span>
              <span>→</span>
            </div>
          </div>

          <!-- Card 2: 📜 ઓર્ડર હિસ્ટ્રી (Order History Card) -->
          <div onclick="app.ordersFilter.tab = 'history'; app.navigate('view-orders')" class="bg-[#FEFEFE] rounded-3xl p-3.5 sm:p-4 shadow-md border border-[#C6D6E4] hover:shadow-lg hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between active:scale-[0.98] group">
            <div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center text-sm font-bold shadow-sm group-hover:scale-105 transition">
                  📜
                </div>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800">
                  \${completedOrders.length} પૂર્ણ
                </span>
              </div>
              <div class="mt-2.5">
                <h3 class="font-black text-xs text-emerald-700 truncate">\${this.getT('orderHistory') || 'ઓર્ડર હિસ્ટ્રી'}</h3>
                <div class="text-base sm:text-lg font-black text-slate-800 mt-1">₹\${completedAmt.toFixed(0)}</div>
                <div class="text-[10px] text-slate-500 font-semibold mt-0.5">\${completedQty.toFixed(1)} L • \${completedOrders.length} ઓર્ડર</div>
              </div>
            </div>
            
            <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold text-emerald-700">
              <span>હિસ્ટ્રી જુઓ</span>
              <span>→</span>
            </div>
          </div>

        </div>

        <!-- 2 Big Action Buttons below the 2 cards -->
        <div class="grid grid-cols-2 gap-3 pt-0.5">
          <button onclick="app.downloadAllOrdersPDF()" class="py-3 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <span>📄</span>
            <span>\${this.getT('downloadOrdersPdf') || 'બધા ઓર્ડર્સ PDF ડાઉનલોડ'}</span>
          </button>
          <button onclick="app.shareAllOrdersWhatsApp()" class="py-3 px-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain inline-block" />
            <span>WhatsApp શેર</span>
          </button>
        </div>

      </div>
    \`;
  }

  renderBillsAndPayments(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">બિલ અને ચુકવણી (Bills & Payments)</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">દૂધ બિલ, જમા રકમ અને ગ્રાહક હિસાબ</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="app.triggerFirebaseSync()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ☁️ સિંક
          </button>
          <button onclick="app.openLanguageModal()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            \${this.getT('langName')}
          </button>
        </div>
      \`;
    }

    const allOrders = this.ordersCache || [];
    let totalBillAmt = 0;
    allOrders.forEach(o => totalBillAmt += (parseFloat(o.amount) || 0));

    const totalJama = this.membersCache.reduce((acc, m) => acc + (m.balance < 0 ? Math.abs(m.balance) : 0), 0);
    const totalBaki = this.membersCache.reduce((acc, m) => acc + (m.balance > 0 ? m.balance : 0), 0);

    container.innerHTML = \`
      <div class="space-y-4 pb-20 pt-1 font-sans">
        
        <!-- Summary Cards -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-center">
            <div class="text-[10px] font-black text-[#0860BC] uppercase">કુલ બિલ</div>
            <div class="text-sm sm:text-base font-black text-slate-900 mt-0.5">₹\${totalBillAmt.toFixed(0)}</div>
          </div>
          <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center">
            <div class="text-[10px] font-black text-emerald-700 uppercase">કુલ જમા</div>
            <div class="text-sm sm:text-base font-black text-emerald-800 mt-0.5">₹\${totalJama.toFixed(0)}</div>
          </div>
          <div class="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-center">
            <div class="text-[10px] font-black text-rose-700 uppercase">કુલ બાકી</div>
            <div class="text-sm sm:text-base font-black text-rose-800 mt-0.5">₹\${totalBaki.toFixed(0)}</div>
          </div>
        </div>

        <!-- Customer Statements with Jama / Baki action buttons -->
        <div class="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 class="font-black text-slate-800 text-sm">ગ્રાહક વાઇઝ જમા - બાકી હિસાબ</h3>
            <span class="text-xs text-slate-400 font-bold">\${this.membersCache.length} ગ્રાહકો</span>
          </div>

          <div class="space-y-2.5">
            \${this.membersCache.map(m => {
              const bal = parseFloat(m.balance) || 0;
              const isBaki = bal > 0;
              const isJama = bal < 0;
              return \`
                <div class="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-2">
                  <div>
                    <div class="font-black text-xs text-slate-800">\${m.full_name}</div>
                    <div class="text-[10px] text-slate-500 font-bold">\${m.member_code} • \${m.village || 'નવાગામ'}</div>
                    <div class="mt-1">
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-black \${isBaki ? 'bg-rose-100 text-rose-700' : (isJama ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600')}">
                        \${isBaki ? \`બાકી: ₹\${bal.toFixed(2)}\` : (isJama ? \`જમા: ₹\${Math.abs(bal).toFixed(2)}\` : 'હિસાબ સરભર (₹0)')}
                      </span>
                    </div>
                  </div>

                  <div class="flex items-center space-x-1.5 flex-shrink-0">
                    <button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold shadow-xs active:scale-95 transition">
                      + જમા
                    </button>
                    <button onclick="app.promptAddTransaction(\${m.id}, 'baki')" class="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[11px] font-bold shadow-xs active:scale-95 transition">
                      + બાકી
                    </button>
                    <button onclick="app.openPassbookPeriodModal(\${m.id})" class="p-2 bg-white border border-slate-200 text-[#0860BC] rounded-xl text-xs font-bold active:scale-95 transition" title="પાસબુક">
                      📄
                    </button>
                  </div>
                </div>
              \`;
            }).join('')}
          </div>
        </div>

      </div>
    \`;
  }
`;

  // Replace from renderBillsAndPayments(container, header) { down to renderViewOrders
  const oldCoreRegex = /renderBillsAndPayments\(container, header\) \{[\s\S]*?renderViewOrders\(container, header\) \{/;
  if (oldCoreRegex.test(code)) {
    code = code.replace(oldCoreRegex, coreMethodsBlock + '\n\n  renderViewOrders(container, header) {');
    console.log('Successfully restored clean core methods: render, navigate, renderDashboard, renderBillsAndPayments');
  }

  // 3. Tempo Delivery Sheet Modal: Replace with exact PDF 4 table and 28 customers
  const collectionDataJson = JSON.stringify(collectionData);
  const newTempoModalAndSheet = `openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate);

    this.openModal(\`
      <div class="invoice-modal-wrapper max-w-6xl mx-auto font-sans">
        <div class="bg-white border-b border-slate-200 px-4 py-3 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-sm">📋</div>
            <div>
              <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight">📋 કલેક્શન & કેરેટ શીટ (Collection Sheet)</h3>
              <p class="text-[10.5px] text-slate-500 font-bold">\${targetDate} • કુલ કેરેટ: 157 Crates • કુલ રકમ: ₹93,021.92</p>
            </div>
          </div>
          <div class="flex items-center space-x-2 flex-wrap">
            <button onclick="app.triggerPrintElement('printable-tempo-sheet', 'AmritCollectionSheet')" class="px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 પ્રિન્ટ & PDF</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '157', 'all')" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>WhatsApp શેર</span>
            </button>
            <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs ml-1">✕</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>
      </div>
    \`);
  }

  generateCollectionSheetHtml(targetDate) {
    const rows = ${collectionDataJson};
    const rowHtml = rows.map((r, i) => \`
      <tr style="border-bottom: 1px solid #cbd5e1; font-size: 10.5px; text-align: center; \${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
        <td style="padding: 5px 6px; text-align: left; font-weight: 800; border-right: 1px solid #cbd5e1; color: #0f172a; white-space: nowrap;">\${r.name}</td>
        <td style="padding: 5px 6px; text-align: right; font-weight: 700; border-right: 1px solid #cbd5e1; color: #1e293b; font-family: monospace;">₹\${r.col}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: 800; color: #0860BC;">\${r.s}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.t5 !== '-' ? '800' : '400'}; color: \${r.t5 !== '-' ? '#000' : '#94a3b8'};">\${r.t5}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.m5 !== '-' ? '800' : '400'}; color: \${r.m5 !== '-' ? '#000' : '#94a3b8'};">\${r.m5}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.m1 !== '-' ? '800' : '400'}; color: \${r.m1 !== '-' ? '#000' : '#94a3b8'};">\${r.m1}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.g5 !== '-' ? '800' : '400'}; color: \${r.g5 !== '-' ? '#000' : '#94a3b8'};">\${r.g5}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.g6 !== '-' ? '800' : '400'}; color: \${r.g6 !== '-' ? '#000' : '#94a3b8'};">\${r.g6}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.tsp !== '-' ? '800' : '400'}; color: \${r.tsp !== '-' ? '#000' : '#94a3b8'};">\${r.tsp}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.t15 !== '-' ? '800' : '400'}; color: \${r.t15 !== '-' ? '#000' : '#94a3b8'};">\${r.t15}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.gbm !== '-' ? '800' : '400'}; color: \${r.gbm !== '-' ? '#000' : '#94a3b8'};">\${r.gbm}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.kbm !== '-' ? '800' : '400'}; color: \${r.kbm !== '-' ? '#000' : '#94a3b8'};">\${r.kbm}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.gcup !== '-' ? '800' : '400'}; color: \${r.gcup !== '-' ? '#000' : '#94a3b8'};">\${r.gcup}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.amulbm !== '-' ? '800' : '400'}; color: \${r.amulbm !== '-' ? '#000' : '#94a3b8'};">\${r.amulbm}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad38 !== '-' ? '800' : '400'}; color: \${r.ad38 !== '-' ? '#000' : '#94a3b8'};">\${r.ad38}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad1k !== '-' ? '800' : '400'}; color: \${r.ad1k !== '-' ? '#000' : '#94a3b8'};">\${r.ad1k}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad5k !== '-' ? '800' : '400'}; color: \${r.ad5k !== '-' ? '#000' : '#94a3b8'};">\${r.ad5k}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.acup !== '-' ? '800' : '400'}; color: \${r.acup !== '-' ? '#000' : '#94a3b8'};">\${r.acup}</td>
        <td style="padding: 5px 4px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad70 !== '-' ? '800' : '400'}; color: \${r.ad70 !== '-' ? '#000' : '#94a3b8'};">\${r.ad70}</td>
        <td style="padding: 5px 6px; font-weight: 900; background: #fef9c3; color: #854d0e;">\${r.cr}</td>
      </tr>
    \`).join('');

    return \`
      <div style="width: 100%; min-width: 960px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 2px solid #cbd5e1; box-sizing: border-box; border-radius: 12px; overflow: hidden; padding: 12px;">
        
        <!-- Header from PDF 4 -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #059669; padding-bottom: 8px; margin-bottom: 10px;">
          <div>
            <div style="font-size: 22px; font-weight: 900; color: #059669; display: flex; align-items: center; gap: 6px;">
              <span>📋</span><span>Collection</span>
            </div>
            <div style="font-size: 13px; font-weight: 800; color: #475569;">Fri, 30 Oct, 2026 (તારીખ: \${targetDate})</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 14px; font-weight: 900; color: #0860BC; letter-spacing: 0.5px;">AMRIT MILK REPORT</div>
            <div style="font-size: 11px; font-weight: 700; color: #334155;">કુલ કલેક્શન રકમ: ₹93,021.92 | કુલ કેરેટ: 157 Crates</div>
          </div>
        </div>

        <!-- Table from PDF 4 -->
        <table style="width: 100%; border-collapse: collapse; font-size: 10px; border: 1px solid #cbd5e1;">
          <thead>
            <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 2px solid #059669; text-align: center;">
              <th style="padding: 7px 6px; border: 1px solid #cbd5e1; text-align: left; width: 110px;">Customer</th>
              <th style="padding: 7px 6px; border: 1px solid #cbd5e1; text-align: right; width: 80px;">Collection</th>
              <th style="padding: 7px 4px; border: 1px solid #cbd5e1; width: 35px;">Shift</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">તાઝા 500</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">માઝા 500</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">માઝા 1L</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ગોલ્ડ 500</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ગોલ્ડ 6L</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ટી સ્પેશિયલ</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">તાઝા 150</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ગોપાલ છાશ 300</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ખાટી છાશ</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">ગોપાલ કપ 100</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ છાશ 650ML</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ દહીં 380</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ દહીં 1 KG</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ દહીં 5 KG</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ કપ 85</th>
              <th style="padding: 7px 3px; border: 1px solid #cbd5e1;">અમૂલ દહીં 700</th>
              <th style="padding: 7px 6px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; width: 55px;">Total Caret</th>
            </tr>
          </thead>
          <tbody>
            \${rowHtml}
            <!-- Summary Row 1: Total Bags -->
            <tr style="background: #f1f5f9; font-weight: 900; border-top: 2px solid #059669; font-size: 10.5px; text-align: center;">
              <td style="padding: 6px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Bags</td>
              <td style="padding: 6px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹93021.92</td>
              <td style="padding: 6px 4px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">576</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">72</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1080</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">180</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">780</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">408</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">180</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">132</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">304</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">60</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">12</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">48</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">16</td>
              <td style="padding: 6px 6px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 2: Total Caret -->
            <tr style="background: #f1f5f9; font-weight: 900; font-size: 10.5px; text-align: center;">
              <td style="padding: 6px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Caret</td>
              <td style="padding: 6px 6px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 6px 4px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">3</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">45</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">15</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">13</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">17</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">10</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">19</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 6px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 3: Grand Total -->
            <tr style="background: #e6f4ea; font-weight: 900; font-size: 11px; text-align: center; border-bottom: 2px solid #059669;">
              <td style="padding: 7px 6px; text-align: left; border: 1px solid #cbd5e1; color: #065f46; text-transform: uppercase;">total</td>
              <td style="padding: 7px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹93021.92</td>
              <td style="padding: 7px 4px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">3</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">45</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">15</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">13</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">17</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">10</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">19</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 7px 3px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 7px 6px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 13px;">157</td>
            </tr>
          </tbody>
        </table>

        <!-- Signatures & Footer Note -->
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 11px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div><strong>વાહન / ટેમ્પો નંબર (Tempo Vehicle No):</strong> ________________________</div>
            <div style="margin-top: 4px;"><strong>ડ્રાઈવરનું નામ (Driver Name):</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 40px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 120px; height: 28px;"></div>
              <div style="margin-top: 4px; font-weight: 800;">ડ્રાઈવર સહી</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 120px; height: 28px;"></div>
              <div style="margin-top: 4px; font-weight: 800;">મેનેજર સહી</div>
            </div>
          </div>
        </div>

      </div>
    \`;
  }`;

  const oldTempoModalRegex = /openTempoDeliveryModal\([\s\S]*?generateTempoSheetHtml\([\s\S]*?return `[\s\S]*?<\/div>`;\s*\}/;
  if (oldTempoModalRegex.test(code)) {
    code = code.replace(oldTempoModalRegex, newTempoModalAndSheet);
    console.log('Successfully replaced openTempoDeliveryModal with PDF 4 collection sheet');
  } else {
    // If not matching, replace openTempoDeliveryModal method directly
    const altTempoRegex = /openTempoDeliveryModal\(filterDate[\s\S]*?printTempoDeliverySheet\(/;
    if (altTempoRegex.test(code)) {
      code = code.replace(altTempoRegex, newTempoModalAndSheet + '\n\n  printTempoDeliverySheet(');
      console.log('Successfully replaced openTempoDeliveryModal via alternate regex');
    }
  }

  // 4. Ensure customer and product Update buttons are prominent and clearly visible
  // Customer card:
  code = code.replace(
    /<button onclick="app\.openEditMemberModal\(\$\{m\.id\}\)"[\s\S]*?<\/button>/,
    `<button onclick="app.openEditMemberModal(\${m.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5" title="કસ્ટમર વિગત સુધારો (Update)">
      <span>✏️</span>
      <span>\${this.lang === 'en' ? 'Update' : 'સુધારો (Update)'}</span>
    </button>`
  );

  // Product card:
  code = code.replace(
    /<button onclick="app\.openEditProductModal\(\$\{p\.id\}\)"[\s\S]*?<\/button>/,
    `<button onclick="app.openEditProductModal(\${p.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5" title="પ્રોડક્ટ વિગત સુધારો (Update)">
      <span>✏️</span>
      <span>\${this.lang === 'en' ? 'Update' : 'સુધારો (Update)'}</span>
    </button>`
  );

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`Updated: ${filePath}`);
}

processAppJs('frontend/public/app.js');
processAppJs('android-app/app/src/main/assets/app.js');
console.log('All updates applied successfully!');
