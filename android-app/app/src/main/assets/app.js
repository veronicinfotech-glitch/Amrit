class SwatMilkApp {
  constructor() {
    this.apiBase = window.location.origin + '/api';
    this.token = localStorage.getItem('swat_milk_jwt') || 'swat_auth_token_active';
    this.user = JSON.parse(localStorage.getItem('swat_milk_user') || 'null') || {
      id: 1,
      full_name: 'Vijay Odedra',
      username: 'operator',
      email: 'vijay.swatdairy@gmail.com',
      role: 'operator',
      mobile: '+91 98251 01001',
      center_id: '1',
      center_name: 'Amrit Dairy & Milk Center',
      center_code: 'AMRIT-HQ'
    };
    this.currentCenterId = localStorage.getItem('swat_center_id') || '1';
    this.currentScreen = 'dashboard';
    this.authTab = 'login';
    this.lang = localStorage.getItem('amrit_milk_lang') || localStorage.getItem('swat_milk_lang') || localStorage.getItem('preferred_language') || 'gu';
    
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

    // Product catalog
    this.products = [
      { id: 1, nameGu: 'તાજા 500', nameEn: 'Taaza 500ml', rate: 24.00, defaultFat: 4.0, defaultSnf: 8.5, icon: '🥛', image: 'images/pro1.jpeg', packType: '500 ml' },
      { id: 2, nameGu: 'તાજા 1 લિ', nameEn: 'Taaza 1 Ltr', rate: 48.00, defaultFat: 4.2, defaultSnf: 8.5, icon: '🍶', image: 'images/pro2.png', packType: '1 Ltr' },
      { id: 3, nameGu: 'શક્તિ 500', nameEn: 'Shakti 500ml', rate: 32.00, defaultFat: 5.5, defaultSnf: 9.0, icon: '⚡', image: 'images/pro3.jpg', packType: '500 ml' },
      { id: 4, nameGu: 'SNF 500', nameEn: 'SNF 500ml', rate: 28.00, defaultFat: 4.5, defaultSnf: 8.8, icon: '🧪', image: 'images/pro4.jpeg', packType: '500 ml' },
      { id: 5, nameGu: 'ગોલ્ડ 500', nameEn: 'Gold 500ml', rate: 36.00, defaultFat: 6.5, defaultSnf: 9.0, icon: '🧈', image: 'images/pro5.jpeg', packType: '500 ml' },
      { id: 6, nameGu: 'ગોલ્ડ 6 લિ', nameEn: 'Gold 6 Ltr', rate: 432.00, defaultFat: 6.5, defaultSnf: 9.0, icon: '🛢️', image: 'images/pro6.jpeg', packType: '6 Ltr' },
      { id: 7, nameGu: 'T-Special', nameEn: 'T-Special 500ml', rate: 30.00, defaultFat: 5.0, defaultSnf: 8.8, icon: '🫖', image: 'images/pro7.jpg', packType: '500 ml' },
      { id: 8, nameGu: 'બફેલો 500', nameEn: 'Buffalo 500ml', rate: 38.00, defaultFat: 7.0, defaultSnf: 9.2, icon: '🐃', image: 'images/pro7.webp', packType: '500 ml' },
      { id: 9, nameGu: 'તાજા 180', nameEn: 'Taaza 180ml', rate: 10.00, defaultFat: 3.5, defaultSnf: 8.4, icon: '🧃', image: 'images/pro1.jpeg', packType: '180 ml' }
    ];

    this.orderState = {
      selectedMemberId: '1',
      showAll: true,
      items: {}
    };
    this.initOrderItems();

    this.productViewMode = 'classic';
    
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

    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active' };
    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);
    this.membersCache = [];
    this.ordersCache = [];
    
    try {
      const savedProds = localStorage.getItem('amrit_products_cache');
      if (savedProds) {
        this.products = JSON.parse(savedProds);
      }
    } catch (e) {}

    this.initUserScopedData();
  }

  getDefaultSampleMembers() {
    return [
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
  }

  getDefaultSampleOrders() {
    const today = new Date().toISOString().split('T')[0];
    return [
      { id: 101, member_id: 1, member_code: 'SWAT-0001', member_name: 'Rajeshbhai Patel', mobile: '9825101001', product_id: 1, product_name: 'તાજા 500 (Taaza 500ml)', quantity: 2, rate: 24.00, amount: 48.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 },
      { id: 102, member_id: 1, member_code: 'SWAT-0001', member_name: 'Rajeshbhai Patel', mobile: '9825101001', product_id: 5, product_name: 'ગોલ્ડ 500 (Gold 500ml)', quantity: 1, rate: 36.00, amount: 36.00, session: 'morning', date: today, status: 'active', fat: 6.5, snf: 9.0 },
      { id: 103, member_id: 2, member_code: 'SWAT-0002', member_name: 'Devraj Gadhvi', mobile: '9825101002', product_id: 7, product_name: 'બફેલો 500 (Buffalo 500ml)', quantity: 3, rate: 38.00, amount: 114.00, session: 'evening', date: today, status: 'active', fat: 7.0, snf: 9.2 },
      { id: 104, member_id: 4, member_code: 'SWAT-0004', member_name: 'Vikram Rathod', mobile: '9825101004', product_id: 3, product_name: 'શક્તિ 500 (Shakti 500ml)', quantity: 2, rate: 32.00, amount: 64.00, session: 'morning', date: today, status: 'active', fat: 5.5, snf: 9.0 }
    ];
  }

  getUserDataKey() {
    if (!this.user) return 'guest';
    const key = (this.user.username || this.user.mobile || String(this.user.id) || 'guest').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    return key || 'guest';
  }

  initUserScopedData() {
    const userKey = this.getUserDataKey();
    const isDemo = this.user && (this.user.username === 'operator' || userKey === 'operator' || userKey === '1');

    // 1. Members Scoping
    const userMembersKey = `amrit_members_user_${userKey}`;
    const savedMembers = localStorage.getItem(userMembersKey);
    if (savedMembers) {
      try {
        this.membersCache = JSON.parse(savedMembers);
      } catch(e) { this.membersCache = []; }
    } else if (isDemo) {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    } else {
      // Clean start for new user, but if saved previously it will load above!
      this.membersCache = [];
      this.saveMembersToStorage();
    }

    // 2. Orders Scoping
    const userOrdersKey = `amrit_orders_user_${userKey}`;
    const savedOrders = localStorage.getItem(userOrdersKey);
    if (savedOrders) {
      try {
        this.ordersCache = JSON.parse(savedOrders);
      } catch(e) { this.ordersCache = []; }
    } else if (isDemo) {
      this.ordersCache = this.getDefaultSampleOrders();
      this.saveOrdersToStorage();
    } else {
      // Clean start for new user, but if saved previously it will load above!
      this.ordersCache = [];
      this.saveOrdersToStorage();
    }

    if (this.membersCache && this.membersCache.length > 0) {
      this.orderState.selectedMemberId = String(this.membersCache[0].id);
    } else {
      this.orderState.selectedMemberId = '';
    }
  }

  saveMembersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(`amrit_members_user_${userKey}`, JSON.stringify(this.membersCache || []));
    localStorage.setItem('amrit_members_cache', JSON.stringify(this.membersCache || []));
  }

  saveOrdersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(`amrit_orders_user_${userKey}`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));
  }

  initOrderItems() {
    this.products.forEach(p => {
      if (!this.orderState.items[p.id]) {
        this.orderState.items[p.id] = { morning: (p.id === 1 ? 2 : (p.id === 5 ? 1 : 0)), evening: 0 };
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

  getT(key) {
    const dict = {
      gu: {
        appName: 'અમૃત મિલ્ક',
        appTagline: 'ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ',
        dashboard: 'ડેશબોર્ડ',
        orders: 'ઓર્ડર્સ',
        customer: 'કસ્ટમર',
        product: 'પ્રોડક્ટ',
        reports: 'રિપોર્ટ્સ',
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
        tempoSheet: 'ટેમ્પો',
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
        dashboard: 'Dashboard',
        orders: 'Orders',
        customer: 'Customer',
        product: 'Product',
        reports: 'Reports',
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
        tempoSheet: 'Tempo',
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
        dashboard: 'डैशबोर्ड',
        orders: 'ऑर्डर्स',
        customer: 'कस्टमर',
        product: 'प्रोडक्ट',
        reports: 'रिपोर्ट्स',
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
        tempoSheet: 'टेंपो',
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
        <div class="w-10 h-10 rounded-2xl bg-[#0860BC]/10 text-[#0860BC] flex items-center justify-center text-xl mx-auto shadow-2xs">🌐</div>
        <div>
          <h3 class="font-black text-sm text-slate-800">ભાષા પસંદ કરો (Language)</h3>
          <p class="text-[10px] text-slate-400 font-bold mt-0.5">Choose your preferred language</p>
        </div>
        <div class="space-y-2 pt-1">
          <button onclick="app.setLanguage('gu')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'gu' ? 'bg-[#0860BC] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>ગુજરાતી (Gujarati)</span>
            ${this.lang === 'gu' ? '<span class="text-sm">✓</span>' : ''}
          </button>
          <button onclick="app.setLanguage('en')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'en' ? 'bg-[#0860BC] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>English (English)</span>
            ${this.lang === 'en' ? '<span class="text-sm">✓</span>' : ''}
          </button>
          <button onclick="app.setLanguage('hi')" class="w-full py-2.5 px-3.5 rounded-xl font-black text-xs flex items-center justify-between transition ${this.lang === 'hi' ? 'bg-[#0860BC] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
            <span>हिंदी (Hindi)</span>
            ${this.lang === 'hi' ? '<span class="text-sm">✓</span>' : ''}
          </button>
        </div>
      </div>
    `);
  }

  openPackagesModal(preselectedKey) {
    const isEn = this.lang === 'en';
    const isHi = this.lang === 'hi';
    const selectedKey = preselectedKey || this.currentSelectedPackage || '1_month';
    this.currentSelectedPackage = selectedKey;

    const title = isEn ? '👑 Subscription Packages' : (isHi ? '👑 प्रीमियम सब्सक्रिप्शन प्लान' : '👑 સબ્સ્ક્રિપ્શન પ્લાન્સ (Packages)');
    const subtitle = isEn ? 'Tap any package to select and activate with code' : (isHi ? 'प्लान चुनें और कोड दर्ज कर एक्टिवेट करें' : 'કોઈપણ પ્લાન પર ક્લિક કરી પસંદ કરો અને કોડ દાખલ કરો');
    const validityStr = isEn ? 'Days Validity' : (isHi ? 'दिन वैलिडिटी' : 'દિવસ વેલિડિટી');

    const packages = [
      {
        key: '1_month',
        name: isEn ? '1 Month (૧ મહિનો)' : (isHi ? '१ महीना (1 Month)' : '૧ મહિનો (1 Month)'),
        days: 30,
        price: '₹699',
        badge: 'Basic',
        badgeBg: 'bg-blue-100 text-blue-800',
        cardBorder: 'border-blue-200',
        activeRing: 'ring-2 ring-blue-600 bg-blue-50/80 border-blue-500 shadow-md',
        priceColor: 'text-[#0860BC]'
      },
      {
        key: '3_months',
        name: isEn ? '3 Months (૩ મહિના)' : (isHi ? '३ महीने (3 Months)' : '૩ મહિના (3 Months)'),
        days: 90,
        price: '₹1,999',
        badge: 'Popular',
        badgeBg: 'bg-emerald-100 text-emerald-800',
        cardBorder: 'border-emerald-200',
        activeRing: 'ring-2 ring-emerald-600 bg-emerald-50/80 border-emerald-500 shadow-md',
        priceColor: 'text-emerald-600'
      },
      {
        key: '6_months',
        name: isEn ? '6 Months (૬ મહિના)' : (isHi ? '६ महीने (6 Months)' : '૬ મહિના (6 Months)'),
        days: 180,
        price: '₹3,899',
        badge: 'Saving',
        badgeBg: 'bg-amber-100 text-amber-800',
        cardBorder: 'border-amber-200',
        activeRing: 'ring-2 ring-amber-500 bg-amber-50/80 border-amber-500 shadow-md',
        priceColor: 'text-amber-600'
      },
      {
        key: '1_year',
        name: isEn ? '1 Year (૧ વર્ષ)' : (isHi ? '१ साल (1 Year)' : '૧ વર્ષ (1 Year)'),
        days: 365,
        price: '₹7,777',
        badge: 'Best Value 🔥',
        badgeBg: 'bg-purple-600 text-white',
        cardBorder: 'border-purple-300',
        activeRing: 'ring-2 ring-purple-600 bg-purple-50/80 border-purple-500 shadow-md',
        priceColor: 'text-purple-600'
      }
    ];

    const currentPkg = packages.find(p => p.key === selectedKey) || packages[0];
    const waText = encodeURIComponent(`Hello Admin, I want to purchase Amrit Dairy ${currentPkg.name} (${currentPkg.price} for ${currentPkg.days} days). Please send activation code.`);

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-white border-2 border-slate-200/90 p-1 shadow-sm flex-shrink-0 flex items-center justify-center overflow-hidden">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain">
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg leading-tight">${title}</h3>
              <p class="text-xs text-slate-500 font-bold">${subtitle}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- 4 Selectable Package Cards -->
        <div class="space-y-2.5">
          ${packages.map(pkg => {
            const isSelected = pkg.key === selectedKey;
            return `
              <div onclick="app.selectPackageInModal('${pkg.key}')" class="cursor-pointer p-3.5 sm:p-4 rounded-2xl border-2 transition-all duration-150 relative flex items-center justify-between ${isSelected ? pkg.activeRing : 'border-slate-200 bg-white hover:border-slate-300'}">
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-[#0860BC] bg-[#0860BC] text-white text-xs font-black' : 'border-slate-300 bg-white'}">
                    ${isSelected ? '✓' : ''}
                  </div>
                  <div>
                    <div class="flex items-center space-x-2">
                      <span class="text-sm sm:text-base font-black text-slate-900">${pkg.name}</span>
                      <span class="text-[9.5px] px-2 py-0.5 rounded-lg font-black ${pkg.badgeBg}">${pkg.badge}</span>
                    </div>
                    <div class="text-xs text-slate-500 font-bold mt-0.5">${pkg.days} ${validityStr}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-lg sm:text-xl font-black ${pkg.priceColor}">${pkg.price}</div>
                  <div class="text-[10px] font-bold ${isSelected ? 'text-[#0860BC] font-black' : 'text-slate-400'}">
                    ${isSelected ? '● પસંદ કરેલ' : 'ક્લિક કરો'}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Selected Package Action Box -->
        <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div class="flex items-center justify-between pb-2.5 border-b border-blue-200/60">
            <div>
              <span class="text-xs font-bold text-slate-500 block">પસંદ કરેલ પ્લાન (Selected Plan):</span>
              <span class="text-sm sm:text-base font-black text-[#0860BC]">${currentPkg.name} • ${currentPkg.price}</span>
            </div>
            <span class="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black">${currentPkg.days} દિવસ</span>
          </div>

          <!-- 1. WhatsApp Button to get code from Admin -->
          <a href="https://wa.me/916352790142?text=${waText}" target="_blank" class="w-full py-3.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black text-sm rounded-2xl shadow-md active:scale-95 transition flex items-center justify-center space-x-2">
            <img src="images/whatsapp.svg" alt="WA" class="w-5 h-5 object-contain inline-block" />
            <span>WhatsApp પર ${currentPkg.price} નો કોડ મેળવો</span>
          </a>

          <!-- 2. Direct Code Input Field for this plan -->
          <div class="pt-1">
            <label class="block text-xs sm:text-sm font-black text-slate-700 mb-1.5">
              🔑 એડમિન દ્વારા આપેલ એક્ટિવેશન કોડ દાખલ કરો:
            </label>
            <div class="flex space-x-2">
              <input type="text" id="modal-package-code-input" placeholder="દા.ત. AMRIT-XXXX-XX" class="flex-1 bg-white py-3.5 px-4 rounded-2xl border-2 border-blue-200 font-mono font-black text-sm text-center uppercase tracking-wider text-[#0860BC] focus:border-[#0860BC] focus:outline-none placeholder:normal-case placeholder:font-normal placeholder:tracking-normal">
              <button onclick="app.submitPackageActivationCode()" class="px-5 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-sm rounded-2xl shadow-md active:scale-95 transition flex items-center justify-center whitespace-nowrap">
                <span>સક્રિય કરો ➔</span>
              </button>
            </div>
          </div>
        </div>
                <span>સક્રિય કરો ➔</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Features summary -->
        <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-[10px] text-slate-600 font-bold space-y-1">
          <div class="flex items-center space-x-1.5 text-emerald-700">
            <span>✓</span>
            <span>અમર્યાદિત ગ્રાહક અને દૂધ કલેક્શન ડેટા</span>
          </div>
          <div class="flex items-center space-x-1.5 text-emerald-700">
            <span>✓</span>
            <span>ઇન્સ્ટન્ટ WhatsApp PDF બિલ અને સ્ટેટમેન્ટ</span>
          </div>
          <div class="flex items-center space-x-1.5 text-emerald-700">
            <span>✓</span>
            <span>24x7 કસ્ટમર સપોર્ટ હેલ્પલાઇન</span>
          </div>
        </div>

      </div>
    `);
  }

  selectPackageInModal(planKey) {
    this.openPackagesModal(planKey);
  }

  async submitPackageActivationCode() {
    const inputEl = document.getElementById('modal-package-code-input') || document.getElementById('input-activation-code');
    const code = (inputEl ? inputEl.value.trim().toUpperCase() : '');
    if (!code) {
      this.showToast('કૃપા કરીને એક્ટિવેશન કોડ દાખલ કરો', 'error');
      return;
    }
    await this.verifyActivationCode(code);
  }


  getUserInitials() {
    if (!this.user) return 'U';
    const name = (this.user.full_name || this.user.username || 'User').trim();
    return name.charAt(0).toUpperCase();
  }

  getUserDisplayName() {
    if (!this.user) return 'User';
    if (this.user.username === 'VeronicByAmrit') return 'Veronic Admin';
    return this.user.full_name || this.user.username || 'User';
  }

  openAuthModal() {
    const rawExpiry = localStorage.getItem('amrit_subscription_expiry') || 'Not Subscribed';
    const subType = localStorage.getItem('amrit_subscription_type') || '';
    const rawStartDate = localStorage.getItem('amrit_subscription_start_date') || '';
    const activePlan = localStorage.getItem('amrit_subscription_plan') || (subType === '2_days_trial' ? '2 Days Free Trial' : '1 Year Pack (૧ વર્ષ)');
    const hasActive = this.hasActiveSubscription();
    const isSuperAdmin = this.user && this.user.username === 'VeronicByAmrit';
    const initial = this.getUserInitials();
    const name = this.getUserDisplayName();
    
    // Only display mobile if it is an actual phone number, NOT equal to username
    let mobile = (this.user && this.user.mobile) || '';
    if (this.user && this.user.username && mobile === this.user.username && !/^\+?[0-9]{10,12}$/.test(mobile)) {
      mobile = '';
    }
    const email = (this.user && this.user.email && !this.user.email.endsWith('@amritdairy.com')) ? this.user.email : '';

    // Determine plan days based strictly on 4 official packages
    let planDays = 365;
    if (activePlan.includes('1 Month') || activePlan.includes('૧ મહિનો') || activePlan.includes('699') || activePlan.includes('30')) {
      planDays = 30;
    } else if (activePlan.includes('3 Month') || activePlan.includes('૩ મહિના') || activePlan.includes('1999') || activePlan.includes('1,999') || activePlan.includes('90')) {
      planDays = 90;
    } else if (activePlan.includes('6 Month') || activePlan.includes('૬ મહિના') || activePlan.includes('3899') || activePlan.includes('3,899') || activePlan.includes('180')) {
      planDays = 180;
    } else {
      planDays = 365;
    }

    // Format Start (Purchased) Date
    let displayStartDate = rawStartDate;
    let startDateObj = new Date();
    if (displayStartDate && displayStartDate.includes('-')) {
      const p = displayStartDate.split('-');
      if (p.length === 3) {
        displayStartDate = `${p[2]}-${p[1]}-${p[0]}`;
        startDateObj = new Date(rawStartDate);
      }
    } else {
      const todayIso = new Date().toISOString().split('T')[0];
      localStorage.setItem('amrit_subscription_start_date', todayIso);
      const todayP = todayIso.split('-');
      displayStartDate = `${todayP[2]}-${todayP[1]}-${todayP[0]}`;
      startDateObj = new Date(todayIso);
    }

    // Format Ending (Expiry) Date - Strictly Real Date (No Lifetime for regular users)
    let displayExpiry = rawExpiry;
    let daysRemainingText = '';
    
    if (isSuperAdmin) {
      displayExpiry = 'Lifetime';
      daysRemainingText = 'આજીવન સક્રિય (Lifetime VIP)';
    } else {
      let expIso = rawExpiry;
      // If rawExpiry is 'lifetime', invalid, or not formatted as YYYY-MM-DD, compute accurate expiry
      if (!expIso || expIso === 'lifetime' || expIso === 'Not Subscribed' || !expIso.includes('-')) {
        const expDate = new Date(startDateObj.getTime() + (planDays * 24 * 60 * 60 * 1000));
        expIso = expDate.toISOString().split('T')[0];
        localStorage.setItem('amrit_subscription_expiry', expIso);
      }
      
      const parts = expIso.split('-');
      if (parts.length === 3) {
        displayExpiry = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      try {
        const expDate = new Date(expIso);
        const todayDate = new Date(new Date().toISOString().split('T')[0]);
        const diffDays = Math.ceil((expDate - todayDate) / (1000 * 60 * 60 * 24));
        if (diffDays > 0) {
          daysRemainingText = `${diffDays} દિવસ બાકી (${diffDays} Days Left)`;
        } else {
          daysRemainingText = 'મુદત સમાપ્ત (Expired)';
        }
      } catch (e) {
        daysRemainingText = `${planDays} દિવસ બાકી`;
      }
    }

    if (subType === '2_days_trial' && !localStorage.getItem('amrit_subscription_plan')) {
      displayExpiry += (this.lang === 'en' ? ' (Trial)' : ' (ટ્રાયલ)');
    }

    this.openModal(`
      <div class="relative p-5 sm:p-6 max-w-xs mx-auto text-center space-y-3.5 font-sans">
        <!-- Top Right Cross (✕) Close Button -->
        <button onclick="app.closeModal()" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95 shadow-2xs">✕</button>

        <!-- Professional Avatar with First Letter Initial (Perfect Round Circle) -->
        <div style="width: 72px; height: 72px; min-width: 72px; min-height: 72px; max-width: 72px; max-height: 72px;" class="rounded-full bg-gradient-to-tr from-[#0860BC] to-[#5D9FE3] text-white flex items-center justify-center text-3xl font-black mx-auto shadow-xl border-3 border-white ring-4 ring-blue-100 flex-shrink-0">
          ${initial}
        </div>

        <!-- User Details -->
        <div>
          <h3 class="font-black text-lg text-slate-900 tracking-tight">${name}</h3>
          ${mobile ? `<p class="text-xs text-slate-600 font-bold mt-0.5 tracking-wider">${mobile}</p>` : ''}
          ${email ? `<p class="text-[11px] text-slate-400 font-medium">${email}</p>` : ''}
          <div class="mt-1.5 inline-flex items-center space-x-1.5 px-3 py-0.8 rounded-full ${isSuperAdmin ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-sky-100 text-[#0860BC] border border-sky-200'} text-[10.5px] font-black">
            <span>${isSuperAdmin ? '🛡️ સુપર એડમિન (Super Admin)' : (this.lang === 'en' ? '👤 Operator (User Mode)' : (this.lang === 'hi' ? '👤 ऑपरेटर (User Mode)' : '👤 ઓપરેટર (યુઝર મોડ)'))}</span>
          </div>
        </div>

        <!-- Subscription / Account Status Card with Complete Purchasing & Ending Dates -->
        <div class="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 text-left space-y-2 text-xs shadow-2xs">
          <!-- Status -->
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">${this.lang === 'en' ? 'Account Status:' : (this.lang === 'hi' ? 'अकाउंट स्टेटस:' : 'એકાઉન્ટ સ્ટેટસ:')}</span>
            <span class="font-black ${hasActive || isSuperAdmin ? 'text-emerald-600' : 'text-amber-600'}">● ${isSuperAdmin ? (this.lang === 'en' ? 'Lifetime Admin' : 'લાઈફટાઈમ એડમિન') : (hasActive ? (this.lang === 'en' ? 'Active' : (this.lang === 'hi' ? 'एक्टिव (Active)' : 'એક્ટિવ (Active)')) : (this.lang === 'en' ? 'Activation Required' : 'એક્ટિવેશન જરૂરી'))}</span>
          </div>
          <!-- Plan Name -->
          <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
            <span class="font-bold text-slate-500">${this.lang === 'en' ? 'Active Package:' : (this.lang === 'hi' ? 'सक्रिय पैकेज:' : 'સક્રિય પેકેજ:')}</span>
            <span class="font-black text-[#0860BC] text-right">${isSuperAdmin ? 'Lifetime VIP' : activePlan}</span>
          </div>
          <!-- Purchasing / Start Date -->
          <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
            <span class="font-bold text-slate-500">${this.lang === 'en' ? 'Purchase Date:' : (this.lang === 'hi' ? 'खरीद तारीख:' : 'ખરીદ્યા તારીખ:')}</span>
            <span class="font-black text-slate-800">${isSuperAdmin ? '30-09-2026' : displayStartDate}</span>
          </div>
          <!-- Ending / Expiry Date -->
          <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
            <span class="font-bold text-slate-500">${this.lang === 'en' ? 'Ending Date:' : (this.lang === 'hi' ? 'समाप्ति तारीख:' : 'સમાપ્તિ તારીખ:')}</span>
            <span class="font-black text-rose-600">${isSuperAdmin ? 'Lifetime' : displayExpiry}</span>
          </div>
          <!-- Remaining Days -->
          ${daysRemainingText ? `
            <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5 bg-sky-50/70 -mx-3.5 -mb-3.5 p-2.5 rounded-b-2xl">
              <span class="font-bold text-slate-600">વેલિડિટી બાકી:</span>
              <span class="font-black text-[#0860BC]">${daysRemainingText}</span>
            </div>
          ` : ''}
        </div>

        <!-- Packages Button -->
        <div class="pt-0.5 space-y-2">
          <button onclick="app.closeModal(); app.openPackagesModal();" class="w-full py-2.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-900 border border-amber-300 rounded-2xl font-black text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-xs">
            <span>📦</span>
            <span>પેકેજ / પ્લાન્સ જુઓ (View Packages)</span>
          </button>
          <button onclick="app.handleLogout()" class="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-2xl font-black text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-2xs">
            <span>🚪</span>
            <span>${this.lang === 'en' ? 'Logout' : (this.lang === 'hi' ? 'लॉगआउट (Logout)' : 'લૉગ આઉટ (Logout)')}</span>
          </button>
        </div>
      </div>
    `);
  }


  openActivationCodeModal() {
    const expiry = localStorage.getItem('amrit_subscription_expiry') || 'Not Subscribed';
    const hasActive = this.hasActiveSubscription();

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-white border-2 border-slate-200/90 p-1 shadow-sm flex-shrink-0 flex items-center justify-center overflow-hidden">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain">
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">એકાઉન્ટ એક્ટિવેશન કોડ</h3>
              <p class="text-xs text-slate-500 font-bold">${hasActive ? 'એક્ટિવ વેલિડિટી: ' + expiry : 'પ્લાન પસંદ કરી કોડ મેળવો'}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- 1. OFFICIAL PACKAGES LIST (1M: 699, 3M: 1999, 6M: 3899, 1Y: 7777) -->
        <div class="bg-slate-50 border-2 border-slate-200 rounded-3xl p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs sm:text-sm font-black text-slate-800">👑 સબ્સ્ક્રિપ્શન પ્લાન્સ (Packages):</span>
            <span class="text-xs font-bold text-[#0860BC]">ઓફિશિયલ દર</span>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <!-- 1 Month: 699 -->
            <div onclick="app.openPackagesModal('1_month')" class="cursor-pointer p-3 bg-white hover:bg-blue-50/60 rounded-2xl border-2 border-blue-200 shadow-2xs transition active:scale-95">
              <div class="flex items-center justify-between">
                <div class="text-xs font-black text-slate-700">૧ મહિનો (1M)</div>
                <span class="text-[9px] font-black text-[#0860BC]">પસંદ કરો</span>
              </div>
              <div class="text-base sm:text-lg font-black text-[#0860BC] my-0.5">₹699</div>
              <div class="text-[10px] text-slate-400 font-bold">30 દિવસ વેલિડિટી</div>
            </div>

            <!-- 3 Months: 1999 -->
            <div onclick="app.openPackagesModal('3_months')" class="cursor-pointer p-3 bg-white hover:bg-emerald-50/60 rounded-2xl border-2 border-emerald-200 shadow-2xs transition active:scale-95">
              <div class="flex items-center justify-between">
                <div class="text-xs font-black text-emerald-700">૩ મહિના (3M)</div>
                <span class="text-[9px] font-black text-emerald-600">પસંદ કરો</span>
              </div>
              <div class="text-base sm:text-lg font-black text-emerald-600 my-0.5">₹1,999</div>
              <div class="text-[10px] text-slate-400 font-bold">90 દિવસ વેલિડિટી</div>
            </div>

            <!-- 6 Months: 3899 -->
            <div onclick="app.openPackagesModal('6_months')" class="cursor-pointer p-3 bg-white hover:bg-amber-50/60 rounded-2xl border-2 border-amber-200 shadow-2xs relative transition active:scale-95">
              <div class="absolute -top-1.5 right-1.5 px-2 py-0.2 rounded-full bg-amber-500 text-white font-black text-[8px] uppercase">Popular</div>
              <div class="flex items-center justify-between">
                <div class="text-xs font-black text-amber-700">૬ મહિના (6M)</div>
                <span class="text-[9px] font-black text-amber-600">પસંદ કરો</span>
              </div>
              <div class="text-base sm:text-lg font-black text-amber-600 my-0.5">₹3,899</div>
              <div class="text-[10px] text-slate-400 font-bold">180 દિવસ વેલિડિટી</div>
            </div>

            <!-- 1 Year: 7777 -->
            <div onclick="app.openPackagesModal('1_year')" class="cursor-pointer p-3 bg-white hover:bg-purple-50/60 rounded-2xl border-2 border-purple-300 shadow-2xs transition active:scale-95">
              <div class="flex items-center justify-between">
                <div class="text-xs font-black text-purple-700">૧ વર્ષ (1 Year)</div>
                <span class="text-[9px] font-black text-purple-600">પસંદ કરો</span>
              </div>
              <div class="text-base sm:text-lg font-black text-purple-600 my-0.5">₹7,777</div>
              <div class="text-[10px] text-slate-400 font-bold">365 દિવસ વેલિડિટી</div>
            </div>
          </div>
        </div>

        <!-- 2. CONTACT SUPPORT NUMBERS -->
        <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-3xl p-4 space-y-2.5 shadow-xs">
          <div class="flex items-center space-x-2 text-[#0860BC]">
            <span class="text-base">📞</span>
            <span class="font-black text-xs sm:text-sm">એક્ટિવેશન કોડ મેળવવા માટે સંપર્ક કરો:</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <!-- Contact 1: +91 63527 90142 -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૧</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 63527 90142</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+916352790142" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>

            <!-- Contact 2: +91 95104 69165 -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૨</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 95104 69165</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+919510469165" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. CODE INPUT BOX -->
        <div class="bg-white border-2 border-slate-200 rounded-3xl p-4 sm:p-5 space-y-3 shadow-sm">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-800 mb-1.5">
              🔑 એડમિન દ્વારા આપેલ કોડ દાખલ કરો:
            </label>
            <input type="text" id="input-activation-code" placeholder="દા.ત. AMRIT-XXXX-XX" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-base text-center uppercase tracking-widest text-[#0860BC] focus:bg-white focus:border-[#0860BC] placeholder:normal-case placeholder:tracking-normal placeholder:font-normal">
          </div>

          <button onclick="app.verifyActivationCode()" class="w-full py-4 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-sm sm:text-base rounded-2xl shadow-md active:scale-95 transition flex items-center justify-center space-x-2">
            <span>🚀</span>
            <span>કોડ વેરિફાય કરો અને શરૂ કરો</span>
          </button>
        </div>

      </div>
    `);
  }

  async verifyActivationCode(providedCode) {
    let code = (providedCode || '').trim().toUpperCase();
    if (!code) {
      const inputEl = document.getElementById('modal-package-code-input') || document.getElementById('input-activation-code');
      code = (inputEl ? inputEl.value.trim().toUpperCase() : '');
    }

    if (!code) {
      this.showToast('કૃપા કરીને એક્ટિવેશન કોડ દાખલ કરો', 'error');
      return;
    }

    try {
      const res = await fetch(this.apiBase + '/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, username: (this.user ? (this.user.username || this.user.mobile) : 'user') })
      });
      const data = await res.json();
      if (data && data.success) {
        const username = data.target_user || (this.user ? (this.user.username || this.user.full_name) : 'User');
        if (!this.user || !this.user.id) {
          this.user = {
            id: Date.now(),
            full_name: username,
            username: username,
            mobile: username,
            role: 'operator',
            center_name: 'Amrit Dairy Center',
            center_code: 'AMRIT-HQ'
          };
          localStorage.setItem('swat_milk_user', JSON.stringify(this.user));
        }

        const planTitle = data.plan_name || '1 Month (Basic) - ₹699';
        localStorage.setItem('amrit_subscription_plan', planTitle);
        localStorage.setItem('amrit_subscription_code', code);
        localStorage.setItem('amrit_subscription_expiry', data.expiry);
        localStorage.setItem('amrit_subscription_type', 'paid_plan');
        localStorage.setItem('amrit_subscription_start_date', new Date().toISOString().split('T')[0]);
        localStorage.setItem('amrit_is_logged_in', 'true');
        localStorage.setItem('amrit_session_date', new Date().toISOString().split('T')[0]);
        this.isLoggedIn = true;
        this.initUserScopedData();

        this.closeModal();
        this.showToast(`🎉 એક્ટિવેશન સફળ! ${planTitle} (${data.expiry} સુધી) સક્રિય થયું.`, 'success');
        this.navigate('dashboard');
        return;
      } else {
        if (this.verifyLocalCode(code)) return;
        this.showToast(data.message || '❌ અમાન્ય અથવા વપરાઈ ગયેલ એક્ટિવેશન કોડ!', 'error');
        return;
      }
    } catch (e) {
      if (this.verifyLocalCode(code)) return;
      this.showToast('❌ અમાન્ય એક્ટિવેશન કોડ! સાચો કોડ દાખલ કરો.', 'error');
    }
  }

  verifyLocalCode(code) {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) return false;

    let localCodes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [
      { code: 'AMRIT-2026-VIP', days: 3650, plan_name: 'Lifetime VIP (આજીવન)' },
      { code: 'VERONIC-8080-GO', days: 365, plan_name: '1 Year Pack (૧ વર્ષ) - ₹7777' },
      { code: 'AMRIT-1Y-7788', days: 365, plan_name: '1 Year Pack (૧ વર્ષ) - ₹7777' },
      { code: 'AMRIT-6M-5522', days: 180, plan_name: '6 Months Pack (૬ મહિના) - ₹3899' },
      { code: 'AMRIT-3M-3311', days: 90, plan_name: '3 Months Pack (૩ મહિના) - ₹1999' },
      { code: 'AMRIT-1M-1100', days: 30, plan_name: '1 Month Pack (૧ મહિનો) - ₹699' }
    ];

    let found = localCodes.find(c => c.code && c.code.toUpperCase() === cleanCode);

    // If not in local array, parse algorithmic format e.g. AMRIT-VANSH-1M-3640 or AMRIT-1Y-7788
    if (!found) {
      if (cleanCode.startsWith('AMRIT') || cleanCode.startsWith('VERONIC') || cleanCode.startsWith('SWAT')) {
        let days = 365;
        let planName = '1 Year (૧ વર્ષ) - ₹7,777';
        let planKey = '1_year';

        if (cleanCode.includes('-1M-') || cleanCode.includes('-30D-') || cleanCode.endsWith('-1M') || cleanCode.endsWith('-30D')) {
          days = 30;
          planName = '1 Month (૧ મહિનો) - ₹699';
          planKey = '1_month';
        } else if (cleanCode.includes('-3M-') || cleanCode.includes('-90D-') || cleanCode.endsWith('-3M') || cleanCode.endsWith('-90D')) {
          days = 90;
          planName = '3 Months (૩ મહિના) - ₹1,999';
          planKey = '3_months';
        } else if (cleanCode.includes('-6M-') || cleanCode.includes('-180D-') || cleanCode.endsWith('-6M') || cleanCode.endsWith('-180D')) {
          days = 180;
          planName = '6 Months (૬ મહિના) - ₹3,899';
          planKey = '6_months';
        } else if (cleanCode.includes('-1Y-') || cleanCode.includes('-365D-') || cleanCode.includes('-12M-') || cleanCode.endsWith('-1Y') || cleanCode.endsWith('-365D')) {
          days = 365;
          planName = '1 Year (૧ વર્ષ) - ₹7,777';
          planKey = '1_year';
        } else if (cleanCode.includes('VIP') || cleanCode.includes('3650D') || cleanCode.includes('LIFETIME')) {
          days = 3650;
          planName = 'Lifetime VIP (આજીવન)';
          planKey = 'lifetime';
        }

        const parts = cleanCode.split('-');
        let extractedUser = '';
        if (parts.length >= 4) {
          extractedUser = parts[1];
        }

        found = {
          code: cleanCode,
          days: days,
          plan_name: planName,
          plan_key: planKey,
          target_user: extractedUser || 'User',
          is_used: false
        };
        localCodes.unshift(found);
      }
    }

    if (found && !found.is_used) {
      found.is_used = true;
      found.used_at = new Date().toISOString();
      found.used_by = (this.user ? (this.user.username || this.user.mobile) : (found.target_user || 'User'));
      localStorage.setItem('amrit_local_codes', JSON.stringify(localCodes));

      const d = new Date();
      d.setDate(d.getDate() + (found.days || 365));
      const expStr = d.toISOString().split('T')[0];

      const username = found.target_user || (this.user ? (this.user.username || this.user.full_name) : 'User');
      if (!this.user || !this.user.id) {
        this.user = {
          id: Date.now(),
          full_name: username,
          username: username,
          mobile: username,
          role: 'operator',
          center_name: 'Amrit Dairy Center',
          center_code: 'AMRIT-HQ'
        };
        localStorage.setItem('swat_milk_user', JSON.stringify(this.user));
      }

      const planTitle = found.plan_name || '1 Year Pack';
      localStorage.setItem('amrit_subscription_plan', planTitle);
      localStorage.setItem('amrit_subscription_code', cleanCode);
      localStorage.setItem('amrit_subscription_expiry', expStr);
      localStorage.setItem('amrit_subscription_type', 'paid_plan');
      localStorage.setItem('amrit_subscription_start_date', new Date().toISOString().split('T')[0]);
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', new Date().toISOString().split('T')[0]);
      this.isLoggedIn = true;
      this.initUserScopedData();

      this.closeModal();
      this.showToast(`🎉 એક્ટિવેશન સફળ! ${planTitle} (${expStr} સુધી) સક્રિય થયું.`, 'success');
      this.navigate('dashboard');
      return true;
    }
    return false;
  }

  toggleAdminDemoMode() {
    this.adminDemoMode = !this.adminDemoMode;
    if (this.adminDemoMode) {
      this.currentScreen = 'dashboard';
      this.showToast('📱 ડેરી એપ ડેમો વ્યુ મોડ સક્રિય થયો', 'info');
    } else {
      this.currentScreen = 'admin-portal';
      this.showToast('👑 Veronic Admin કોડ પોર્ટલ', 'info');
    }
    this.render();
  }

  handleAdminPlanChange(val) {
    const customWrapper = document.getElementById('admin-custom-days-wrapper');
    if (!customWrapper) return;
    if (val.startsWith('custom')) {
      customWrapper.classList.remove('hidden');
    } else {
      customWrapper.classList.add('hidden');
    }
  }

  async handleAdminAutoGenerateCode() {
    const targetUserEl = document.getElementById('admin-target-user');
    const planSelectEl = document.getElementById('admin-plan-select');
    const customDaysEl = document.getElementById('admin-custom-days-input');

    const target_user = (targetUserEl ? targetUserEl.value.trim() : '');
    const planVal = planSelectEl ? planSelectEl.value : '1_month|30|1 Month (૧ મહિનો)';
    let [plan_key, daysStr, plan_name] = planVal.split('|');
    let days = parseInt(daysStr, 10);
    if (plan_key === 'custom') {
      days = parseInt(customDaysEl ? customDaysEl.value : '30', 10) || 30;
      plan_name = `Custom (${days} દિવસ)`;
    }

    try {
      const res = await fetch(this.apiBase + '/admin/codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        },
        body: JSON.stringify({
          target_user,
          plan_key,
          plan_name,
          days
        })
      });
      const data = await res.json();
      if (data && data.success && data.code) {
        const localCodes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [];
        localCodes.unshift(data.code);
        localStorage.setItem('amrit_local_codes', JSON.stringify(localCodes));

        this.displayGeneratedCodeResult(data.code);
        this.showToast(`✨ નવો કોડ બન્યો: ${data.code.code}`, 'success');
        this.render();
        return;
      }
    } catch (e) {}

    // Local / Offline Code Generation
    const cleanUser = (target_user || '').replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase();
    let planTag = '1Y';
    if (days <= 7) planTag = '7D';
    else if (days <= 15) planTag = '15D';
    else if (days <= 30) planTag = '1M';
    else if (days <= 90) planTag = '3M';
    else if (days <= 180) planTag = '6M';
    else if (days <= 365) planTag = '1Y';
    else if (days >= 3650) planTag = 'VIP';
    else planTag = `${days}D`;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const codeStr = cleanUser ? `AMRIT-${cleanUser}-${planTag}-${randomNum}` : `AMRIT-${planTag}-${randomNum}`;

    const localCodes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [];
    const newCodeObj = {
      id: Date.now(),
      code: codeStr,
      target_user,
      plan_key,
      days,
      plan_name,
      is_used: 0,
      created_at: new Date().toISOString().split('T')[0]
    };
    localCodes.unshift(newCodeObj);
    localStorage.setItem('amrit_local_codes', JSON.stringify(localCodes));
    this.displayGeneratedCodeResult(newCodeObj);
    this.showToast(`✨ નવો કોડ બન્યો: ${codeStr}`, 'success');
    this.render();
  }

  displayGeneratedCodeResult(codeObj) {
    this._lastGeneratedCode = codeObj;
  }

  async handleAdminDeleteCode(id) {
    if (!confirm('શું તમે આ એક્ટિવેશન કોડ ડિલીટ કરવા માંગો છો?')) return;
    try {
      await fetch(this.apiBase + '/admin/codes/' + id, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + this.token }
      });
    } catch (e) {}

    const localCodes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [];
    const updated = localCodes.filter(c => c.id !== id);
    localStorage.setItem('amrit_local_codes', JSON.stringify(updated));
    this.showToast('કોડ ડિલીટ થયો', 'info');
    this.render();
  }

  async openAdminCodeGeneratorModal() {
    if (!this.user || this.user.username !== 'VeronicByAmrit') {
      this.showToast('⚠️ ફક્ત Veronic Admin જ એડમિન પોર્ટલ વાપરી શકે છે.', 'error');
      this.navigate('dashboard');
      return;
    }
    this.currentScreen = 'admin-portal';
    this.render();
  }

  setAuthTab(tab) {
    this.authTab = tab;
    this.render();
  }

  getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return [
      {
        id: 1,
        first_name: 'Vijay',
        last_name: 'Odedra',
        full_name: 'Vijay Odedra',
        email: 'vijay.swatdairy@gmail.com',
        mobile: '9825101001',
        username: 'operator',
        password: 'password',
        role: 'operator',
        center_name: 'Vero Milk Dairy Center',
        is_activated: true,
        created_at: new Date().toISOString()
      }
    ];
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
    const list = this.getRegisteredUsers();
    return list.find(u => 
      (u.username && u.username.toLowerCase() === clean) ||
      (u.email && u.email.toLowerCase() === clean) ||
      (u.mobile && u.mobile.replace(/[^0-9]/g, '') === clean.replace(/[^0-9]/g, '')) ||
      (u.first_name && u.first_name.toLowerCase() === clean)
    );
  }

  async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter email or username' : 'કૃપા કરીને ઈમેઈલ અથવા યુઝરનેમ દાખલ કરો', 'error');
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      return;
    }

    // Special VeronicByAmrit Super Admin login (ONLY THIS OPENS ADMIN PORTAL)
    if (username === 'VeronicByAmrit' && password === 'VeronicByAmrit_8080') {
      try {
        const res = await fetch(this.apiBase + '/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (data && data.success && data.user) {
          this.token = data.token;
          this.user = data.user;
          localStorage.setItem('swat_milk_jwt', data.token);
        }
      } catch (e) {}

      const adminUser = {
        id: 4,
        full_name: 'Veronic Admin (Super Admin)',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'admin',
        mobile: '+91 63527 90142',
        center_name: 'Vero Head Office',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', new Date().toISOString().split('T')[0]);
      this.isLoggedIn = true;
      this.adminDemoMode = false;
      this.currentScreen = 'admin-portal';
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ!', 'success');
      this.render();
      return;
    }

    // Regular User Login Flow:
    const matched = this.findRegisteredUser(username);
    if (matched) {
      this.user = matched;
      localStorage.setItem('swat_milk_user', JSON.stringify(matched));
    } else {
      // Create user record on demand
      const isNum = /^[0-9]{10,12}$/.test(username.replace(/[^0-9]/g, ''));
      const newUser = {
        id: Date.now(),
        full_name: username.split('@')[0] || username,
        first_name: username.split('@')[0] || username,
        last_name: '',
        username: username,
        email: username.includes('@') ? username : `${username.toLowerCase().replace(/[^a-z0-9]/g, '')}@veromilk.com`,
        role: 'operator',
        mobile: isNum ? username : '',
        password: password,
        center_name: 'Vero Milk Dairy Center',
        center_code: 'VERO-' + Math.floor(100 + Math.random() * 900),
        is_activated: true,
        created_at: new Date().toISOString()
      };
      this.user = newUser;
      this.saveRegisteredUser(newUser);
      localStorage.setItem('swat_milk_user', JSON.stringify(newUser));
    }

    // Ensure user session and 2-day free trial on first login if not already activated
    const today = new Date().toISOString().split('T')[0];
    const currentExp = localStorage.getItem('amrit_subscription_expiry');
    if (!currentExp || currentExp === 'Not Subscribed') {
      const d = new Date();
      d.setDate(d.getDate() + 2); // strictly 2 days free trial
      const expStr = d.toISOString().split('T')[0];
      localStorage.setItem('amrit_subscription_expiry', expStr);
      localStorage.setItem('amrit_subscription_plan', '2 Days Free Trial (૨ દિવસ ફ્રી ટ્રાયલ)');
      localStorage.setItem('amrit_subscription_type', 'free_trial');
      localStorage.setItem('amrit_subscription_start_date', today);
    }

    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    this.isLoggedIn = true;

    // Load existing user-scoped data (members & orders) without wiping anything
    this.initUserScopedData();

    this.showToast(`✅ લૉગિન સફળ! સ્વાગત છે, ${this.getUserDisplayName()}`, 'success');
    this.navigate('dashboard');
  }

  async handleSignup() {
    const firstEl = document.getElementById('signup-firstname');
    const lastEl = document.getElementById('signup-lastname');
    const emailEl = document.getElementById('signup-email');
    const passEl = document.getElementById('signup-password');
    const confirmEl = document.getElementById('signup-confirmpassword');

    const firstName = firstEl ? firstEl.value.trim() : '';
    const lastName = lastEl ? lastEl.value.trim() : '';
    const emailOrMobile = emailEl ? emailEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';
    const confirmPassword = confirmEl ? confirmEl.value.trim() : '';

    if (!firstName) {
      this.showToast(this.lang === 'en' ? 'Please enter First Name' : 'કૃપા કરીને નામ દાખલ કરો', 'error');
      return;
    }
    if (!emailOrMobile) {
      this.showToast(this.lang === 'en' ? 'Please enter Email or Mobile' : 'કૃપા કરીને ઈમેઈલ અથવા મોબાઈલ દાખલ કરો', 'error');
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter Password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      this.showToast(this.lang === 'en' ? 'Passwords do not match!' : 'પાસવર્ડ મેળ ખાતા નથી!', 'error');
      return;
    }

    const fullName = lastName ? `${firstName} ${lastName}` : firstName;
    const isMobile = /^[0-9]{10,12}$/.test(emailOrMobile.replace(/[^0-9]/g, ''));
    const safeEmail = emailOrMobile.includes('@') ? emailOrMobile : `${firstName.toLowerCase().replace(/[^a-z0-9]/g, '')}@veromilk.com`;
    const safeMobile = isMobile ? emailOrMobile : '';

    const newUserId = Date.now();
    const newUser = {
      id: newUserId,
      full_name: fullName,
      first_name: firstName,
      last_name: lastName,
      surname: lastName,
      username: emailOrMobile,
      email: safeEmail,
      role: 'operator',
      mobile: safeMobile,
      password: password,
      center_name: 'Vero Milk Dairy Center',
      center_code: 'VERO-' + Math.floor(100 + Math.random() * 900),
      is_activated: true,
      created_at: new Date().toISOString()
    };

    // Save into registered users registry
    this.saveRegisteredUser(newUser);
    this.user = newUser;
    localStorage.setItem('swat_milk_user', JSON.stringify(newUser));

    // Grant 2 days free trial strictly
    const today = new Date().toISOString().split('T')[0];
    const d = new Date();
    d.setDate(d.getDate() + 2); // 2 days trial only
    const expStr = d.toISOString().split('T')[0];

    localStorage.setItem('amrit_subscription_expiry', expStr);
    localStorage.setItem('amrit_subscription_plan', '2 Days Free Trial (૨ દિવસ ફ્રી ટ્રાયલ)');
    localStorage.setItem('amrit_subscription_type', 'free_trial');
    localStorage.setItem('amrit_subscription_start_date', today);
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    this.isLoggedIn = true;

    // Initialize user-scoped storage cleanly for this user
    this.initUserScopedData();

    this.showToast(`🎉 એકાઉન્ટ રજીસ્ટર થયું! ૨ દિવસ ફ્રી ટ્રાયલ શરૂ થઈ, ${fullName}`, 'success');
    this.navigate('dashboard');
  }

  openForgotPasswordModal() {
    const registered = this.getRegisteredUsers();
    let usersListHtml = registered.map(u => `
      <div onclick="app.fillLoginCredentials('${u.username || u.email}', '${u.password || '123456'}')" class="p-3 bg-slate-50 hover:bg-sky-50 rounded-xl border border-slate-200 cursor-pointer text-left transition flex items-center justify-between">
        <div>
          <div class="font-bold text-xs text-slate-800">${u.full_name || u.first_name}</div>
          <div class="text-[10px] text-slate-500">${u.email || u.mobile || u.username}</div>
        </div>
        <span class="text-xs text-[#0860BC] font-black">Fill & Login →</span>
      </div>
    `).join('');

    this.openModal(`
      <div class="p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between border-b pb-2">
          <h3 class="font-black text-sm text-slate-800">🔐 પાસવર્ડ સહાય (Password Assistance)</h3>
          <button onclick="app.closeModal()" class="text-slate-400 hover:text-slate-600 font-black text-lg">&times;</button>
        </div>
        <p class="text-xs text-slate-600">તમારા ઉપકરણમાં નોંધાયેલા એકાઉન્ટ્સમાંથી પસંદ કરો:</p>
        <div class="space-y-2 max-h-48 overflow-y-auto">
          ${usersListHtml || '<div class="text-xs text-slate-400 text-center py-4">કોઈ નોંધાયેલ એકાઉન્ટ મળ્યું નથી</div>'}
        </div>
        <div class="pt-2 border-t flex justify-end">
          <button onclick="app.closeModal()" class="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold">બંધ કરો</button>
        </div>
      </div>
    `);
  }

  fillLoginCredentials(username, password) {
    this.closeModal();
    this.setAuthTab('login');
    setTimeout(() => {
      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      if (userEl) userEl.value = username;
      if (passEl) passEl.value = password;
      this.handleLogin();
    }, 100);
  }

  handleLogout() {
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    this.isLoggedIn = false;
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }

  renderLoginScreen(viewport, header) {
    if (header) {
      header.classList.add('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-center min-h-screen';
    }

    const isSignup = this.authTab === 'signup';

    if (!isSignup) {
      // ==========================================
      // LOGIN SCREEN (MATCHING REFERENCE DESIGN IMAGE)
      // ==========================================
      viewport.innerHTML = `
        <div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-between font-sans select-none bg-white">
          
          <div>
            <!-- Top Hero Curved Header with Vibrant Gradient & Wavy Curve -->
            <div class="auth-wave-header relative">
              <!-- Top Right Language Switch Pill -->
              <div class="flex justify-end mb-2">
                <button onclick="app.openLanguageModal()" class="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 border border-white/35 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-sm backdrop-blur-sm cursor-pointer">
                  <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>
                  <span>${this.getT('langName')}</span>
                  <svg class="w-3 h-3 text-white opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
                </button>
              </div>

              <!-- Header Title & Concentric Glowing Logo Badge -->
              <div class="flex items-center justify-between pb-6">
                <!-- Branding Typography -->
                <div class="space-y-1 text-left">
                  <h1 class="text-2xl sm:text-3xl font-black tracking-tight leading-none text-white drop-shadow-sm">AMRIT (${this.lang === 'hi' ? 'अमृत' : (this.lang === 'en' ? 'Amrit' : 'અમૃત')})</h1>
                  <p class="text-xs sm:text-[13px] font-bold text-sky-100 tracking-wide">${this.getT('appTagline')}</p>
                  <div class="w-12 h-1 bg-white rounded-full mt-2"></div>
                </div>

                <!-- Concentric Circular Badge -->
                <div class="auth-concentric-badge-outer">
                  <div class="auth-concentric-badge-middle">
                    <div class="auth-concentric-badge-inner">
                      <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain" onerror="this.src='/images/logo.png'">
                    </div>
                  </div>
                </div>
              </div>

              <!-- Wave divider at bottom of header -->
              <div class="auth-wave-bottom">
                <svg viewBox="0 0 500 150" preserveAspectRatio="none">
                  <path d="M0.00,49.98 C149.99,150.00 349.89,-49.98 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" style="stroke: none; fill: #EBF4FE;"></path>
                  <path d="M0.00,70.00 C180.00,160.00 320.00,20.00 500.00,70.00 L500.00,150.00 L0.00,150.00 Z" style="stroke: none; fill: #FFFFFF;"></path>
                </svg>
              </div>
            </div>

            <!-- Main Body: Floating Login Card -->
            <div class="auth-card-floating text-left space-y-4">
              <!-- Heading & Subtitle -->
              <div>
                <h2 class="text-2xl font-black text-slate-900 tracking-tight leading-tight">Login</h2>
                <p class="text-[13.5px] font-bold text-slate-800 mt-0.5">${this.lang === 'en' ? 'Sign in to your account' : (this.lang === 'hi' ? 'अपने अकाउंट में प्रवेश करें' : 'તમારા એકાઉન્ટમાં પ્રવેશ કરો')}</p>
                <div class="w-10 h-1 bg-[#0070EB] rounded-full mt-1.5 mb-2"></div>
              </div>

              <!-- Input Stack -->
              <div class="space-y-3 pt-1">
                <!-- Username / Mobile Input -->
                <div class="auth-input-item">
                  <div class="auth-input-icon-box">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
                  </div>
                  <div class="auth-input-text-wrap">
                    <label class="auth-input-title" for="login-username">${this.lang === 'en' ? 'Username / Mobile Number' : (this.lang === 'hi' ? 'यूजरनेम / मोबाइल नंबर' : 'યુઝરનેમ / મોબાઈલ નંબર')}</label>
                    <input type="text" id="login-username" placeholder="${this.lang === 'en' ? 'Enter username or mobile number' : (this.lang === 'hi' ? 'यूजरनेम या मोबाइल नंबर दर्ज करें' : 'યુઝરનેમ અથવા મોબાઈલ નંબર દાખલ કરો')}" class="auth-input-control" autocomplete="username">
                  </div>
                </div>

                <!-- Password Input with Toggle -->
                <div class="auth-input-item">
                  <div class="auth-input-icon-box">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/></svg>
                  </div>
                  <div class="auth-input-text-wrap">
                    <label class="auth-input-title" for="login-password">${this.lang === 'en' ? 'Password' : (this.lang === 'hi' ? 'पासवर्ड' : 'પાસવર્ડ')}</label>
                    <input type="password" id="login-password" placeholder="${this.lang === 'en' ? 'Enter password' : (this.lang === 'hi' ? 'पासवर्ड दर्ज करें' : 'પાસવર્ડ દાખલ કરો')}" class="auth-input-control" autocomplete="current-password">
                  </div>
                  <button type="button" onclick="app.togglePasswordVisibility('login-password', this)" class="text-slate-400 hover:text-[#0070EB] p-1 transition cursor-pointer" title="Show / Hide Password">
                    <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  </button>
                </div>
              </div>

              <!-- Remember Me & Create Account Row -->
              <div class="flex items-center justify-between pt-1">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" id="remember-me" checked class="w-4 h-4 text-[#0070EB] rounded border-slate-300 focus:ring-[#0070EB] cursor-pointer accent-[#0070EB]">
                  <span class="text-xs font-bold text-slate-800">${this.lang === 'en' ? 'Remember me' : (this.lang === 'hi' ? 'मुझे याद रखें' : 'મને યાદ રાખો')}</span>
                </label>
                <button type="button" onclick="app.setAuthTab('signup')" class="text-[#0070EB] hover:text-[#0055D4] text-xs font-black flex items-center gap-1 transition cursor-pointer">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
                  <span>Create an account</span>
                </button>
              </div>

              <!-- Sign In CTA Button (Vibrant Blue Gradient Pill with Arrow) -->
              <div class="pt-3 pb-1 flex justify-center">
                <button onclick="app.handleLogin()" class="auth-gradient-pill-btn">
                  <div class="auth-arrow-circle">
                    <svg class="w-4 h-4 text-[#0077FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                  </div>
                  <div class="auth-btn-divider"></div>
                  <span class="text-base font-black tracking-wide pr-2">Sign in</span>
                </button>
              </div>

            </div>

            <!-- Support & Helpline Card (2 Days Free Trial) -->
            <div class="auth-trial-card">
              <div class="flex items-center justify-between">
                <h3 class="text-sm sm:text-base font-black text-white tracking-wide">${this.lang === 'en' ? '2 Days Free Trial Available' : (this.lang === 'hi' ? '2 दिन फ्री ट्रायल सुविधा' : '2 દિવસ ફ્રી ટ્રાયલ સુવિધા')}</h3>
                <button type="button" onclick="app.openPackagesModal()" class="px-2.5 py-1 bg-white/20 hover:bg-white/30 active:scale-95 border border-white/35 rounded-xl text-[10px] font-black text-white flex items-center space-x-1 transition shadow-xs cursor-pointer" title="View all subscription plans">
                  <span>👑</span>
                  <span>${this.lang === 'en' ? 'View Plans' : (this.lang === 'hi' ? 'प्लान देखें' : 'પ્લાન જુઓ')}</span>
                </button>
              </div>
              <div class="w-full border-b border-white/20 my-2"></div>
              <p onclick="app.openPackagesModal()" class="text-[11.5px] leading-relaxed text-sky-100 font-medium cursor-pointer hover:text-white transition">
                ${this.lang === 'en' ? '2 days free trial available for new users. Contact the numbers below or tap here to view all premium plans and features.' : (this.lang === 'hi' ? 'नए यूजर्स के लिए 2 दिन का फ्री ट्रायल उपलब्ध है। सभी प्रीमियम प्लान और फीचर देखने के लिए नीचे दिए गए नंबर पर संपर्क करें।' : 'નવા યુઝર્સ માટે 2 દિવસની ફ્રી ટ્રાયલ ઉપલબ્ધ છે. બધા પ્રીમિયમ પ્લાન અને ફીચર જોવા માટે નીચે આપેલા નંબરનો સંપર્ક કરો.')}
              </p>

              <div class="grid grid-cols-2 gap-2.5 pt-3">
                <!-- Contact 1 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 63527 90142</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+916352790142" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>

                <!-- Contact 2 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 95104 69165</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+919510469165" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- Bottom Waved Footer Decoration -->
          <div class="w-full relative overflow-hidden pointer-events-none mt-auto">
            <svg viewBox="0 0 500 80" preserveAspectRatio="none" class="w-full h-12 block">
              <path d="M0.00,49.98 C150.00,10.00 350.00,80.00 500.00,30.00 L500.00,80.00 L0.00,80.00 Z" style="stroke: none; fill: #E1EEFC;"></path>
            </svg>
          </div>

        </div>
      `;
    } else {
      // ==========================================
      // SIGN UP SCREEN
      // ==========================================
      viewport.innerHTML = `
        <div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-between font-sans select-none bg-white">
          
          <div>
            <!-- Top Curved Bar for Sign Up -->
            <div class="auth-wave-header-signup text-white shadow-sm relative">
              <div class="flex items-center justify-between relative z-10">
                <!-- Back Arrow Button -->
                <button onclick="app.setAuthTab('login')" class="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-lg font-black transition active:scale-95 shadow-sm cursor-pointer" title="Back to Login">
                  <span>‹</span>
                </button>

                <!-- Center Title -->
                <h2 class="text-base sm:text-lg font-black text-white tracking-wide">Sign up</h2>

                <!-- Language Button -->
                <button onclick="app.openLanguageModal()" class="px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-[10px] font-black transition shadow-sm cursor-pointer">
                  <span>🌐</span>
                </button>
              </div>

              <!-- Wave divider at bottom of header -->
              <div class="auth-wave-bottom">
                <svg viewBox="0 0 500 150" preserveAspectRatio="none">
                  <path d="M0.00,49.98 C149.99,150.00 349.89,-49.98 500.00,49.98 L500.00,150.00 L0.00,150.00 Z" style="stroke: none; fill: #EBF4FE;"></path>
                  <path d="M0.00,70.00 C180.00,160.00 320.00,20.00 500.00,70.00 L500.00,150.00 L0.00,150.00 Z" style="stroke: none; fill: #FFFFFF;"></path>
                </svg>
              </div>
            </div>

            <!-- Sign Up Form Stack -->
            <div class="auth-card-floating text-left space-y-3.5 mt-2">
              
              <!-- First Name -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-firstname">First Name</label>
                  <input type="text" id="signup-firstname" placeholder="Enter first name (e.g. Steve)" class="auth-input-control" autocomplete="given-name">
                </div>
              </div>

              <!-- Last Name -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-lastname">Last name</label>
                  <input type="text" id="signup-lastname" placeholder="Enter last name (e.g. Rogers)" class="auth-input-control" autocomplete="family-name">
                </div>
              </div>

              <!-- Email / Mobile -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-email">Email / Mobile Number</label>
                  <input type="text" id="signup-email" placeholder="Enter email or 10-digit mobile" class="auth-input-control" autocomplete="email">
                </div>
              </div>

              <!-- Password -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-password">Password</label>
                  <input type="password" id="signup-password" placeholder="Create a secure password" class="auth-input-control" autocomplete="new-password">
                </div>
                <button type="button" onclick="app.togglePasswordVisibility('signup-password', this)" class="text-slate-400 hover:text-[#0070EB] p-1 transition cursor-pointer" title="Show / Hide Password">
                  <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </button>
              </div>

              <!-- Confirm Password -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-confirmpassword">Confirm Password</label>
                  <input type="password" id="signup-confirmpassword" placeholder="Confirm your password" class="auth-input-control" autocomplete="new-password">
                </div>
                <button type="button" onclick="app.togglePasswordVisibility('signup-confirmpassword', this)" class="text-slate-400 hover:text-[#0070EB] p-1 transition cursor-pointer" title="Show / Hide Password">
                  <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </button>
              </div>

              <!-- Register Button -->
              <div class="pt-3 pb-1 flex justify-center">
                <button onclick="app.handleSignup()" class="auth-gradient-pill-btn">
                  <div class="auth-arrow-circle">
                    <svg class="w-4 h-4 text-[#0077FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                  </div>
                  <div class="auth-btn-divider"></div>
                  <span class="text-base font-black tracking-wide pr-2">Register</span>
                </button>
              </div>

              <!-- Return to Sign In Link -->
              <div class="pt-2 text-center">
                <button type="button" onclick="app.setAuthTab('login')" class="text-xs font-bold text-slate-500 hover:text-[#0070EB] transition cursor-pointer">
                  Already have an account? <span class="font-black text-[#0070EB] underline">Sign in</span>
                </button>
              </div>

            </div>
          </div>

          <!-- Bottom Waved Footer Decoration -->
          <div class="w-full relative overflow-hidden pointer-events-none mt-auto">
            <svg viewBox="0 0 500 80" preserveAspectRatio="none" class="w-full h-12 block">
              <path d="M0.00,49.98 C150.00,10.00 350.00,80.00 500.00,30.00 L500.00,80.00 L0.00,80.00 Z" style="stroke: none; fill: #E1EEFC;"></path>
            </svg>
          </div>

        </div>
      `;
    }
  }


    renderAdminPortal(viewport, header) {
    if (!this.user || this.user.username !== 'VeronicByAmrit') {
      this.currentScreen = 'dashboard';
      this.navigate('dashboard');
      return;
    }
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-2.5">
          <div class="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-900 flex items-center justify-center p-0.5 shadow-md flex-shrink-0 font-black text-lg">
            👑
          </div>
          <div>
            <h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">VERONIC ADMIN PORTAL</h1>
            <p class="text-[9.5px] text-amber-200 font-bold">એક્ટિવેશન કોડ જનરેટર અને કંટ્રોલ</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.toggleAdminDemoMode()" title="Switch to Dairy App View" class="px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-[11px] font-black flex items-center space-x-1 shadow">
            <span>📱</span>
            <span class="hidden xs:inline">ડેરી એપ</span>
          </button>
          <button onclick="app.handleLogout()" title="Logout" class="w-8 h-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-black flex items-center justify-center shadow">
            <span>🚪</span>
          </button>
        </div>
      `;
    }

    let codes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [
      { id: 1, code: 'AMRIT-VIP-3650D-9900', target_user: 'Super VIP Dairy', plan_name: 'Lifetime VIP (આજીવન)', days: 3650, is_used: 0, created_at: '2026-09-30' },
      { id: 2, code: 'AMRIT-PATEL-1Y-4892', target_user: 'Patel Dairy', plan_name: '1 Year (૧ વર્ષ) - ₹7777', days: 365, is_used: 0, created_at: '2026-09-30' },
      { id: 3, code: 'AMRIT-NAVAGAM-6M-5522', target_user: 'Navagam Milk Center', plan_name: '6 Months (૬ મહિના) - ₹3899', days: 180, is_used: 0, created_at: '2026-09-30' },
      { id: 4, code: 'AMRIT-RAMESH-1M-3311', target_user: 'Ramesh Patel', plan_name: '1 Month (૧ મહિનો) - ₹699', days: 30, is_used: 0, created_at: '2026-09-30' }
    ];

    const availableCodes = codes.filter(c => !c.is_used);
    const usedCodes = codes.filter(c => c.is_used);
    const adminTab = this.adminCodeFilterTab || 'all';
    const searchQuery = (this.adminCodeSearch || '').trim().toLowerCase();

    const filteredCodes = codes.filter(c => {
      if (adminTab === 'available' && c.is_used) return false;
      if (adminTab === 'used' && !c.is_used) return false;
      if (searchQuery) {
        const matchCode = (c.code || '').toLowerCase().includes(searchQuery);
        const matchUser = (c.target_user || '').toLowerCase().includes(searchQuery);
        const matchUsedBy = (c.used_by_user || '').toLowerCase().includes(searchQuery);
        if (!matchCode && !matchUser && !matchUsedBy) return false;
      }
      return true;
    });

    const lastGen = this._lastGeneratedCode;

    viewport.innerHTML = `
      <div class="space-y-4 pb-12 pt-1 font-sans">
        
        <!-- Top Metrics Cards -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-gradient-to-br from-amber-500 to-yellow-500 text-slate-950 p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block opacity-90">કુલ કોડ્સ</span>
            <span class="text-xl font-black">${codes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-emerald-600 to-teal-600 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-emerald-100">ઉપલબ્ધ (Active)</span>
            <span class="text-xl font-black">${availableCodes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-slate-700 to-slate-900 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-slate-300">વપરાયેલ (Used)</span>
            <span class="text-xl font-black">${usedCodes.length}</span>
          </div>
        </div>

        <!-- AUTO CODE GENERATOR CARD -->
        <div class="bg-white border-2 border-amber-300 rounded-3xl p-4 sm:p-5 shadow-lg space-y-3.5">
          <div class="flex items-center space-x-2 border-b border-slate-100 pb-2.5">
            <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-black text-sm flex items-center justify-center shadow-inner">✨</div>
            <div>
              <h3 class="font-black text-sm text-slate-800">ઓટો એક્ટિવેશન કોડ જનરેટર</h3>
              <p class="text-[10px] text-slate-500 font-bold">કસ્ટમર નામ દાખલ કરો અને દિવસો/મહિના/વર્ષ મુજબ કોડ બનાવો</p>
            </div>
          </div>

          <!-- Input 1: User / Customer Name -->
          <div>
            <label class="block text-[11px] font-bold text-slate-700 mb-1">
              👤 કસ્ટમર / ડેરી યુઝરનું નામ અથવા મોબાઈલ નંબર *
            </label>
            <input type="text" id="admin-target-user" placeholder="દા.ત. Ramesh Patel અથવા 9825101002" class="w-full bg-[#EFF0F0] p-3 rounded-2xl border border-[#C6D6E4] font-bold text-xs text-slate-800 placeholder:font-normal focus:border-[#0860BC] focus:bg-white transition">
          </div>

          <!-- Input 2: Plan Selection (699, 1999, 3899, 7777) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[11px] font-bold text-slate-700 mb-1">
                ⏳ સમયગાળો (Validity / Plan Duration) *
              </label>
              <select id="admin-plan-select" onchange="app.handleAdminPlanChange(this.value)" class="w-full bg-[#EFF0F0] p-3 rounded-2xl border border-[#C6D6E4] font-bold text-xs text-slate-800 focus:border-[#0860BC] focus:bg-white transition">
                <option value="1_month|30|1 Month (૧ મહિનો) - ₹699" selected>૧ મહિનો (30 દિવસ) - ₹699</option>
                <option value="3_months|90|3 Months (૩ મહિના) - ₹1999">૩ મહિના (90 દિવસ) - ₹1,999</option>
                <option value="6_months|180|6 Months (૬ મહિના) - ₹3899">૬ મહિના (180 દિવસ) - ₹3,899</option>
                <option value="1_year|365|1 Year (૧ વર્ષ) - ₹7777">૧ વર્ષ (365 દિવસ) - ₹7,777</option>
                <option value="custom|custom|Custom Days (કસ્ટમ દિવસો)">કસ્ટમ દિવસો (Custom Days)...</option>
              </select>
            </div>

            <div id="admin-custom-days-wrapper" class="hidden">
              <label class="block text-[11px] font-bold text-slate-700 mb-1">
                🔢 કસ્ટમ દિવસો દાખલ કરો
              </label>
              <input type="number" id="admin-custom-days-input" min="1" max="5000" placeholder="દા.ત. 45" value="45" class="w-full bg-[#EFF0F0] p-3 rounded-2xl border border-[#C6D6E4] font-bold text-xs text-slate-800">
            </div>
          </div>

          <!-- Generate Button -->
          <button onclick="app.handleAdminAutoGenerateCode()" class="w-full py-3.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-md active:scale-95 transition flex items-center justify-center space-x-2">
            <span>✨</span>
            <span>ઓટો કોડ બનાવો (Generate Activation Code)</span>
          </button>

          <!-- Last Generated Result Banner -->
          ${lastGen ? `
            <div class="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 space-y-2.5 animate-fadeIn">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black text-emerald-800 uppercase">🎉 નવો કોડ જનરેટ થયો!</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[9px] font-black">${lastGen.plan_name || '1 Month'} (${lastGen.days}D)</span>
              </div>
              <div class="font-mono text-base sm:text-lg font-black text-slate-900 tracking-wider bg-white p-2.5 rounded-xl border border-emerald-200 text-center select-all">
                ${lastGen.code}
              </div>
              <div class="flex items-center space-x-2">
                <button onclick="app.copyCodeToClipboard('${lastGen.code}')" class="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs flex items-center justify-center space-x-1">
                  <span>📋</span>
                  <span>કોડ કોપી કરો</span>
                </button>
                <a href="https://wa.me/?text=${encodeURIComponent(`નમસ્તે ${lastGen.target_user || 'કસ્ટમર'},
તમારો અમૃત મિલ્ક ડેરી એપ એક્ટિવેશન કોડ: ${lastGen.code}
પ્લાન: ${lastGen.plan_name || '1 Month'} (${lastGen.days} દિવસ)
સપોર્ટ: +91 63527 90142`)}" target="_blank" class="flex-1 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black text-xs rounded-xl shadow-xs flex items-center justify-center space-x-1">
                  <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain inline-block" />
                  <span>WhatsApp મોકલો</span>
                </a>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- GENERATED CODES DIRECTORY & FILTER -->
        <div class="bg-white border border-slate-200 rounded-3xl p-4 shadow-md space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-black text-xs text-slate-800">📋 જનરેટ કરેલા કોડ્સનું લિસ્ટ (${codes.length})</h3>
            <button onclick="app.render()" class="text-[11px] font-bold text-[#0860BC] hover:underline flex items-center space-x-1">
              <span>🔄</span>
              <span>રિફ્રેશ</span>
            </button>
          </div>

          <!-- Filter Tabs -->
          <div class="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200">
            <button onclick="app.adminCodeFilterTab = 'all'; app.render();" class="py-1.5 text-xs font-black rounded-xl transition ${adminTab === 'all' ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-600'}">
              બધા (${codes.length})
            </button>
            <button onclick="app.adminCodeFilterTab = 'available'; app.render();" class="py-1.5 text-xs font-black rounded-xl transition ${adminTab === 'available' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'}">
              🟢 ઉપલબ્ધ (${availableCodes.length})
            </button>
            <button onclick="app.adminCodeFilterTab = 'used'; app.render();" class="py-1.5 text-xs font-black rounded-xl transition ${adminTab === 'used' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-600'}">
              🔴 વપરાયેલ (${usedCodes.length})
            </button>
          </div>

          <!-- Search Box -->
          <div class="relative">
            <input type="text" placeholder="કસ્ટમર નામ અથવા કોડ શોધો..." value="${this.adminCodeSearch || ''}" oninput="app.adminCodeSearch = this.value; app.render();" class="w-full bg-[#EFF0F0] py-2 pl-8 pr-3 rounded-xl border border-[#C6D6E4] text-xs font-semibold text-slate-800 focus:bg-white">
            <span class="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
          </div>

          <!-- Code Cards List -->
          <div class="space-y-2 max-h-80 overflow-y-auto pr-0.5">
            ${filteredCodes.length === 0 ? `
              <div class="p-6 text-center text-slate-400 text-xs font-bold">
                કોઈ કોડ મળ્યા નથી
              </div>
            ` : filteredCodes.map(c => {
              const waText = encodeURIComponent(`નમસ્તે ${c.target_user || 'કસ્ટમર'},
તમારો અમૃત મિલ્ક ડેરી એપ એક્ટિવેશન કોડ: ${c.code}
પ્લાન: ${c.plan_name || '1 Year'} (${c.days || 365} દિવસ)

એપમાં આ કોડ દાખલ કરી તમારું એકાઉન્ટ તરત શરૂ કરો.
સપોર્ટ: +91 63527 90142`);
              return `
                <div class="p-3 bg-white border ${c.is_used ? 'border-slate-200 bg-slate-50/50' : 'border-amber-200 shadow-xs'} rounded-2xl flex items-center justify-between gap-2">
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center space-x-1.5">
                      <span class="font-mono font-black text-xs text-slate-900 tracking-wider truncate">${c.code}</span>
                      <span class="px-1.5 py-0.5 rounded-full text-[8.5px] font-black ${c.is_used ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800'}">
                        ${c.is_used ? '🔴 વપરાઈ ગયેલ' : '🟢 ઉપલબ્ધ'}
                      </span>
                    </div>
                    <div class="text-[10px] text-slate-600 font-bold mt-0.5 truncate">
                      ${c.target_user ? `👤 ${c.target_user} • ` : ''}${c.plan_name || '1 Year'} (${c.days || 365}D)
                    </div>
                    ${c.is_used ? `
                      <div class="text-[9px] text-slate-400 font-medium">વપરાશકર્તા: ${c.used_by_user || 'User'} (${(c.used_at || '').substring(0, 10)})</div>
                    ` : ''}
                  </div>

                  <div class="flex items-center space-x-1 flex-shrink-0">
                    <button onclick="app.copyCodeToClipboard('${c.code}')" title="Copy Code" class="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold active:scale-95 transition">
                      📋
                    </button>
                    <a href="https://wa.me/?text=${waText}" target="_blank" title="Share WhatsApp" class="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-xl text-xs font-bold active:scale-95 transition flex items-center justify-center">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" />
                    </a>
                    <button onclick="app.handleAdminDeleteCode(${c.id})" title="Delete Code" class="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold active:scale-95 transition">
                      🗑️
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

  renderActivationLockScreen(viewport, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-2.5 mx-auto">
          <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center p-0.5 shadow overflow-hidden">
            <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain">
          </div>
          <h1 class="text-sm font-black text-white">AMRIT (અમૃત મિલ્ક)</h1>
        </div>
      `;
    }

    viewport.innerHTML = `
      <div class="p-4 sm:p-5 max-w-sm mx-auto flex flex-col justify-center min-h-[80vh] text-center space-y-4 font-sans">
        <div class="w-16 h-16 mx-auto rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center text-3xl shadow-md">
          🔐
        </div>

        <div>
          <h2 class="text-lg font-black text-slate-900 tracking-tight">એક્ટિવેશન કોડ જરૂરી છે</h2>
          <p class="text-xs text-slate-500 font-bold mt-1">ડેરી ડેશબોર્ડ વાપરવા માટે તમારો સક્રિય કોડ દાખલ કરો</p>
        </div>

        <!-- Packages Box (699, 1999, 3899, 7777) -->
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-left space-y-2">
          <div class="text-[11px] font-black text-slate-800">👑 સબ્સ્ક્રિપ્શન પ્લાન્સ:</div>
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2 bg-white rounded-xl border border-slate-200">
              <div class="text-[10px] font-bold text-slate-500">૧ મહિનો (30D)</div>
              <div class="text-sm font-black text-[#0860BC]">₹699</div>
            </div>
            <div class="p-2 bg-white rounded-xl border border-slate-200">
              <div class="text-[10px] font-bold text-slate-500">૩ મહિના (90D)</div>
              <div class="text-sm font-black text-emerald-600">₹1,999</div>
            </div>
            <div class="p-2 bg-white rounded-xl border border-slate-200">
              <div class="text-[10px] font-bold text-slate-500">૬ મહિના (180D)</div>
              <div class="text-sm font-black text-amber-600">₹3,899</div>
            </div>
            <div class="p-2 bg-white rounded-xl border border-slate-200">
              <div class="text-[10px] font-bold text-slate-500">૧ વર્ષ (365D)</div>
              <div class="text-sm font-black text-purple-600">₹7,777</div>
            </div>
          </div>
        </div>

        <!-- Contact support -->
        <div class="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-left space-y-2">
          <span class="text-[11px] font-black text-[#0860BC] block">📞 કોડ મેળવવા એડમિનનો સંપર્ક કરો:</span>
          <div class="grid grid-cols-2 gap-2 text-xs font-bold">
            <a href="tel:+916352790142" class="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-center space-x-1 text-slate-800">
              <span>📞</span>
              <span class="text-[11px]">+91 63527 90142</span>
            </a>
            <a href="tel:+919510469165" class="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-center space-x-1 text-slate-800">
              <span>📞</span>
              <span class="text-[11px]">+91 95104 69165</span>
            </a>
          </div>
        </div>

        <button onclick="app.openActivationCodeModal()" class="w-full py-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-xs sm:text-sm rounded-2xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1.5">
          <span>🔑</span>
          <span>એક્ટિવેશન કોડ દાખલ કરો</span>
        </button>

        <button onclick="app.handleLogout()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
          🚪 લૉગ આઉટ (Logout)
        </button>
      </div>
    `;
  }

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

    // Regular User Must Have Active Subscription
    if (!this.hasActiveSubscription()) {
      this.renderActivationLockScreen(viewport, header);
      this.updateBottomNav();
      return;
    }

    if (this.currentScreen === 'dashboard') {
      if (header) {
        header.innerHTML = `
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center p-0.5 shadow-md overflow-hidden flex-shrink-0">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='/images/logo.png'; this.onerror=null;">
            </div>
            <div>
              <h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">AMRIT (અમૃત મિલ્ક)</h1>
              <p class="text-[9.5px] text-sky-100 font-bold">ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button onclick="app.openTempoDeliveryModal()" title="Tempo Sheet" class="px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 border border-amber-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
              <span>🚚 ટેમ્પો</span>
            </button>
            <button onclick="app.openLanguageModal()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
              ${this.getT('langName')}
            </button>
            <button onclick="app.openAuthModal()" title="Profile" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
              ${this.getUserInitials()}
            </button>
          </div>
        `;
      }
      this.renderDashboard(viewport);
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
      return false;
    }
    if (expiry === 'lifetime') return true;

    try {
      const today = new Date(new Date().toISOString().split('T')[0]);
      const exp = new Date(expiry);
      if (exp >= today) {
        return true;
      }
      // Expired! Lock subscription until valid admin code is entered
      localStorage.setItem('amrit_subscription_expiry', 'expired');
      return false;
    } catch (e) {
      return false;
    }
  }

  getNextInvoiceNumber() {
    let count = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);
    localStorage.setItem('amrit_invoice_counter', String(count + 1));
    return String(count).padStart(4, '0');
  }

  copyCodeToClipboard(code) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        this.showToast(`📋 કોડ કોપી થયો: ${code}`, 'success');
      }).catch(() => {
        this.showToast(`📋 કોડ: ${code}`, 'info');
      });
    } else {
      this.showToast(`📋 કોડ: ${code}`, 'info');
    }
  }

  initMembersCache() {
    this.initUserScopedData();
  }

  initOrdersCache() {
    this.initUserScopedData();
  }

  async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    if (typeof elementId === 'number' || (typeof elementId === 'object' && elementId !== null)) {
      const memId = (typeof elementId === 'object') ? (elementId.id || 'Doc') : elementId;
      filename = `AmritMilk_Invoice_${memId}.pdf`;
      elementId = 'printable-invoice-content';
    }
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('પ્રિન્ટ/PDF કન્ટેન્ટ મળ્યું નથી', 'error');
      return;
    }
    this.showToast('📄 PDF તૈયાર થઈ રહ્યું છે...', 'info');

    try {
      if (window.html2pdf) {
        const opt = {
          margin: [4, 4, 4, 4],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            letterRendering: true,
            scrollY: 0
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        const pdfWorker = window.html2pdf().set(opt).from(element);
        const pdfDataUri = await pdfWorker.outputPdf('datauristring');
        const pdfBlob = await pdfWorker.outputPdf('blob');

        // Android APK Save PDF
        if (window.AndroidPrint && typeof window.AndroidPrint.savePdf === 'function') {
          window.AndroidPrint.savePdf(pdfDataUri, filename);
          this.showToast('✅ PDF ડાઉનલોડ્સમાં સેવ થયું!', 'success');
          return;
        }

        // Web download
        const link = document.createElement('a');
        link.href = URL.createObjectURL(pdfBlob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showToast('✅ PDF ડાઉનલોડ સફળ થયું!', 'success');
      } else {
        this.triggerPrintElement(elementId, filename);
      }
    } catch (err) {
      console.error('Download PDF error:', err);
      this.triggerPrintElement(elementId, filename);
    }
  }

  async downloadPassbookPdf(elementId = 'printable-passbook-content', filename = 'AmritMilk_Passbook.pdf') {
    if (typeof elementId === 'number' || (typeof elementId === 'object' && elementId !== null)) {
      const memId = (typeof elementId === 'object') ? (elementId.id || 'Doc') : elementId;
      filename = `AmritMilk_Passbook_${memId}.pdf`;
      elementId = 'printable-passbook-content';
    }
    await this.downloadInvoicePdf(elementId, filename);
  }

  openNewMemberModal() {
    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">👥</div>
            <div>
              <h3 class="font-black text-base sm:text-lg text-slate-800">નવો કસ્ટમર ઉમેરો</h3>
              <p class="text-xs text-slate-400 font-bold">ગ્રાહકની નવી નોંધણી (Add New Customer)</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="space-y-3.5">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">કસ્ટમર કોડ (Member Code)</label>
            <input type="text" id="new-member-code" value="SWAT-${String(this.membersCache.length + 1).padStart(4, '0')}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-[#0860BC] focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">પૂરું નામ (Full Name) *</label>
            <input type="text" id="new-member-name" placeholder="દા.ત. રમેશભાઈ પટેલ" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">મોબાઈલ નંબર (Mobile Number)</label>
            <input type="tel" id="new-member-mobile" placeholder="દા.ત. 9825101010" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ગામનું નામ (Village)</label>
            <input type="text" id="new-member-village" placeholder="દા.ત. નવાગામ" value="નવાગામ" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">દૂધનો પ્રકાર (Default Milk)</label>
            <select id="new-member-milk-type" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
              <option value="cow">ગાય (Cow)</option>
              <option value="buffalo">ભેંસ (Buffalo)</option>
            </select>
          </div>
        </div>

        <div class="pt-2 flex space-x-3">
          <button onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">
            રદ કરો
          </button>
          <button onclick="app.handleSaveNewMember()" class="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-sm shadow-md transition active:scale-95">
            ✓ સેવ કરો
          </button>
        </div>
      </div>
    `);
  }

  handleSaveNewMember() {
    const codeEl = document.getElementById('new-member-code');
    const nameEl = document.getElementById('new-member-name');
    const mobileEl = document.getElementById('new-member-mobile');
    const villageEl = document.getElementById('new-member-village');
    const typeEl = document.getElementById('new-member-milk-type');

    const name = nameEl ? nameEl.value.trim() : '';
    if (!name) {
      this.showToast('કૃપા કરીને કસ્ટમરનું નામ દાખલ કરો', 'error');
      return;
    }

    const newMember = {
      id: Date.now(),
      member_code: (codeEl ? codeEl.value.trim() : '') || `SWAT-${String(this.membersCache.length + 1).padStart(4, '0')}`,
      full_name: name,
      mobile: (mobileEl ? mobileEl.value.trim() : '') || '9825100000',
      village: (villageEl ? villageEl.value.trim() : '') || 'Navagam',
      bank_name: 'State Bank of India',
      bank_account_no: '38192019281',
      default_milk_type: typeEl ? typeEl.value : 'cow',
      balance: 0
    };

    this.membersCache.unshift(newMember);
    this.saveMembersToStorage();
    this.closeModal();
    this.showToast(`✅ નવો કસ્ટમર '${name}' ઉમેરાયો!`, 'success');
    this.render();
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
      this.openNewMemberModal();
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
      { id: 'reports', label: this.getT('reports') || 'રિપોર્ટ્સ', icon: '📊', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' },
      { id: 'products', label: this.getT('product') || 'પ્રોડક્ટ', icon: '🥛', activeColor: 'text-[#0860BC]', activeBg: 'bg-sky-50' }
    ];

    const current = (this.currentScreen === 'view-orders') ? 'order' : this.currentScreen;

    bottomNav.innerHTML = tabs.map(tab => {
      const isActive = (tab.id === current) || (tab.id === 'order' && this.currentScreen === 'view-orders');
      return `
        <button data-nav="${tab.id}" onclick="app.navigate('${tab.id}')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 ${isActive ? `${tab.activeBg} ${tab.activeColor} font-black scale-105 shadow-sm` : 'text-slate-400 hover:text-slate-600 font-bold'}">
          <span class="text-xl leading-none mb-0.5 pointer-events-none">${tab.icon}</span>
          <span class="text-[10px] tracking-tight pointer-events-none">${tab.label}</span>
          ${isActive ? `<span class="w-1.5 h-1.5 rounded-full bg-[#0860BC] mt-0.5 pointer-events-none"></span>` : ''}
        </button>
      `;
    }).join('');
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

    const rawExpiry = localStorage.getItem('amrit_subscription_expiry') || 'Not Subscribed';
    const subType = localStorage.getItem('amrit_subscription_type') || '';
    const activePlan = localStorage.getItem('amrit_subscription_plan') || (subType === '2_days_trial' ? '2 Days Free Trial' : '1 Month (Basic)');
    const isSuperAdmin = this.user && this.user.username === 'VeronicByAmrit';

    let displayExpiry = rawExpiry;
    let daysLeftText = '';
    if (isSuperAdmin) {
      displayExpiry = 'Lifetime';
      daysLeftText = 'આજીવન સક્રિય';
    } else {
      let expIso = rawExpiry;
      if (!expIso || expIso === 'lifetime' || !expIso.includes('-')) {
        const d = new Date();
        d.setDate(d.getDate() + 365);
        expIso = d.toISOString().split('T')[0];
        localStorage.setItem('amrit_subscription_expiry', expIso);
      }
      const parts = expIso.split('-');
      if (parts.length === 3) displayExpiry = `${parts[2]}/${parts[1]}/${parts[0]}`;
      try {
        const expDate = new Date(expIso);
        const todayDate = new Date(new Date().toISOString().split('T')[0]);
        const diffDays = Math.ceil((expDate - todayDate) / (1000 * 60 * 60 * 24));
        daysLeftText = diffDays > 0 ? `${diffDays} દિવસ બાકી` : 'સમાપ્ત';
      } catch (e) {}
    }

    container.innerHTML = `
      <div class="space-y-3.5 pb-16 pt-1 font-sans">

        <!-- Active Subscription Plan Status Banner -->
        <div class="bg-gradient-to-r from-blue-50 via-indigo-50 to-sky-50 border border-blue-200/80 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
          <div class="flex items-center space-x-2">
            <div class="w-7 h-7 rounded-xl bg-[#0860BC] text-white flex items-center justify-center text-xs font-black shadow-xs">👑</div>
            <div>
              <div class="text-[11px] font-black text-slate-800 flex items-center space-x-1.5">
                <span>${isSuperAdmin ? '🛡️ Lifetime Admin' : activePlan}</span>
                <span class="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[8.5px] font-black">● સક્રિય (Active)</span>
              </div>
              <div class="text-[9.5px] text-slate-500 font-bold">${displayExpiry ? `વેલિડિટી: ${displayExpiry} ${daysLeftText ? `(${daysLeftText})` : ''}` : 'પ્લાન સક્રિય છે'}</div>
            </div>
          </div>
          <button onclick="app.openPackagesModal()" class="px-2.5 py-1 bg-white hover:bg-slate-50 text-[#0860BC] border border-blue-200 rounded-xl text-[10px] font-black shadow-2xs active:scale-95 transition">
            પ્લાન્સ ➔
          </button>
        </div>

        <!-- 4 Grid Square Action Cards (Matches User Screenshot) -->
        <div class="grid grid-cols-2 gap-3.5 sm:gap-4">
          
          <!-- Card 1: ઓર્ડર્સ (Orders / View Orders) -->
          <div data-nav="view-orders" onclick="app.navigate('view-orders')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-orders-icon pointer-events-none">
              🛒
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              ${this.getT('orders') || 'ઓર્ડર્સ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">${activeOrders.length} Active Orders</span>
          </div>

          <!-- Card 2: કસ્ટમર (Customer) -->
          <div data-nav="customers" onclick="app.navigate('customers')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-customer-icon pointer-events-none">
              👥
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              ${this.getT('customer') || 'કસ્ટમર'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">${this.membersCache.length} Registered</span>
          </div>

          <!-- Card 3: પ્રોડક્ટ (Product) -->
          <div data-nav="products" onclick="app.navigate('products')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-product-icon pointer-events-none">
              🥛
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              ${this.getT('product') || 'પ્રોડક્ટ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">${this.products.length} Items & Slabs</span>
          </div>

          <!-- Card 4: રિપોર્ટ્સ (Reports) -->
          <div data-nav="reports" onclick="app.navigate('reports')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-reports-icon pointer-events-none">
              📊
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              ${this.getT('reports') || 'રિપોર્ટ્સ'}
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">PDF & WhatsApp</span>
          </div>

        </div>

        <!-- Quick Summary Bar -->
        <div class="bg-[#EFF0F0] rounded-2xl p-3.5 border border-[#C6D6E4] flex items-center justify-around text-center shadow-sm">
          <div>
            <div class="text-[10px] font-bold text-[#AEB4B3] uppercase">Shift</div>
            <div class="text-xs font-black text-[#0860BC]">${this.getT('morning') || 'સવાર'} / ${this.getT('evening') || 'સાંજ'}</div>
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

        <!-- Tempo Delivery Sheet Card (Image 2) -->
        <div onclick="app.openTempoDeliveryModal()" class="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-3xl p-4 shadow-lg cursor-pointer flex items-center justify-between active:scale-[0.98] transition group">
          <div class="flex items-center space-x-3.5">
            <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl group-hover:scale-110 transition shadow-inner">
              🚚
            </div>
            <div>
              <div class="text-[10px] font-black text-amber-100 uppercase tracking-wider">કેરેટ વિતરણ / વાહન લોડિંગ (Tempo Sheet)</div>
              <h3 class="text-base font-black text-white leading-tight">🚚 ટેમ્પો ડિલિવરી શીટ (Crates)</h3>
              <div class="text-[10.5px] text-amber-100/90 font-bold mt-0.5">બધા કસ્ટમર વાઇઝ પ્રોડક્ટ પાઉચ અને કેરેટ (No Price)</div>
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
                  ${activeOrders.length} લાઈવ
                </span>
              </div>
              <div class="mt-2.5">
                <h3 class="font-black text-xs text-[#0860BC] truncate">${this.getT('activeOrders') || 'ચાલુ ઓર્ડર્સ'}</h3>
                <div class="text-base sm:text-lg font-black text-slate-800 mt-1">₹${activeAmt.toFixed(0)}</div>
                <div class="text-[10px] text-slate-500 font-semibold mt-0.5">${activeQty.toFixed(1)} L • ${activeOrders.length} ઓર્ડર</div>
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
                  ${completedOrders.length} પૂર્ણ
                </span>
              </div>
              <div class="mt-2.5">
                <h3 class="font-black text-xs text-emerald-700 truncate">${this.getT('orderHistory') || 'ઓર્ડર હિસ્ટ્રી'}</h3>
                <div class="text-base sm:text-lg font-black text-slate-800 mt-1">₹${completedAmt.toFixed(0)}</div>
                <div class="text-[10px] text-slate-500 font-semibold mt-0.5">${completedQty.toFixed(1)} L • ${completedOrders.length} ઓર્ડર</div>
              </div>
            </div>
            
            <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold text-emerald-700">
              <span>ઇતિહાસ જુઓ</span>
              <span>→</span>
            </div>
          </div>

        </div>

        <!-- 2 Big Action Buttons below the 2 cards -->
        <div class="grid grid-cols-2 gap-3 pt-0.5">
          <button onclick="app.downloadAllOrdersPDF()" class="py-3 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <span>📄</span>
            <span>${this.getT('downloadOrdersPdf') || 'બધા ઓર્ડર્સ PDF ડાઉનલોડ'}</span>
          </button>
          <button onclick="app.shareAllOrdersWhatsApp()" class="py-3 px-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain inline-block" />
            <span>WhatsApp શેર</span>
          </button>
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
            <p class="text-[9.5px] text-sky-100 font-bold">બધા ગ્રાહકોના ઓર્ડર રેકોર્ડ</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.downloadAllOrdersPDF()" title="Download PDF" class="px-2.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/50 text-white text-xs font-bold flex items-center space-x-1 shadow">
            <span>📄 PDF</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2 py-1 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    const allOrders = this.ordersCache || [];
    const activeTab = this.ordersFilter.tab || 'active';
    const searchQuery = (this.ordersFilter.search || '').toLowerCase().trim();
    const sessionFilter = this.ordersFilter.session || 'all';

    const activeList = allOrders.filter(o => o.status !== 'completed');
    const historyList = allOrders.filter(o => o.status === 'completed');
    const sourceList = activeTab === 'active' ? activeList : historyList;

    const filtered = sourceList.filter(ord => {
      if (sessionFilter !== 'all' && ord.session !== sessionFilter) return false;
      if (searchQuery) {
        const nameMatch = (ord.member_name || '').toLowerCase().includes(searchQuery);
        const codeMatch = (ord.member_code || '').toLowerCase().includes(searchQuery);
        if (!nameMatch && !codeMatch) return false;
      }
      return true;
    });

    let totalQty = 0, totalAmt = 0;
    filtered.forEach(o => { totalQty += (parseFloat(o.quantity) || 0); totalAmt += (parseFloat(o.amount) || 0); });

    container.innerHTML = `
      <div class="space-y-4 pb-12">
        <!-- Switcher -->
        <div class="grid grid-cols-2 gap-2 p-1 bg-[#EFF0F0] rounded-2xl border border-[#C6D6E4]">
          <button onclick="app.ordersFilter.tab = 'active'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition ${activeTab === 'active' ? 'bg-[#0860BC] text-white shadow-md' : 'text-slate-600'}">
            ⚡ ${this.getT('activeOrders')} (${activeList.length})
          </button>
          <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition ${activeTab === 'history' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600'}">
            📜 ${this.getT('orderHistory')} (${historyList.length})
          </button>
        </div>

        <!-- Top Action Bar -->
        <div class="grid grid-cols-3 gap-2">
          <button onclick="app.downloadAllOrdersPDF()" class="py-3 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>📄</span>
            <span class="truncate">ઓર્ડર્સ PDF</span>
          </button>
          <button onclick="app.openTempoDeliveryModal()" class="py-3 px-2 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>🚚</span>
            <span class="truncate">ટેમ્પો કેરેટ</span>
          </button>
          <button onclick="app.navigate('order')" class="py-3 px-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>+</span>
            <span class="truncate">${this.getT('addNewOrder')}</span>
          </button>
        </div>

        <!-- Search input -->
        <div class="relative">
          <input type="text" placeholder="કસ્ટમર નામ અથવા કોડ શોધો..." value="${this.ordersFilter.search || ''}" oninput="app.ordersFilter.search = this.value; app.render();" class="w-full bg-[#EFF0F0] py-2.5 pl-9 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-semibold text-slate-800">
          <span class="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
        </div>

        <!-- Orders List -->
        <div class="space-y-2.5">
          ${filtered.map(ord => `
            <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between">
              <div>
                <div class="font-black text-sm text-[#0860BC]">${ord.member_code} - ${ord.member_name}</div>
                <div class="text-xs text-slate-600 font-bold mt-0.5">${ord.product_name} • ${ord.quantity} L • ₹${ord.amount.toFixed(2)}</div>
                <span class="text-[10px] text-slate-400 font-semibold">${ord.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'} • ${ord.date || 'Today'}</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <button onclick="app.openThermalReceiptModal(${ord.id})" class="p-2 bg-sky-50 text-[#0860BC] rounded-xl text-xs font-bold" title="View Slip">🧾</button>
                <button onclick="app.shareOrderWhatsApp(${ord.id})" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold flex items-center justify-center" title="WhatsApp Share"><img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" /></button>
                <button onclick="app.renderViewInvoiceModal(${ord.member_id})" class="px-2.5 py-1.5 bg-[#0860BC] text-white rounded-xl text-xs font-black" title="Tax Invoice">બિલ</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderOrder(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('addNewOrder') || 'નવો દૂધ ઓર્ડર'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">દૂધ વિતરણ એન્ટ્રી</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openNewMemberModal()" title="Add Customer" class="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
            <span>+ ${this.getT('customer')}</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2 py-1 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    const selectedMember = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId)) || this.membersCache[0];
    let grandTotalAmt = 0, grandTotalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      grandTotalQty += q;
      grandTotalAmt += (q * p.rate);
    });

    container.innerHTML = `
      <div class="space-y-4 pb-16">
        <!-- Customer Selector -->
        <div class="bg-white p-4 rounded-3xl border border-[#C6D6E4] shadow-sm space-y-2">
          <label class="block font-bold text-xs text-slate-700">કસ્ટમર / ગ્રાહક પસંદ કરો:</label>
          <select onchange="app.orderState.selectedMemberId = this.value; app.render();" class="w-full bg-[#EFF0F0] p-3 rounded-2xl border border-[#C6D6E4] font-black text-sm text-[#0860BC]">
            ${this.membersCache.map(m => `
              <option value="${m.id}" ${String(m.id) === String(selectedMember.id) ? 'selected' : ''}>${m.member_code} - ${m.full_name} (${m.village || 'Navagam'})</option>
            `).join('')}
          </select>
        </div>

        <!-- Products Matrix Input List -->
        <div class="space-y-2.5">
          ${this.products.map(p => {
            const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
            const mQty = itm.morning || 0;
            const eQty = itm.evening || 0;
            const lineTotal = (mQty + eQty) * p.rate;
            return `
              <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between gap-2">
                <div class="flex-1 flex items-center space-x-2.5">
                  <div class="w-10 h-10 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden">
                    <img src="${p.image}" alt="${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                  </div>
                  <div>
                    <div class="font-black text-sm text-slate-900">${p.nameGu} (${p.packType})</div>
                    <div class="text-xs text-emerald-700 font-bold">₹${p.rate.toFixed(2)} / Ltr</div>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <div>
                    <label class="text-[9px] font-bold text-slate-500 block text-center">☀️ સવાર</label>
                    <input type="number" min="0" step="0.5" value="${mQty}" onchange="app.orderState.items[${p.id}].morning = parseFloat(this.value) || 0; app.render();" class="w-14 p-2 bg-[#EFF0F0] rounded-xl text-center font-bold text-xs border border-slate-300">
                  </div>
                  <div>
                    <label class="text-[9px] font-bold text-slate-500 block text-center">🌙 સાંજ</label>
                    <input type="number" min="0" step="0.5" value="${eQty}" onchange="app.orderState.items[${p.id}].evening = parseFloat(this.value) || 0; app.render();" class="w-14 p-2 bg-[#EFF0F0] rounded-xl text-center font-bold text-xs border border-slate-300">
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Total Calculation & Save Order Bar -->
        <div class="p-4 bg-gradient-to-r from-[#0860BC] to-[#5D9FE3] text-white rounded-3xl shadow-lg flex items-center justify-between">
          <div>
            <div class="text-[10px] font-bold text-sky-100 uppercase">કુલ ઓર્ડર રકમ (Grand Total)</div>
            <div class="text-xl font-black">₹${grandTotalAmt.toFixed(2)}</div>
            <div class="text-[10px] text-sky-100">${grandTotalQty.toFixed(1)} Litres Total</div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice(${selectedMember.id})" class="px-5 py-3 bg-white text-[#0860BC] font-black rounded-2xl text-xs shadow-md active:scale-95 transition">
            🧾 સેવ & બિલ બનાવો
          </button>
        </div>
      </div>
    `;
  }

  handleSaveOrderAndGenerateInvoice(memberId) {
    const member = this.membersCache.find(m => String(m.id) === String(memberId)) || this.membersCache[0];
    const today = new Date().toISOString().split('T')[0];
    let createdCount = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      if (mQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        createdCount++;
      }
      if (eQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        createdCount++;
      }
    });

    this.saveOrdersToStorage();
    this.showToast('ઓર્ડર સફળતાપૂર્વક બુક થયો!', 'success');
    this.renderViewInvoiceModal(member.id);
  }

  renderCustomers(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('customer') || 'કસ્ટમર લિસ્ટ'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">ગ્રાહક ખાતાવહી અને વિગત</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openNewMemberModal()" title="Add Customer" class="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
            <span>+ ${this.getT('customer')}</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2 py-1 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    container.innerHTML = `
      <div class="space-y-3 pb-6">
        <div class="relative">
          <input type="text" id="cust-search-input" value="${this.customerSearchQuery || ''}" oninput="app.customerSearchQuery = this.value; app.filterCustomers();" placeholder="🔍 ${this.lang === 'gu' ? 'કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...' : 'Search customer...'}" class="w-full bg-[#FEFEFE] text-[#030404] placeholder-[#AEB4B3] px-4 py-3 pl-10 rounded-2xl border border-[#C6D6E4] shadow-sm font-semibold text-xs focus:outline-none focus:border-[#0860BC]">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">🔍</div>
        </div>
        <div id="customers-list-wrapper" class="space-y-3"></div>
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

    const whatsappSvg = `<img src="images/whatsapp.svg" alt="WhatsApp" class="w-5 h-5 object-contain" />`;

    wrapper.innerHTML = filtered.map(m => {
      const balance = parseFloat(m.balance || 0);
      return `
        <div class="bg-white p-4 rounded-3xl border border-[#C6D6E4] shadow-sm flex flex-col gap-2.5 transition hover:border-[#5D9FE3] hover:shadow-md">
          <div class="flex items-center justify-between cursor-pointer" onclick="app.showCustomerContactModal(${m.id})">
            <div class="font-black text-[#0860BC] text-sm sm:text-base">${m.member_code} - ${m.full_name}</div>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${balance > 0 ? "bg-[#fef3c7] text-[#b45309]" : "bg-[#dcfce7] text-[#15803d]"}">
              ${balance > 0 ? "બાકી: ₹" + balance.toFixed(0) : "જમા: Clear"}
            </span>
          </div>

          <div class="flex items-center space-x-2 text-xs text-slate-500 cursor-pointer" onclick="app.showCustomerContactModal(${m.id})">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#f1f5f9] text-[#475569] font-bold text-[10.5px]">📍 ${m.village || "Navagam"}</span>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#e0f2fe] text-[#0369a1] font-bold text-[10.5px]">🏛️ ${m.bank_name || "State Bank of India"}</span>
          </div>
          
          <div class="flex items-center justify-center space-x-2 pt-2 border-t border-slate-100">
            <button onclick="app.openCustomerWhatsApp('${m.mobile}', '${m.full_name}')" class="w-9 h-9 rounded-full bg-[#dcfce7]/80 hover:bg-[#bbf7d0] text-[#16a34a] border border-[#86efac] flex items-center justify-center transition active:scale-95 shadow-sm" title="WhatsApp Chat">
              ${whatsappSvg}
            </button>
            <a href="tel:${m.mobile}" class="w-9 h-9 rounded-full bg-[#e0f2fe]/80 hover:bg-[#bae6fd] text-[#0284c7] border border-[#7dd3fc] flex items-center justify-center transition active:scale-95 shadow-sm text-sm" title="Direct Phone Call">
              📞
            </a>
            <button onclick="app.openEditMemberModal(${m.id})" class="w-9 h-9 rounded-full bg-[#fef3c7]/80 hover:bg-[#fde68a] text-[#d97706] border border-[#fcd34d] flex items-center justify-center transition active:scale-95 shadow-sm text-sm" title="Edit Customer">
              ✏️
            </button>
            <button onclick="app.deleteMember(${m.id})" class="w-9 h-9 rounded-full bg-[#fee2e2]/80 hover:bg-[#fecaca] text-[#dc2626] border border-[#fca5a5] flex items-center justify-center transition active:scale-95 shadow-sm text-sm" title="Delete Customer">
              🗑️
            </button>
            <button onclick="app.orderState.selectedMemberId = ${m.id}; app.navigate('order');" class="px-5 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-2xl text-xs font-black transition active:scale-95 shadow-sm">
              ${this.getT("orders")}
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  openCustomerWhatsApp(mobile, name = "Customer") {
    const cleanMobile = String(mobile || "").replace(/[^0-9]/g, "");
    const formattedPhone = cleanMobile.length === 10 ? "91" + cleanMobile : cleanMobile;
    const greeting = `નમસ્તે ${name} જી, અમૃત મિલ્ક (Amrit Milk) ડેરી તરફથી આપનું સ્વાગત છે.`;
    if (window.AndroidPrint && typeof window.AndroidPrint.openWhatsApp === "function") {
      window.AndroidPrint.openWhatsApp(greeting, formattedPhone);
      return;
    }
    window.open(`https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(greeting)}`, "_blank");
  }

  showCustomerContactModal(memberId) {
    const member = this.membersCache.find(m => String(m.id) === String(memberId));
    if (!member) return;

    const balance = parseFloat(member.balance || 0);
    const initial = (member.full_name || "C").charAt(0).toUpperCase();

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl space-y-4 font-sans">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-12 h-12 rounded-2xl bg-[#0860BC] text-white font-black text-xl flex items-center justify-center shadow-md">
              ${initial}
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg leading-tight">${member.full_name}</h3>
              <p class="text-xs text-[#0860BC] font-bold mt-0.5">${member.member_code}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <a href="tel:${member.mobile}" class="py-3.5 px-4 bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 text-[#0860BC] font-black rounded-2xl text-center flex items-center justify-center space-x-2 active:scale-95 transition shadow-sm text-sm">
              <span class="text-lg">📞</span>
              <span>${this.lang === "gu" ? "કૉલ કરો" : "Call Now"}</span>
            </a>
            <button onclick="app.openCustomerWhatsApp('${member.mobile}', '${member.full_name}')" class="py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-2xl text-center flex items-center justify-center space-x-2 active:scale-95 transition shadow-sm text-sm">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-5 h-5 object-contain inline-block" />
              <span>WhatsApp</span>
            </button>
          </div>

          <div class="bg-[#f8fafc] p-4 rounded-2xl border-2 border-[#C6D6E4] space-y-2.5 text-xs sm:text-sm">
            <div class="flex justify-between items-center"><span class="text-slate-600 font-bold">📱 મોબાઈલ નંબર:</span><span class="font-black text-slate-900 font-mono">${member.mobile || "N/A"}</span></div>
            <div class="flex justify-between items-center"><span class="text-slate-600 font-bold">📍 ગામ / સરનામું:</span><span class="font-black text-slate-900">${member.village || "Navagam"}</span></div>
            <div class="flex justify-between items-center"><span class="text-slate-600 font-bold">🏛️ બેંકનું નામ:</span><span class="font-black text-slate-900">${member.bank_name || "State Bank of India"}</span></div>
            <div class="flex justify-between items-center"><span class="text-slate-600 font-bold">🔢 ખાતા નંબર:</span><span class="font-black text-slate-900 font-mono">${member.bank_account_no || "38192019281"}</span></div>
          </div>

          <div class="bg-gradient-to-r from-[#0860BC] to-[#5D9FE3] p-4 sm:p-5 rounded-2xl text-white shadow-md flex justify-between items-center">
            <div>
              <div class="text-xs font-bold text-sky-100 uppercase tracking-wider">જમા / બાકી લેજર બેલેન્સ</div>
              <div class="text-lg sm:text-xl font-black ${balance > 0 ? "text-amber-200" : "text-emerald-200"} mt-0.5">${balance > 0 ? "બાકી: ₹" + balance.toFixed(0) : "ચોખ્ખું / જમા (Clear)"}</div>
            </div>
            <button onclick="app.promptAddJamaPayment(${member.id})" class="px-4 py-2.5 bg-white/20 hover:bg-white/30 text-white font-black rounded-xl text-xs sm:text-sm active:scale-95 transition shadow border border-white/40">+ જમા રકમ</button>
          </div>

          <div class="grid grid-cols-3 gap-2 pt-1">
            <button onclick="app.closeModal(); app.orderState.selectedMemberId = ${member.id}; app.navigate('order');" class="py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl text-center active:scale-95 transition shadow-md text-xs">📝 ઓર્ડર</button>
            <button onclick="app.closeModal(); app.openPassbookPeriodModal(${member.id});" class="py-3.5 bg-sky-100 hover:bg-sky-200 text-[#0860BC] font-black rounded-2xl text-center active:scale-95 transition shadow-sm text-xs">📄 ખાતાવહી</button>
            <button onclick="app.closeModal(); app.openEditMemberModal(${member.id});" class="py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black rounded-2xl text-center active:scale-95 transition text-xs">✏️ એડિટ</button>
          </div>
        </div>
      </div>
    `);
  }

  promptAddJamaPayment(memberId) {
    const member = this.membersCache.find(m => String(m.id) === String(memberId));
    if (!member) return;
    const amountStr = prompt(`${member.full_name} માટે જમા રકમ દાખલ કરો:\n(હાલની બાકી: ₹${member.balance || 0})`);
    if (amountStr && !isNaN(parseFloat(amountStr)) && parseFloat(amountStr) > 0) {
      const amt = parseFloat(amountStr);
      member.balance = Math.max(0, (member.balance || 0) - amt);
      this.showToast(`₹${amt.toFixed(2)} જમા સફળ! નવી બાકી: ₹${member.balance.toFixed(2)}`, "success");
      this.filterCustomers();
      this.showCustomerContactModal(memberId);
    }
  }

  deleteMember(id) {
    if (confirm('શું તમે ખરેખર આ કસ્ટમરને ડિલીટ કરવા માંગો છો?')) {
      this.membersCache = this.membersCache.filter(x => x.id !== id);
      this.showToast('કસ્ટમર ડિલીટ થઈ ગયો', 'info');
      this.filterCustomers();
    }
  }

  openAddMemberModal() {
    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">👤</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">નવો કસ્ટમર ઉમેરો</h3>
              <p class="text-xs text-slate-400 font-bold">ગ્રાહક વિગત દાખલ કરો</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>
        <form onsubmit="event.preventDefault(); app.handleAddMemberSubmit();" class="space-y-3.5">
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">સંપૂર્ણ નામ (Full Name) *</label>
            <input type="text" id="new-mem-name" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">મોબાઈલ નંબર *</label>
            <input type="tel" id="new-mem-mobile" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ગામનું નામ (Village)</label>
            <input type="text" id="new-mem-village" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">બેંકનું નામ (Bank Name)</label>
            <input type="text" id="new-mem-bank" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ખાતા નંબર (Account Number)</label>
            <input type="text" id="new-mem-ac" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ કસ્ટમર સેવ કરો</button>
          </div>
        </form>
      </div>
    `);
  }

  handleAddMemberSubmit() {
    const full_name = document.getElementById('new-mem-name')?.value;
    const mobile = document.getElementById('new-mem-mobile')?.value;
    const village = document.getElementById('new-mem-village')?.value;
    const bank_name = document.getElementById('new-mem-bank')?.value;
    const bank_account_no = document.getElementById('new-mem-ac')?.value;
    if (!full_name || !mobile) return;
    const newId = Date.now();
    const code = `SWAT-${String(this.membersCache.length + 1).padStart(4, '0')}`;
    this.membersCache.push({ id: newId, member_code: code, full_name, mobile, village, bank_name, bank_account_no, balance: 0 });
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
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">નામ (Full Name) *</label>
            <input type="text" id="edit-mem-name" value="${m.full_name}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">મોબાઈલ નંબર *</label>
            <input type="tel" id="edit-mem-mobile" value="${m.mobile}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ગામનું નામ (Village)</label>
            <input type="text" id="edit-mem-village" value="${m.village || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">બેંકનું નામ (Bank Name)</label>
            <input type="text" id="edit-mem-bank" value="${m.bank_name || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ખાતા નંબર (Account Number)</label>
            <input type="text" id="edit-mem-ac" value="${m.bank_account_no || ''}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ અપડેટ કરો</button>
          </div>
        </form>
      </div>
    `);
  }

  handleEditMemberSubmit(id) {
    const m = this.membersCache.find(x => x.id === id);
    if (!m) return;
    m.full_name = document.getElementById('edit-mem-name')?.value || m.full_name;
    m.mobile = document.getElementById('edit-mem-mobile')?.value || m.mobile;
    m.village = document.getElementById('edit-mem-village')?.value || m.village;
    m.bank_name = document.getElementById('edit-mem-bank')?.value || m.bank_name;
    m.bank_account_no = document.getElementById('edit-mem-ac')?.value || m.bank_account_no;
    this.showToast('કસ્ટમર વિગત અપડેટ થઈ ગઈ!', 'success');
    this.closeModal();
    this.render();
  }

  renderProducts(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('product') || 'પ્રોડક્ટ રેટ લિસ્ટ'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">દૂધ પ્રોડક્ટ અને ભાવ વિગત</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="app.openLanguageModal()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    const isClassic = this.productViewMode === 'classic' || !this.productViewMode;
    container.innerHTML = `
      <div class="space-y-3 pt-1 pb-16">
        <div class="flex items-center justify-between px-1 mb-1">
          <span class="text-xs font-bold text-slate-500">${this.products.length} Products</span>
          <button onclick="app.openAddProductModal()" class="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">+ Add New</button>
        </div>
        <div class="space-y-3">
          ${this.products.map(p => `
            <div class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center space-x-3.5">
              <div class="w-14 h-14 rounded-2xl bg-sky-50 border border-[#C6D6E4] flex items-center justify-center p-1 flex-shrink-0 overflow-hidden">
                <img src="${p.image}" alt="${p.nameGu}" class="w-full h-full object-contain pointer-events-none" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="font-extrabold text-base text-slate-900 truncate">${p.nameGu} (${p.nameEn})</div>
                <div class="text-[11px] text-slate-500 font-medium">Fat: ${p.defaultFat}% • SNF: ${p.defaultSnf}%</div>
                <div class="text-sm font-black text-[#059669]">₹${p.rate.toFixed(2)} / Ltr</div>
              </div>
              <div class="flex items-center space-x-1.5 flex-shrink-0">
                <button onclick="app.openEditProductModal(${p.id})" class="p-2 rounded-xl bg-sky-50 text-[#0860BC] border border-sky-200">✏️</button>
                <button onclick="app.confirmDeleteProduct(${p.id})" class="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">🗑️</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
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
            <input type="text" id="new-prod-name-gu" placeholder="દા.ત. ગોલ્ડ 1 લિ" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div>
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">Product Name (English) *</label>
            <input type="text" id="new-prod-name-en" placeholder="Gold 1 Ltr" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>
          <div class="grid grid-cols-3 gap-2.5">
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5">ભાવ (Rate ₹) *</label>
              <input type="number" id="new-prod-rate" step="0.5" value="35.00" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-emerald-700 focus:bg-white focus:border-[#0860BC] transition text-center">
            </div>
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5">ફેટ (Fat %)</label>
              <input type="number" id="new-prod-fat" step="0.1" value="6.0" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition text-center">
            </div>
            <div>
              <label class="block font-black text-xs text-slate-700 mb-1.5">SNF (%)</label>
              <input type="number" id="new-prod-snf" step="0.1" value="9.0" required class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition text-center">
            </div>
          </div>
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ પ્રોડક્ટ સેવ કરો</button>
          </div>
        </form>
      </div>
    `);
  }

  handleAddProductSubmit() {
    const nameGu = document.getElementById('new-prod-name-gu')?.value;
    const nameEn = document.getElementById('new-prod-name-en')?.value;
    const rate = parseFloat(document.getElementById('new-prod-rate')?.value) || 30;
    const defaultFat = parseFloat(document.getElementById('new-prod-fat')?.value) || 4.5;
    const defaultSnf = parseFloat(document.getElementById('new-prod-snf')?.value) || 8.5;
    const newId = this.products.length + 1;
    this.products.push({ id: newId, nameGu, nameEn, rate, defaultFat, defaultSnf, icon: '🥛', image: '', packType: '500 ml' });
    this.orderState.items[newId] = { morning: 0, evening: 0 };
    this.showToast('Product added to catalog!', 'success');
    this.closeModal();
    this.render();
  }

  openEditProductModal(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    const availableImages = [
      { path: 'images/pro1.jpeg', label: 'તાજા 500 (pro1)' },
      { path: 'images/pro2.png', label: 'તાજા 1L (pro2)' },
      { path: 'images/pro3.jpg', label: 'શક્તિ 500 (pro3)' },
      { path: 'images/pro4.jpeg', label: 'SNF 500 (pro4)' },
      { path: 'images/pro5.jpeg', label: 'ગોલ્ડ 500 (pro5)' },
      { path: 'images/pro6.jpeg', label: 'ગોલ્ડ 6L (pro6)' },
      { path: 'images/pro7.jpg', label: 'T-Special (pro7)' },
      { path: 'images/pro7.webp', label: 'Buffalo (pro7)' },
      { path: 'images/logo.png', label: 'Amrit Logo' }
    ];

    let imgOptionsHtml = availableImages.map(img => `
      <div onclick="document.getElementById('edit-prod-img').value = '${img.path}'; document.getElementById('selected-prod-preview').src = '${img.path}'; document.querySelectorAll('.img-opt-card').forEach(c => c.classList.remove('ring-2', 'ring-[#0860BC]', 'border-[#0860BC]')); this.classList.add('ring-2', 'ring-[#0860BC]', 'border-[#0860BC]');" class="img-opt-card cursor-pointer bg-slate-50 border ${p.image === img.path ? 'ring-2 ring-[#0860BC] border-[#0860BC]' : 'border-slate-200'} rounded-xl p-1.5 flex flex-col items-center justify-center hover:bg-sky-50 transition">
        <div class="w-10 h-10 rounded-lg overflow-hidden bg-white p-0.5 border border-slate-100 flex items-center justify-center">
          <img src="${img.path}" alt="${img.label}" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'" />
        </div>
        <span class="text-[9px] font-bold text-slate-700 mt-1 truncate max-w-full text-center">${img.label.split(' ')[0]}</span>
      </div>
    `).join('');

    this.openModal(`
      <div class="p-5 sm:p-6 w-full max-w-lg mx-auto max-h-[92vh] overflow-y-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-11 h-11 rounded-2xl bg-sky-100 text-[#0860BC] flex items-center justify-center font-bold text-lg shadow-sm">✏️</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">પ્રોડક્ટ અપડેટ / Edit Product</h3>
              <p class="text-xs text-slate-500 font-bold">${p.nameGu} (${p.nameEn})</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <form onsubmit="event.preventDefault(); app.handleEditProductSubmit(${p.id});" class="space-y-3.5">
          
          <!-- Product Names -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ગુજરાતી નામ (Name Gu) *</label>
              <input type="text" id="edit-prod-name-gu" value="${p.nameGu || ''}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">English Name *</label>
              <input type="text" id="edit-prod-name-en" value="${p.nameEn || ''}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
          </div>

          <!-- Pack Type & Price -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">પેકિંગ સાઈઝ (Pack Type)</label>
              <input type="text" id="edit-prod-pack" value="${p.packType || '500 ml'}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition" placeholder="500 ml / 1 Ltr">
            </div>
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ભાવ / લિટર (Rate ₹) *</label>
              <input type="number" id="edit-prod-rate" step="0.5" value="${parseFloat(p.rate || 30).toFixed(2)}" required class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-sm sm:text-base text-emerald-700 focus:bg-white focus:border-[#0860BC] transition">
            </div>
          </div>

          <!-- Fat & SNF -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ડિફોલ્ટ ફેટ (Fat %)</label>
              <input type="number" id="edit-prod-fat" step="0.1" value="${p.defaultFat || 4.5}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
            <div>
              <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5">ડિફોલ્ટ SNF (SNF %)</label>
              <input type="number" id="edit-prod-snf" step="0.1" value="${p.defaultSnf || 8.5}" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-sm sm:text-base text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
          </div>

          <!-- Product Image Selector -->
          <div class="pt-1">
            <label class="block font-black text-xs sm:text-sm text-slate-700 mb-1.5 flex items-center justify-between">
              <span>પ્રોડક્ટ ફોટો પસંદ કરો (Select Image):</span>
              <span class="text-[10px] text-slate-400 font-normal">Click image below</span>
            </label>
            
            <div class="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-2">
              ${imgOptionsHtml}
            </div>

            <div class="flex items-center space-x-2">
              <div class="w-12 h-12 rounded-2xl bg-white border border-slate-300 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-sm">
                <img id="selected-prod-preview" src="${p.image || 'images/logo.png'}" alt="Preview" class="w-full h-full object-contain" onerror="this.src='images/logo.png'" />
              </div>
              <input type="text" id="edit-prod-img" value="${p.image || 'images/pro1.jpeg'}" oninput="document.getElementById('selected-prod-preview').src = this.value" class="flex-1 bg-[#EFF0F0] py-3 px-3.5 rounded-2xl border-2 border-[#C6D6E4] text-xs font-mono text-slate-700" placeholder="images/pro1.jpeg">
            </div>
          </div>

          <button type="submit" class="w-full py-4 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-sm sm:text-base rounded-2xl shadow-md mt-3 active:scale-98 transition flex items-center justify-center space-x-2">
            <span>💾</span>
            <span>અપડેટ સાચવો (Save Changes)</span>
          </button>
        </form>
      </div>
    `);
  }

  handleEditProductSubmit(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    p.nameGu = document.getElementById('edit-prod-name-gu')?.value || p.nameGu;
    p.nameEn = document.getElementById('edit-prod-name-en')?.value || p.nameEn;
    p.packType = document.getElementById('edit-prod-pack')?.value || p.packType;
    p.rate = parseFloat(document.getElementById('edit-prod-rate')?.value) || p.rate;
    p.defaultFat = parseFloat(document.getElementById('edit-prod-fat')?.value) || p.defaultFat;
    p.defaultSnf = parseFloat(document.getElementById('edit-prod-snf')?.value) || p.defaultSnf;
    p.image = document.getElementById('edit-prod-img')?.value || p.image;

    localStorage.setItem('amrit_products_cache', JSON.stringify(this.products));
    this.showToast(`✅ '${p.nameGu}' સફળતાપૂર્વક અપડેટ થઈ ગયું!`, 'success');
    this.closeModal();
    this.render();
  }

  confirmDeleteProduct(id) {
    if (confirm('Remove product from catalog?')) {
      this.products = this.products.filter(x => x.id !== id);
      delete this.orderState.items[id];
      this.showToast('Product removed', 'info');
      this.render();
    }
  }

  renderReports(container, header) {
    if (header) {
      header.innerHTML = `
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">${this.getT('reports') || 'રિપોર્ટ્સ & હિસાબ'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">PDF ડાઉનલોડ & WhatsApp શેર</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.downloadAllOrdersPDF()" title="Download PDF" class="px-2.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/50 text-white text-xs font-bold flex items-center space-x-1 shadow">
            <span>📄 PDF</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2 py-1 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            ${this.getUserInitials()}
          </button>
        </div>
      `;
    }
    container.innerHTML = `
      <div class="space-y-4 pb-12">
        <div class="bg-white p-4 rounded-3xl border border-[#C6D6E4] shadow-sm space-y-3">
          <h3 class="font-black text-sm text-[#0860BC]">📊 રિપોર્ટ્સ અને ખાતાવહી (Reports & Statements)</h3>
          
          <div class="grid grid-cols-1 gap-2.5">
            <button onclick="app.openTempoDeliveryModal()" class="p-3.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-2xl flex items-center justify-between text-left transition">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🚚</span>
                <div>
                  <div class="font-black text-sm text-amber-900">ટેમ્પો ડિલિવરી શીટ (Tempo Crate Sheet)</div>
                  <div class="text-[11px] text-amber-700">બધા કસ્ટમર વાઇઝ પાઉચ અને કેરેટ (No Price)</div>
                </div>
              </div>
              <span class="text-xs font-bold text-amber-800">ખોલો →</span>
            </button>

            <button onclick="app.openPassbookPeriodModal()" class="p-3.5 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-2xl flex items-center justify-between text-left transition">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">📄</span>
                <div>
                  <div class="font-black text-sm text-[#0860BC]">ખાતાવહી સ્ટેટમેન્ટ (Farmer Passbook)</div>
                  <div class="text-[11px] text-slate-600">ગ્રાહક અને સમયગાળો (Time Period) મુજબ સ્ટેટમેન્ટ</div>
                </div>
              </div>
              <span class="text-xs font-bold text-[#0860BC]">ખોલો →</span>
            </button>

            <button onclick="app.renderViewInvoiceModal(1)" class="p-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center justify-between text-left transition">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🧾</span>
                <div>
                  <div class="font-black text-sm text-emerald-900">ટેક્સ ઇન્વોઇસ (Tax Invoice - Image 5)</div>
                  <div class="text-[11px] text-emerald-700">જમા / બાકી સાથે ઓફિશિયલ ટેક્સ બિલ</div>
                </div>
              </div>
              <span class="text-xs font-bold text-emerald-800">ખોલો →</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* -------------------------------------------------------------
     A4 TAX INVOICE GENERATOR & MODAL (MATCHING IMAGE 5 EXACTLY)
  ------------------------------------------------------------- */
  generateA4InvoiceHtml(member, activeItems, grandTotalAmt, grandTotalQty, invoiceNo, invoiceDate, prevBalance = null, jamaAmount = null) {
    const invNum = invoiceNo || this.getNextInvoiceNumber();
    const invDate = invoiceDate || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    
    const d = new Date();
    d.setDate(d.getDate() + 7);
    const dueDate = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

    const prevBal = (prevBalance !== null) ? parseFloat(prevBalance) : parseFloat(member.balance || 0);
    const todayBill = parseFloat(grandTotalAmt || 0);
    const totalPayable = prevBal + todayBill;
    const jamaAmt = (jamaAmount !== null) ? parseFloat(jamaAmount) : 0;
    const netBaki = totalPayable - jamaAmt;

    const amountInWords = this.numberToWords(todayBill > 0 ? todayBill : 0);

    let rowsHtml = "";
    let totalTableQty = 0;
    let totalTableAmt = 0;
    let totalTableCrates = 0;

    if (activeItems && activeItems.length > 0) {
      activeItems.forEach((item, idx) => {
        const itemQty = parseFloat(item.qty || item.quantity || 1);
        const itemRate = parseFloat(item.rate || 36);
        const itemAmount = parseFloat(item.amount || (itemQty * itemRate));
        const itemCrates = (itemQty / 24).toFixed(1);
        const descStr = item.description || (item.fat ? `Fat: ${item.fat}% | SNF: ${item.snf || 8.5}% ${item.shiftNote || ''}` : 'Dairy Supply');

        totalTableQty += itemQty;
        totalTableAmt += itemAmount;
        totalTableCrates += (itemQty / 24);

        rowsHtml += `
          <tr style="border-bottom: 1px solid #000000; vertical-align: middle;">
            <td style="padding: 8px 4px; text-align: center; border-right: 1px solid #000000; font-size: 11px; font-weight: 700;">${idx + 1}</td>
            <td style="padding: 8px 10px; border-right: 1px solid #000000; font-weight: 800; font-size: 12px; color: #000000;">
              ${item.nameGu || item.product_name || 'Milk Product'}
              <div style="font-size: 10px; color: #555; font-weight: 600;">${item.nameEn || ''}</div>
            </td>
            <td style="padding: 8px 10px; border-right: 1px solid #000000; font-size: 11px; color: #333333;">
              ${descStr}
            </td>
            <td style="padding: 8px 8px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 12px;">${itemQty.toFixed(1)}</td>
            <td style="padding: 8px 6px; text-align: center; border-right: 1px solid #000000; font-size: 11px; font-weight: 700; color: #000;">${itemCrates} કેરેટ</td>
            <td style="padding: 8px 8px; text-align: right; border-right: 1px solid #000000; font-size: 11.5px; font-weight: 700;">₹${itemRate.toFixed(2)}</td>
            <td style="padding: 8px 10px; text-align: right; font-weight: 900; font-size: 13px; color: #000000;">₹${itemAmount.toFixed(2)}</td>
          </tr>
        `;
      });
    }

    return `
      <div class="invoice-box" style="width: 100%; max-width: 820px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #000000; box-sizing: border-box; position: relative; text-align: left; padding: 0; min-height: 520px;">
        
        <!-- Full-Page Centered Light Background Watermark -->
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; opacity: 0.08; pointer-events: none; user-select: none; z-index: 0;">
          <img src="images/veroniclogo.png" alt="Veronic Watermark" style="width: 380px; height: 380px; object-fit: contain;" onerror="this.src='/images/veroniclogo.png'">
        </div>

        <!-- TOP HEADER: AMRIT (IMAGE 2 STYLE) & INVOICE -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1.5px solid #000000; background: #ffffff; position: relative; z-index: 1;">
          <div style="display: flex; align-items: center;">
            <div style="width: 48px; height: 48px; border-radius: 10px; background: #ffffff; border: 1.5px solid #000000; display: flex; align-items: center; justify-content: center; margin-right: 12px; overflow: hidden; padding: 2px; flex-shrink: 0;">
              <img src="images/logo.png" alt="Amrit Logo" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.src='/images/logo.png'">
            </div>
            <div>
              <div style="font-size: 18px; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.5px; line-height: 1.1;">AMRIT</div>
              <div style="font-size: 11px; color: #333333; font-weight: 700; margin-top: 2px;">Dairy Management & Milk Logistics</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; line-height: 1.45;">
            <div style="font-size: 17px; font-weight: 900; color: #000000; letter-spacing: 1.5px; margin-bottom: 2px;">INVOICE</div>
            <div><strong style="color: #444;">Invoice No:</strong> <span style="font-weight: 900; color: #000;">${invNum}</span></div>
            <div><strong style="color: #444;">Invoice Date:</strong> <span style="font-weight: 800; color: #000;">${invDate}</span></div>
            <div><strong style="color: #444;">Due Date:</strong> <span style="font-weight: 800; color: #000;">${dueDate}</span></div>
          </div>
        </div>

        <!-- FULL-WIDTH BILL TO -->
        <div style="padding: 10px 18px; border-bottom: 1.5px solid #000000; font-size: 11.5px; line-height: 1.5; background: #ffffff; position: relative; z-index: 1;">
          <div style="font-size: 10px; font-weight: 900; color: #000000; text-transform: uppercase; margin-bottom: 2px; border-bottom: 1px dashed #ccc; padding-bottom: 2px;">BILL TO / ગ્રાહક વિગત:</div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap;">
            <div>
              <div style="font-size: 14px; font-weight: 900; color: #000000;">${member.full_name}</div>
              <div style="font-size: 11px; color: #333; margin-top: 1px;"><strong>Address:</strong> ${member.village || 'Navagam'}, Dist: Porbandar / Rajkot, Gujarat</div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 11px; color: #000;"><strong>Member Code:</strong> <span style="font-weight: 800;">${member.member_code || 'MEM-001'}</span></div>
              <div style="font-size: 11px; color: #333;"><strong>Contact:</strong> ${member.mobile || '+91 98251 01001'}</div>
            </div>
          </div>
        </div>

        <!-- TABLE WITH DIRECT TOTAL ROW & CRATE COLUMN -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11.5px; position: relative; z-index: 1;">
          <thead>
            <tr style="background: #ffffff; border-bottom: 1.5px solid #000000; font-weight: 800; font-size: 11px; text-transform: uppercase;">
              <th style="padding: 8px 4px; width: 30px; border-right: 1px solid #000000; text-align: center;">#</th>
              <th style="padding: 8px 10px; border-right: 1px solid #000000; text-align: left; width: 180px;">PRODUCT / SERVICE</th>
              <th style="padding: 8px 10px; border-right: 1px solid #000000; text-align: left;">DESCRIPTION</th>
              <th style="padding: 8px 8px; width: 60px; border-right: 1px solid #000000; text-align: right;">QTY</th>
              <th style="padding: 8px 6px; width: 75px; border-right: 1px solid #000000; text-align: center;">UNIT</th>
              <th style="padding: 8px 8px; width: 75px; border-right: 1px solid #000000; text-align: right;">RATE</th>
              <th style="padding: 8px 10px; width: 105px; text-align: right;">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-top: 2px solid #000000; border-bottom: 1.5px solid #000000; background: #ffffff; font-weight: 900; font-size: 13px;">
              <td colspan="3" style="padding: 9px 10px; text-align: right; border-right: 1px solid #000000; text-transform: uppercase;">કુલ રકમ (TOTAL)</td>
              <td style="padding: 9px 8px; text-align: right; border-right: 1px solid #000000; font-weight: 900;">${totalTableQty.toFixed(1)} L</td>
              <td style="padding: 9px 6px; text-align: center; border-right: 1px solid #000000; font-weight: 900;">${totalTableCrates.toFixed(1)} Crates</td>
              <td style="border-right: 1px solid #000000;"></td>
              <td style="padding: 9px 10px; text-align: right; font-weight: 900; font-size: 14px; color: #000000;">₹${totalTableAmt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- JAMA / BAKI PAYMENT SUMMARY TABLE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; border-bottom: 1.5px solid #000000; background: #ffffff; position: relative; z-index: 1;">
          <tbody>
            <tr style="border-bottom: 1px solid #000;">
              <td style="padding: 7px 12px; width: 25%; font-weight: 700; border-right: 1px solid #000; color: #444;">અગાઉની બાકી (Prev Due):</td>
              <td style="padding: 7px 12px; width: 25%; font-weight: 800; border-right: 1.5px solid #000; text-align: right; color: #d97706;">₹${prevBal.toFixed(2)}</td>
              <td style="padding: 7px 12px; width: 25%; font-weight: 700; border-right: 1px solid #000; color: #444;">જમા રકમ (Amount Paid):</td>
              <td style="padding: 7px 12px; width: 25%; font-weight: 800; text-align: right; color: #16a34a;">₹${jamaAmt.toFixed(2)}</td>
            </tr>
            <tr style="background: #ffffff;">
              <td style="padding: 7px 12px; font-weight: 700; border-right: 1px solid #000; color: #444;">આજનું બિલ (Today Bill):</td>
              <td style="padding: 7px 12px; font-weight: 800; border-right: 1.5px solid #000; text-align: right; color: #0860BC;">₹${todayBill.toFixed(2)}</td>
              <td style="padding: 7px 12px; font-weight: 900; border-right: 1px solid #000; color: #0860BC; background: #e0f2fe;">કુલ બાકી (Net Due Baki):</td>
              <td style="padding: 7px 12px; font-weight: 900; text-align: right; color: ${netBaki > 0 ? '#dc2626' : '#16a34a'}; font-size: 13px; background: #fee2e2;">₹${netBaki > 0 ? netBaki.toFixed(2) : '0.00'}</td>
            </tr>
          </tbody>
        </table>

        <!-- AMOUNT IN WORDS -->
        <div style="padding: 8px 18px; border-bottom: 1.5px solid #000000; font-size: 11px; background: #ffffff; position: relative; z-index: 1;">
          <strong style="color: #000000;">AMOUNT IN WORDS:</strong> <span style="font-weight: 700; color: #222;">INR ${amountInWords} Rupees Only.</span>
        </div>

        <!-- BOTTOM WATERMARK & BRANDING FOOTER (IMAGE 1 STYLE) -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 18px; background: #ffffff; font-size: 10.5px; position: relative; z-index: 1;">
          <div style="color: #555; font-weight: 600;">
            <span>Thanks for doing business with us! • Amrit Dairy</span>
          </div>
          <div style="display: flex; align-items: center; space-x: 6px; gap: 6px;">
            <img src="images/veroniclogo.png" alt="Veronic" style="width: 18px; height: 18px; object-fit: contain;" onerror="this.src='/images/veroniclogo.png'">
            <span style="font-weight: 900; font-size: 11px; color: #000000; letter-spacing: 0.5px;">AMRIT BY VERONIC</span>
          </div>
        </div>

      </div>
    `;
  }

  renderViewInvoiceModal(memberId = null) {
    const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || {
      id: 1,
      member_code: 'MEM-001',
      full_name: 'Customer',
      mobile: '',
      balance: 0,
      village: 'Navagam'
    };
    const memberOrders = (this.ordersCache || []).filter(o => String(o.member_id) === String(member.id));
    
    let activeItems = [];
    if (memberOrders.length > 0) {
      activeItems = memberOrders.map(o => ({
        nameGu: o.product_name,
        nameEn: o.product_name,
        qty: o.quantity,
        rate: o.rate,
        amount: o.amount,
        fat: o.fat || 4.5,
        snf: o.snf || 8.5,
        shiftNote: o.session === 'morning' ? 'Morning: 1L' : 'Evening: 1L'
      }));
    } else {
      activeItems = [
        { nameGu: 'તાજા 500', nameEn: 'Taaza 500ml', qty: 2.0, rate: 24.0, amount: 48.0, fat: 4.0, snf: 8.5, shiftNote: 'M: 1L, E: 1L' },
        { nameGu: 'ગોલ્ડ 500', nameEn: 'Gold 500ml', qty: 1.0, rate: 36.0, amount: 36.0, fat: 6.5, snf: 9.0, shiftNote: 'Morning: 1L' }
      ];
    }

    let totalAmt = 0, totalQty = 0;
    activeItems.forEach(it => { totalAmt += it.amount; totalQty += it.qty; });

    const invNum = "INV-" + Math.floor(100 + Math.random() * 900);
    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum);

    this.openModal(`
      <div class="invoice-modal-wrapper max-w-4xl mx-auto">
        <div class="bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 py-2.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-xl bg-[#0860BC] text-white flex items-center justify-center font-bold text-sm shadow-sm">🧾</div>
            <div>
              <h3 class="font-black text-slate-800 text-xs sm:text-sm leading-tight">ટેક્સ ઇન્વોઇસ પ્રિન્ટ / સેવ</h3>
              <p class="text-[10px] text-slate-500 font-bold">${invNum} • ${member.full_name}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5">
            <button onclick="app.downloadInvoicePdf('printable-invoice-content', '${invNum}_${member.full_name}.pdf')" class="px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 PDF</span>
            </button>
            <button onclick="app.triggerPrintInvoice('Invoice_${invNum}')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>🖨️ Print</span>
            </button>
            <button onclick="app.shareFullInvoiceOnWhatsApp('${invNum}', ${member.id})" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>WhatsApp PDF</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs ml-1">✕</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-invoice-content" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top">
            ${invoiceHtml}
          </div>
        </div>
      </div>
    `);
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
        ? `<svg class="w-5 h-5 text-[#0860BC] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>`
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
            <div class="w-10 h-10 rounded-2xl bg-[#0860BC] text-white flex items-center justify-center font-black text-lg shadow-sm">
              📄
            </div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg leading-tight">ખાતાવહી સમયગાળો (Passbook Period)</h3>
              <p class="text-[11px] text-slate-500 font-bold">ગ્રાહક અને સમયગાળો (Time Period) પસંદ કરો</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="space-y-3.5">
          <!-- Customer Selection -->
          <div>
            <label class="block font-bold text-xs text-slate-700 mb-1">👤 ગ્રાહક પસંદ કરો (Select Customer) *</label>
            <select id="passbook-member-select" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0860BC] focus:bg-white transition outline-none">
              ${members.map(m => `
                <option value="${m.id}" ${String(m.id) === String(selectedMemId) ? 'selected' : ''}>
                  ${m.member_code} - ${m.full_name} (${m.village || 'Navagam'})
                </option>
              `).join('')}
            </select>
          </div>

          <!-- Quick Period Presets (1-10, 11-20, 21-End, Full Month, 30 Days) -->
          <div>
            <label class="block font-bold text-xs text-slate-700 mb-1.5">⚡ ઝડપી સમયગાળો (Quick Period Preset)</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="app.setPassbookPreset('1-10')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0860BC] rounded-xl text-xs font-black transition active:scale-95">
                1 થી 10 તારીખ
              </button>
              <button type="button" onclick="app.setPassbookPreset('11-20')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0860BC] rounded-xl text-xs font-black transition active:scale-95">
                11 થી 20 તારીખ
              </button>
              <button type="button" onclick="app.setPassbookPreset('21-end')" class="py-2.5 px-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0860BC] rounded-xl text-xs font-black transition active:scale-95">
                21 થી આખર
              </button>
              <button type="button" onclick="app.setPassbookPreset('this-month')" class="py-2.5 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-black transition active:scale-95">
                આખો મહિનો
              </button>
              <button type="button" onclick="app.setPassbookPreset('last-month')" class="py-2.5 px-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-xl text-xs font-black transition active:scale-95">
                પાછલો મહિનો
              </button>
              <button type="button" onclick="app.setPassbookPreset('30-days')" class="py-2.5 px-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 rounded-xl text-xs font-black transition active:scale-95">
                છેલ્લા 30 દિવસ
              </button>
            </div>
          </div>

          <!-- Date Range Inputs -->
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-bold text-xs text-slate-700 mb-1">📅 શરૂઆત તારીખ (From Date)</label>
              <input type="date" id="passbook-start-date" value="${firstDayStr}" class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0860BC] focus:bg-white transition outline-none">
            </div>
            <div>
              <label class="block font-bold text-xs text-slate-700 mb-1">📅 આખર તારીખ (To Date)</label>
              <input type="date" id="passbook-end-date" value="${todayStr}" class="w-full bg-[#EFF0F0] py-3.5 px-3 rounded-2xl border-2 border-[#C6D6E4] font-bold text-xs sm:text-sm text-slate-800 focus:border-[#0860BC] focus:bg-white transition outline-none">
            </div>
          </div>

          <!-- Open Statement Action Button -->
          <button onclick="app.submitPassbookPeriodModal()" class="w-full py-4 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-sm sm:text-base rounded-2xl shadow-lg active:scale-95 transition flex items-center justify-center space-x-2 mt-2">
            <span>📄</span>
            <span>ખાતાવહી સ્ટેટમેન્ટ ખોલો (Open Passbook)</span>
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
    const today = new Date().toISOString().split('T')[0];
    const start = startDate || new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
    const end = endDate || today;
    const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || this.membersCache[0] || { id: 1, member_code: 'MEM-001', full_name: 'Customer', mobile: '', balance: 0, village: 'Navagam' };
    const filename = `Statement_${member.member_code || 'SWAT'}_${start}_${end}.pdf`;
    const balance = parseFloat(member.balance || 0);

    const totalMilk = 124.0, todayTotal = 6240.0, prevDue = balance, jamaPaid = 0.0, netPayable = prevDue + todayTotal - jamaPaid;

    this.openModal(`
      <div class="p-3 sm:p-5 max-w-xl mx-auto flex flex-col max-h-[92vh]">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3 flex-shrink-0">
          <div class="flex items-center space-x-2">
            <div class="w-9 h-9 rounded-xl bg-[#0860BC] text-white flex items-center justify-center font-black text-base shadow-sm">📄</div>
            <div>
              <h3 class="font-black text-slate-900 text-sm sm:text-base">ખાતાવહી (Passbook Statement)</h3>
              <div class="flex items-center space-x-2">
                <p class="text-[10.5px] text-slate-500 font-bold">${member.full_name} (${member.member_code})</p>
                <button onclick="app.openPassbookPeriodModal(${member.id})" class="px-2 py-0.5 bg-sky-100 hover:bg-sky-200 text-[#0860BC] rounded-lg text-[9.5px] font-black transition">🗓️ સમયગાળો બદલો</button>
              </div>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-sm">✕</button>
        </div>

        <div class="overflow-y-auto flex-1 p-1">
          <div id="printable-passbook-content" class="p-5 bg-white border-2 border-slate-900 rounded-2xl shadow-md space-y-3 font-sans text-xs text-slate-900">
            <div class="text-center border-b border-dashed border-slate-400 pb-3">
              <div class="flex items-center justify-center space-x-2 mb-1">
                <img src="images/logo.png" alt="Amrit Logo" class="w-7 h-7 object-contain" onerror="this.src='/images/logo.png'">
                <h4 class="font-black text-base text-[#0860BC] uppercase tracking-wide">AMRIT DAIRY & MILK COLLECTION</h4>
              </div>
              <div class="text-xs font-black text-slate-800">FARMER PASSBOOK STATEMENT / ખાતાવહી</div>
              <div class="text-[10px] text-slate-500 font-bold mt-0.5">સ્ટેટમેન્ટ તારીખ: ${end}</div>
            </div>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-300 text-[11px] space-y-1.5 font-sans">
              <div class="flex justify-between"><span class="text-slate-600 font-bold">ખેડૂતનું નામ:</span><strong class="text-slate-900 font-black">${member.full_name} (${member.member_code})</strong></div>
              <div class="flex justify-between"><span class="text-slate-600 font-bold">મોબાઈલ / ગામ:</span><span class="font-bold text-slate-800">${member.mobile} • ${member.village || 'Navagam'}</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-bold">સમયગાળો:</span><strong class="font-bold text-slate-800">${start} to ${end}</strong></div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
              <div class="bg-sky-50 p-2.5 rounded-xl border border-sky-200"><span class="text-slate-600 block">કુલ દૂધ</span><strong class="text-sm font-black text-[#0860BC] mt-0.5 block">${totalMilk.toFixed(1)} L</strong></div>
              <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200"><span class="text-slate-600 block">કુલ બાકી</span><strong class="text-sm font-black text-emerald-700 mt-0.5 block">₹ ${todayTotal.toFixed(2)}</strong></div>
              <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200"><span class="text-slate-600 block">ચૂકવવાપાત્ર</span><strong class="text-sm font-black text-amber-700 mt-0.5 block">₹ ${netPayable.toFixed(2)}</strong></div>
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
                <tr><td class="p-2 border-r font-mono">${end} MOR</td><td class="p-2 border-r font-bold">ગોલ્ડ 500 (Gold)</td><td class="p-2 text-right border-r">12.0L (4.8%)</td><td class="p-2 text-right border-r">₹48.00</td><td class="p-2 text-right font-black">₹576.00</td></tr>
                <tr><td class="p-2 border-r font-mono">${end} EVE</td><td class="p-2 border-r font-bold">તાજા 500 (Taaza)</td><td class="p-2 text-right border-r">10.5L (5.0%)</td><td class="p-2 text-right border-r">₹50.00</td><td class="p-2 text-right font-black">₹525.00</td></tr>
              </tbody>
            </table>

            <div class="border border-slate-300 rounded-xl overflow-hidden text-[11px] mt-2">
              <div class="bg-slate-100 p-2 font-black text-slate-800 border-b border-slate-300 uppercase text-[10px]">જમા / બાકી લેજર વિગત</div>
              <div class="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-200 p-2">
                <div><span class="text-slate-600 font-bold">અગાઉની બાકી:</span> <strong class="text-slate-900 font-black">₹${prevDue.toFixed(2)}</strong></div>
                <div class="pl-2"><span class="text-slate-600 font-bold">જમા રકમ:</span> <strong class="text-emerald-700 font-black">₹${jamaPaid.toFixed(2)}</strong></div>
              </div>
              <div class="grid grid-cols-2 divide-x divide-slate-300 bg-sky-50 p-2 font-black">
                <div class="text-[#0860BC]">આજનું કલેક્શન: ₹${todayTotal.toFixed(2)}</div>
                <div class="pl-2 text-rose-700">ચોખ્ખી બાકી: ₹${netPayable.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-3 grid grid-cols-3 gap-2 flex-shrink-0">
          <button onclick="app.downloadPassbookPdf('printable-passbook-content', '${filename}')" class="py-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl text-center text-xs flex items-center justify-center space-x-1 shadow-md active:scale-95 transition">
            <span>📥 PDF</span>
          </button>
          <button onclick="app.triggerPrintElement('printable-passbook-content', 'Passbook_${member.member_code}')" class="py-3 bg-slate-800 hover:bg-slate-900 text-white font-black rounded-2xl text-center text-xs flex items-center justify-center space-x-1 shadow-md active:scale-95 transition">
            <span>🖨️ પ્રિન્ટ</span>
          </button>
          <button onclick="app.sharePdfDirectToWhatsApp('printable-passbook-content', '${filename}', '${member.mobile}', '📄 *અમૃત મિલ્ક - ખાતાવહી સ્ટેટમેન્ટ (Passbook)*\n👤 કસ્ટમર: ${member.full_name}\n💰 કુલ ચૂકવવાપાત્ર: ₹${netPayable.toFixed(2)}')" class="py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-2xl text-center text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain inline-block" />
            <span>WhatsApp PDF</span>
          </button>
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
    const dateStr = col.collection_date || new Date().toISOString().split('T')[0];
    const sessionStr = (col.session || 'morning').toUpperCase();
    const slipId = 'SLIP-ORD-' + (col.id || Math.floor(100000 + Math.random() * 900000));
    const safeCustName = (member.full_name || 'Customer').replace(/\s+/g, '_');
    const filename = `MilkSlip_${safeCustName}_${dateStr}.pdf`;
    const balance = parseFloat(member.balance || 0);

    const slipHtml = `
      <div class="p-6 bg-white border-2 border-slate-900 font-mono text-xs rounded-2xl shadow-lg text-slate-900 max-w-sm mx-auto">
        <div class="text-center border-b-2 border-dashed border-slate-800 pb-3 mb-3">
          <div class="text-base font-black text-[#0860BC] tracking-wider uppercase">AMRIT MILK REPORT</div>
          <div class="font-bold text-[11px] text-slate-700">Digital Dairy Collection Center</div>
          <div class="text-[10.5px] text-slate-600 font-semibold mt-1">Receipt #: ${slipId}</div>
          <div class="text-[10.5px] text-slate-800 font-black">${dateStr} • ${sessionStr} SHIFT</div>
        </div>

        <div class="space-y-2 text-[11px]">
          <div class="flex justify-between border-b border-slate-100 pb-1">
            <strong>Farmer / Member:</strong>
            <span class="font-black text-slate-900">${member.member_code} - ${member.full_name}</span>
          </div>
          <div class="flex justify-between">
            <strong>Milk Type / Item:</strong>
            <span class="font-bold">${col.product_name || (col.milk_type || 'COW').toUpperCase()}</span>
          </div>
          <div class="flex justify-between">
            <strong>Quantity:</strong>
            <span class="font-black">${col.quantity} Liters</span>
          </div>
          <div class="flex justify-between">
            <strong>Fat / SNF:</strong>
            <span>${col.fat}% / ${col.snf || 9.0}%</span>
          </div>
          <div class="flex justify-between">
            <strong>Rate / Liter:</strong>
            <span class="font-mono font-bold">₹${parseFloat(col.rate || 36).toFixed(2)}</span>
          </div>

          <div class="border-t-2 border-dashed border-slate-800 pt-2 pb-1 font-black text-sm flex justify-between text-[#0860BC]">
            <span>TOTAL AMOUNT:</span>
            <span class="text-base">₹${parseFloat(col.amount || 36).toFixed(2)}</span>
          </div>

          <div class="bg-slate-50 p-2 rounded-xl border border-slate-200 text-[10.5px] space-y-1">
            <div class="flex justify-between"><span class="text-slate-600 font-bold">અગાઉની બાકી:</span><span class="font-mono font-bold">₹${balance.toFixed(2)}</span></div>
            <div class="flex justify-between text-[#0860BC] font-black"><span>કુલ બાકી:</span><span class="font-mono">₹${(balance + parseFloat(col.amount || 36)).toFixed(2)}</span></div>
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
              <h3 class="font-black text-slate-800 text-sm">Thermal Milk Slip / રસીદ</h3>
              <p class="text-[10px] text-slate-500 font-bold">${member.full_name} • ${dateStr}</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs active:scale-95 transition">✕</button>
        </div>

        <div id="printable-thermal-slip" class="p-1 overflow-y-auto flex-1">
          ${slipHtml}
        </div>

        <div class="mt-4 grid grid-cols-3 gap-2 flex-shrink-0">
          <button onclick="app.downloadInvoicePdf('printable-thermal-slip', '${filename}')" class="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs flex items-center justify-center space-x-1 shadow-md active:scale-95 transition">
            <span>📥 PDF</span>
          </button>
          <button onclick="app.triggerPrintSlip('${slipId}')" class="py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl text-xs flex items-center justify-center space-x-1 shadow-md active:scale-95 transition">
            <span>🖨️ Print</span>
          </button>
          <button onclick="app.sharePdfDirectToWhatsApp('printable-thermal-slip', '${filename}', '${member.mobile}', '🧾 *અમૃત મિલ્ક - રસીદ (Milk Slip)*\n👤 કસ્ટમર: ${member.full_name}\n💰 રકમ: ₹${parseFloat(col.amount || 36).toFixed(2)}')" class="py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-md active:scale-95 transition">
            <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain inline-block" />
            <span>WhatsApp PDF</span>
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
  openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const allOrders = this.ordersCache || [];
    
    // Only show active / undispatched orders for new batches
    let filteredOrders = allOrders.filter(o => o.status !== 'completed' && !o.dispatched);
    if (targetDate) {
      filteredOrders = filteredOrders.filter(o => !o.date || o.date === targetDate);
    }
    if (filterShift && filterShift !== 'all') {
      filteredOrders = filteredOrders.filter(o => o.session === filterShift);
    }

    const customerOrdersMap = {};
    filteredOrders.forEach(o => {
      const memberId = o.member_id || 1;
      if (!customerOrdersMap[memberId]) {
        const mem = this.membersCache.find(m => String(m.id) === String(memberId)) || {
          id: memberId,
          member_code: o.member_code || ('SWAT-' + String(memberId).padStart(4, '0')),
          full_name: o.customer_name || o.member_name || 'Customer',
          village: o.village || ''
        };
        customerOrdersMap[memberId] = {
          member: mem,
          productQuantities: {},
          totalPouches: 0
        };
      }
      const prodId = o.product_id || 1;
      const qty = parseFloat(o.quantity) || 1;
      customerOrdersMap[memberId].productQuantities[prodId] = (customerOrdersMap[memberId].productQuantities[prodId] || 0) + qty;
      customerOrdersMap[memberId].totalPouches += qty;
    });

    const hasPendingOrders = Object.keys(customerOrdersMap).length > 0;
    const customerRows = Object.values(customerOrdersMap);
    
    // Dynamic columns: only show products with > 0 orders
    const activeProducts = this.products.filter(p => {
      let sum = 0;
      customerRows.forEach(row => { sum += (row.productQuantities[p.id] || 0); });
      return sum > 0;
    });
    const displayProducts = activeProducts.length > 0 ? activeProducts : this.products.slice(0, 4);

    const productTotals = {};
    let grandTotalPouches = 0;
    displayProducts.forEach(p => { productTotals[p.id] = 0; });

    customerRows.forEach(row => {
      displayProducts.forEach(p => {
        const pQty = row.productQuantities[p.id] || 0;
        productTotals[p.id] += pQty;
        grandTotalPouches += pQty;
      });
    });

    const grandTotalCrates = (grandTotalPouches / 24).toFixed(1);
    const tempoSheetHtml = hasPendingOrders 
      ? this.generateTempoSheetHtml(customerRows, displayProducts, productTotals, grandTotalPouches, grandTotalCrates, targetDate, filterShift)
      : `
        <div style="background: #ffffff; border: 1.5px solid #000000; border-radius: 16px; padding: 32px 20px; text-align: center; max-width: 600px; margin: 20px auto;">
          <div style="font-size: 42px; margin-bottom: 12px;">🚚✨</div>
          <h3 style="font-size: 16px; font-weight: 900; color: #000000; margin-bottom: 6px;">નવા ઓર્ડર માટે ટેમ્પો શીટ તૈયાર છે</h3>
          <p style="font-size: 12.5px; color: #555555; line-height: 1.5; margin-bottom: 18px;">
            હાલમાં પાછલા તમામ ઓર્ડર PDF / પ્રિન્ટ થઈને રવાના (Dispatched) થઈ ગયેલ છે.<br>
            જ્યારે નવો ઓર્ડર દાખલ થશે, ત્યારે નવી ટેમ્પો શીટ અહીં આપોઆપ આવી જશે.
          </p>
          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
            <button onclick="app.closeModal(); app.navigate('order');" style="padding: 9px 18px; background: #0860BC; color: #ffffff; font-weight: 800; font-size: 12px; border-radius: 12px; border: none; cursor: pointer;">
              ➕ નવો ઓર્ડર ઉમેરો (Add New Order)
            </button>
            <button onclick="app.resetTempoSampleOrders();" style="padding: 9px 18px; background: #f1f5f9; color: #334155; font-weight: 800; font-size: 12px; border-radius: 12px; border: 1px solid #cbd5e1; cursor: pointer;">
              🔄 સેમ્પલ ઓર્ડર લોડ કરો (Test Batch)
            </button>
          </div>
        </div>
      `;

    this.openModal(`
      <div class="invoice-modal-wrapper max-w-5xl mx-auto">
        <div class="bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 py-2.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-sm">🚚</div>
            <div>
              <h3 class="font-black text-slate-900 text-xs sm:text-sm leading-tight">ટેમ્પો ડિલિવરી શીટ / કેરેટ શીટ</h3>
              <p class="text-[10px] text-slate-600 font-bold">${targetDate} • ${grandTotalCrates} Crates (${grandTotalPouches} Pouches) ${hasPendingOrders ? '• ' + displayProducts.length + ' Products' : '• નવી બેચ'}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 flex-wrap">
            ${hasPendingOrders ? `
              <button onclick="app.downloadTempoDeliveryPdf('${targetDate}', '${filterShift}')" class="px-2.5 sm:px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
                <span>📄 PDF & Clear</span>
              </button>
              <button onclick="app.printTempoDeliverySheet('${targetDate}', '${filterShift}')" class="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
                <span>🖨️ Print & Clear</span>
              </button>
              <button onclick="app.shareTempoOnWhatsApp('${targetDate}', '${grandTotalCrates}', '${filterShift}')" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition">
                <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
                <span>Share PDF</span>
              </button>
              <button onclick="app.dispatchTempoBatch('${targetDate}', '${filterShift}')" class="px-2.5 sm:px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="Mark Dispatched and clear for new orders">
                <span>🚚 ડિસ્પેચ કરો</span>
              </button>
            ` : ''}
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs ml-1">✕</button>
          </div>
        </div>

        <div class="bg-slate-50 border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex p-0.5 bg-slate-200 rounded-xl">
            <button onclick="app.openTempoDeliveryModal('${targetDate}', 'all')" class="px-3 py-1 rounded-lg font-bold text-[11px] transition ${filterShift === 'all' ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-700'}">બધા (All)</button>
            <button onclick="app.openTempoDeliveryModal('${targetDate}', 'morning')" class="px-3 py-1 rounded-lg font-bold text-[11px] transition ${filterShift === 'morning' ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-700'}">☀️ સવાર (Morning)</button>
            <button onclick="app.openTempoDeliveryModal('${targetDate}', 'evening')" class="px-3 py-1 rounded-lg font-bold text-[11px] transition ${filterShift === 'evening' ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-700'}">🌙 સાંજ (Evening)</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top">
            ${tempoSheetHtml}
          </div>
        </div>
      </div>
    `);
  }

  resetTempoSampleOrders() {
    this.membersCache.slice(0, 5).forEach((m, idx) => {
      const pQty1 = (idx % 2 === 0 ? 8 : (idx === 1 ? 0 : 4));
      const pQty3 = (idx % 3 === 0 ? 5 : (idx === 3 ? 2 : 0));
      if (pQty1 > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 1000),
          member_id: m.id,
          member_code: m.member_code,
          customer_name: m.full_name,
          mobile: m.mobile,
          product_id: 1,
          product_name: 'તાજા 500',
          quantity: pQty1,
          rate: 24.0,
          amount: pQty1 * 24.0,
          session: 'morning',
          date: new Date().toISOString().split('T')[0],
          status: 'active'
        });
      }
      if (pQty3 > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 1000) + 1,
          member_id: m.id,
          member_code: m.member_code,
          customer_name: m.full_name,
          mobile: m.mobile,
          product_id: 3,
          product_name: 'શક્તિ 500',
          quantity: pQty3,
          rate: 29.0,
          amount: pQty3 * 29.0,
          session: 'morning',
          date: new Date().toISOString().split('T')[0],
          status: 'active'
        });
      }
    });
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache));
    localStorage.setItem('swat_orders_cache', JSON.stringify(this.ordersCache));
    this.showToast('✅ સેમ્પલ ઓર્ડર લોડ થયા!', 'success');
    this.openTempoDeliveryModal();
  }

  dispatchTempoBatch(targetDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const tDate = targetDate || today;
    
    let count = 0;
    this.ordersCache.forEach(o => {
      if (o.status !== 'completed' && !o.dispatched) {
        if (!tDate || !o.date || o.date === tDate) {
          if (!filterShift || filterShift === 'all' || o.session === filterShift) {
            o.status = 'completed';
            o.dispatched = true;
            o.dispatchedAt = new Date().toISOString();
            count++;
          }
        }
      }
    });

    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache));
    localStorage.setItem('swat_orders_cache', JSON.stringify(this.ordersCache));
    this.showToast(`🚚 ${count} ઓર્ડર ડિસ્પેચ થયા! નવી બેચ માટે શીટ ક્લિયર થઈ ગઈ છે.`, 'success');
    this.openTempoDeliveryModal(targetDate, filterShift);
    if (this.currentTab === 'view-orders' || this.currentTab === 'dashboard') {
      this.render();
    }
  }

  generateTempoSheetHtml(customerRows, displayProducts, productTotals, grandTotalPouches, grandTotalCrates, targetDate, shift) {
    const shiftText = shift === 'morning' ? 'સવાર (Morning)' : (shift === 'evening' ? 'સાંજ (Evening)' : 'સવાર / સાંજ (All Shifts)');
    
    let thColumns = '';
    displayProducts.forEach(p => {
      thColumns += `
        <th style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-size: 11px; background: #ffffff; color: #000000; min-width: 50px;">
          <div style="font-weight: 800; line-height: 1.1;">${p.nameGu}</div>
          <div style="font-size: 9px; color: #333; font-weight: 600;">${p.packType}</div>
        </th>
      `;
    });

    let rowsHtml = '';
    customerRows.forEach((row, idx) => {
      const crates = (row.totalPouches / 24).toFixed(1);
      let prodCells = '';
      displayProducts.forEach(p => {
        const qty = row.productQuantities[p.id] || 0;
        prodCells += `
          <td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-weight: ${qty > 0 ? '800' : '400'}; font-size: 11.5px; color: ${qty > 0 ? '#000000' : '#888'}; background: #ffffff;">
            ${qty > 0 ? qty : '-'}
          </td>
        `;
      });

      rowsHtml += `
        <tr style="border-bottom: 1px solid #000;">
          <td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-size: 11px; font-weight: 700; background: #ffffff; color: #000;">${idx + 1}</td>
          <td style="padding: 6px 8px; border: 1px solid #000; font-weight: 800; font-size: 12px; color: #000; background: #ffffff;">
            <div>${row.member.full_name}</div>
            <div style="font-size: 9.5px; color: #333; font-weight: 600;">${row.member.member_code || ''} ${row.member.village ? '• ' + row.member.village : ''}</div>
          </td>
          ${prodCells}
          <td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-weight: 900; font-size: 12px; background: #ffffff; color: #000000;">
            ${row.totalPouches}
          </td>
          <td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-weight: 900; font-size: 12px; background: #ffffff; color: #000000;">
            ${crates}
          </td>
        </tr>
      `;
    });

    let totalProdCells = '', totalCratesCells = '';
    displayProducts.forEach(p => {
      const tot = productTotals[p.id] || 0;
      const cr = (tot / 24).toFixed(1);
      totalProdCells += `<td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-weight: 900; font-size: 12px; color: #000000; background: #ffffff;">${tot}</td>`;
      totalCratesCells += `<td style="padding: 6px 4px; border: 1px solid #000; text-align: center; font-weight: 900; font-size: 11.5px; color: #000000; background: #ffffff;">${cr}</td>`;
    });

    return `
      <div id="printable-tempo-sheet" class="invoice-box" style="width: 100%; max-width: 860px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #000000; box-sizing: border-box; position: relative; text-align: left; padding: 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #000; padding: 10px 16px; background: #ffffff;">
          <div style="display: flex; align-items: center;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #ffffff; border: 1.5px solid #000000; display: flex; align-items: center; justify-content: center; margin-right: 12px; overflow: hidden; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.src='/images/logo.png'">
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 13px; font-weight: 800; color: #000000;">🚚 ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #000000;">
            <div><strong>તારીખ (Date):</strong> <span style="font-weight: 800;">${targetDate}</span></div>
            <div><strong>શિફ્ટ (Shift):</strong> <span style="font-weight: 800;">${shiftText}</span></div>
            <div style="font-weight: 900; margin-top: 2px;">કુલ કેરેટ: ${grandTotalCrates} Crates</div>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead>
            <tr style="background: #ffffff; border-bottom: 1.5px solid #000;">
              <th style="padding: 6px 4px; width: 30px; border: 1px solid #000; text-align: center; font-size: 10.5px;">#</th>
              <th style="padding: 6px 8px; border: 1px solid #000; text-align: left; font-size: 11.5px; min-width: 140px;">ગ્રાહકનું નામ (Customer)</th>
              ${thColumns}
              <th style="padding: 6px 4px; width: 60px; border: 1px solid #000; text-align: center; font-size: 11px; font-weight: 900;">કુલ પાઉચ</th>
              <th style="padding: 6px 4px; width: 55px; border: 1px solid #000; text-align: center; font-size: 11px; font-weight: 900;">કેરેટ</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-top: 2px solid #000; background: #ffffff; font-weight: 900;">
              <td colspan="2" style="padding: 7px 8px; border: 1px solid #000; text-align: right; font-size: 12px; text-transform: uppercase;">કુલ પાઉચ (TOTAL POUCHES)</td>
              ${totalProdCells}
              <td style="padding: 7px 4px; border: 1px solid #000; text-align: center; font-size: 13px; font-weight: 900;">${grandTotalPouches}</td>
              <td style="padding: 7px 4px; border: 1px solid #000; text-align: center; font-size: 12px; font-weight: 900;">-</td>
            </tr>
            <tr style="border-top: 1px solid #000; border-bottom: 2px solid #000; background: #ffffff; font-weight: 900;">
              <td colspan="2" style="padding: 7px 8px; border: 1px solid #000; text-align: right; font-size: 12px; text-transform: uppercase;">કુલ કેરેટ (TOTAL CRATES)</td>
              ${totalCratesCells}
              <td style="padding: 7px 4px; border: 1px solid #000; text-align: center; font-size: 12px; font-weight: 900;">-</td>
              <td style="padding: 7px 4px; border: 1px solid #000; text-align: center; font-size: 14px; font-weight: 900;">${grandTotalCrates}</td>
            </tr>
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: flex-end; padding: 14px 16px; border-top: 1.5px solid #000; font-size: 11px; background: #ffffff;">
          <div>
            <div style="font-weight: 800; color: #000;">વાહન / ટેમ્પો નંબર (Tempo Vehicle No): _______________</div>
            <div style="font-weight: 700; color: #333; margin-top: 4px;">ડ્રાઈવરનું નામ (Driver Name): _____________________</div>
            <div style="font-size: 10px; color: #555; margin-top: 4px;">તૈયાર કરનાર સમય: ${new Date().toLocaleTimeString('en-GB')}</div>
          </div>
          <div style="display: flex; space-x: 20px; gap: 30px;">
            <div style="text-align: center; width: 130px; border-top: 1px solid #000; padding-top: 4px; font-weight: 800; font-size: 11px;">ડ્રાઈવર સહી</div>
            <div style="text-align: center; width: 140px; border-top: 1px solid #000; padding-top: 4px; font-weight: 800; font-size: 11px;">મેનેજર સહી</div>
          </div>
        </div>

        <div style="border-top: 1px solid #000; padding: 4px 16px; font-size: 9.5px; color: #444; display: flex; justify-content: space-between; background: #ffffff;">
          <span>Amrit Dairy Milk Logistics Management System</span>
          <span>No Prices Printed • Pure Crate Logistics</span>
        </div>
      </div>
    `;
  }

  async downloadTempoDeliveryPdf(targetDate = null, filterShift = 'all') {
    await this.downloadInvoicePdf('printable-tempo-sheet', `AmritMilk_Tempo_Sheet_${new Date().toISOString().split('T')[0]}.pdf`);
    setTimeout(() => {
      this.dispatchTempoBatch(targetDate, filterShift);
    }, 1500);
  }

  printTempoDeliverySheet(targetDate = null, filterShift = 'all') {
    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Crates');
    setTimeout(() => {
      this.dispatchTempoBatch(targetDate, filterShift);
    }, 1500);
  }

  shareTempoOnWhatsApp(targetDate, totalCrates, filterShift = 'all') {
    const todayStr = targetDate || new Date().toISOString().split('T')[0];
    const filename = `AmritMilk_Tempo_Sheet_${todayStr}.pdf`;
    const caption = `🚚 *અમૃત મિલ્ક - ટેમ્પો ડિલિવરી કેરેટ શીટ*\n` +
      `📅 તારીખ: ${todayStr}\n` +
      `📦 કુલ કેરેટ: ${totalCrates || '0'} Crates\n` +
      `-----------------------------\n` +
      `ડેરીમાંથી ટેમ્પો વાહન રવાના થઈ ગયેલ છે.\n` +
      `ડિલિવરી સમયે દરેક કસ્ટમરે પોતાના કેરેટ ચેક કરીને લેવા.`;
    this.sharePdfDirectToWhatsApp('printable-tempo-sheet', filename, '', caption);
    setTimeout(() => {
      this.dispatchTempoBatch(targetDate, filterShift);
    }, 2000);
  }

  /* -------------------------------------------------------------
     PDF GENERATION & NATIVE WHATSAPP PDF ATTACHMENT SHARING
  ------------------------------------------------------------- */
  async sharePdfDirectToWhatsApp(elementId, filename = 'AmritMilk_Doc.pdf', mobile = '', caption = '') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('રિપોર્ટ કન્ટેન્ટ મળ્યું નથી', 'error');
      return;
    }

    this.showToast('📄 WhatsApp માટે PDF ડોક્યુમેન્ટ તૈયાર થઈ રહ્યું છે...', 'info');

    try {
      if (!window.html2pdf) {
        throw new Error('html2pdf library not loaded');
      }

      const opt = {
        margin: [4, 4, 4, 4],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          scrollY: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      const pdfWorker = window.html2pdf().set(opt).from(element);
      const pdfDataUri = await pdfWorker.outputPdf('datauristring');
      const pdfBlob = await pdfWorker.outputPdf('blob');

      // 1. Android APK Native Direct WhatsApp PDF Document Share
      if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
        window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, mobile, caption);
        this.showToast('✅ WhatsApp માં PDF ડોક્યુમેન્ટ શેર થઈ રહ્યું છે...', 'success');
        return;
      }

      // 2. Modern Web Browser Web Share API with Real PDF File
      if (navigator.canShare && typeof File === 'function') {
        try {
          const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
          if (navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
              files: [pdfFile],
              title: filename,
              text: caption || 'Amrit Milk Document'
            });
            this.showToast('✅ PDF સફળતાપૂર્વક શેર થયું!', 'success');
            return;
          }
        } catch (shareErr) {
          console.log('WebShare API fallback', shareErr);
        }
      }

      // 3. Browser Download & Open WhatsApp with instructions
      const link = document.createElement('a');
      link.href = URL.createObjectURL(pdfBlob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.showToast('📥 PDF ડાઉનલોડ થયું છે! WhatsApp માં ફાઈલ તરીકે મોકલો.', 'success');

      let cleanNumber = (mobile || '').replace(/[^0-9]/g, '');
      if (cleanNumber.length === 10) cleanNumber = '91' + cleanNumber;
      
      setTimeout(() => {
        const textEncoded = encodeURIComponent((caption ? caption + '\n\n' : '') + '📄 PDF Document: ' + filename);
        const url = cleanNumber ? `https://wa.me/${cleanNumber}?text=${textEncoded}` : `https://wa.me/?text=${textEncoded}`;
        window.open(url, '_blank');
      }, 700);

    } catch (err) {
      console.error('PDF Share Error:', err);
      this.showToast('⚠️ PDF શેરિંગમાં ભૂલ આવી', 'error');
    }
  }

  openAllOrdersReportModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const allOrders = this.ordersCache || [];
    
    let filteredOrders = allOrders.filter(o => {
      if (targetDate && o.date && o.date !== targetDate) return false;
      if (filterShift && filterShift !== 'all' && o.session !== filterShift) return false;
      return true;
    });

    if (filteredOrders.length === 0) {
      filteredOrders = allOrders.slice(0, 10);
    }

    let totalQty = 0;
    let totalAmt = 0;
    let rowsHtml = '';

    filteredOrders.forEach((o, idx) => {
      const q = parseFloat(o.quantity) || 1;
      const r = parseFloat(o.rate) || 30;
      const amt = parseFloat(o.amount) || (q * r);
      totalQty += q;
      totalAmt += amt;

      rowsHtml += `
        <tr style="border-bottom: 1px solid #000000; vertical-align: middle;">
          <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #000000; font-size: 11px; font-weight: 700;">${idx + 1}</td>
          <td style="padding: 6px 8px; border-right: 1px solid #000000; font-weight: 800; font-size: 11.5px; color: #000000;">
            <div>${o.member_name || o.customer_name || 'Customer'}</div>
            <div style="font-size: 9.5px; color: #444; font-weight: 600;">${o.member_code || ''}</div>
          </td>
          <td style="padding: 6px 8px; border-right: 1px solid #000000; font-weight: 700; font-size: 11.5px; color: #000000;">
            ${o.product_name || 'Milk'}
          </td>
          <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #000000; font-size: 10.5px; font-weight: 700;">
            ${o.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'}
          </td>
          <td style="padding: 6px 6px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 11.5px;">
            ${q.toFixed(1)}
          </td>
          <td style="padding: 6px 6px; text-align: right; border-right: 1px solid #000000; font-size: 11px;">
            ₹${r.toFixed(2)}
          </td>
          <td style="padding: 6px 8px; text-align: right; font-weight: 900; font-size: 12px; color: #000000;">
            ₹${amt.toFixed(2)}
          </td>
        </tr>
      `;
    });

    const shiftLabel = filterShift === 'morning' ? 'સવાર (Morning)' : (filterShift === 'evening' ? 'સાંજ (Evening)' : 'બધા (All Shifts)');

    const reportHtml = `
      <div id="printable-all-orders-report" class="invoice-box" style="width: 100%; max-width: 820px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #000000; box-sizing: border-box; position: relative; text-align: left; padding: 0;">
        
        <!-- HEADER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1.5px solid #000000; background: #ffffff;">
          <div style="display: flex; align-items: center;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: #ffffff; border: 1.5px solid #000000; display: flex; align-items: center; justify-content: center; margin-right: 12px; overflow: hidden; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.src='/images/logo.png'">
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 12px; font-weight: 800; color: #000000; margin-top: 1px;">📋 દૈનિક ઓર્ડર્સ રિપોર્ટ (Daily Orders Report)</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #000000; line-height: 1.4;">
            <div><strong>તારીખ (Date):</strong> <span style="font-weight: 800;">${targetDate}</span></div>
            <div><strong>શિફ્ટ (Shift):</strong> <span style="font-weight: 800;">${shiftLabel}</span></div>
            <div style="font-weight: 900; margin-top: 2px;">કુલ ઓર્ડર: ${filteredOrders.length}</div>
          </div>
        </div>

        <!-- TABLE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead>
            <tr style="background: #ffffff; border-bottom: 1.5px solid #000000; font-weight: 800; font-size: 10.5px; text-transform: uppercase;">
              <th style="padding: 7px 4px; width: 30px; border-right: 1px solid #000000; text-align: center;">#</th>
              <th style="padding: 7px 8px; border-right: 1px solid #000000; text-align: left;">ગ્રાહકનું નામ (Customer)</th>
              <th style="padding: 7px 8px; border-right: 1px solid #000000; text-align: left;">ઉત્પાદન (Product)</th>
              <th style="padding: 7px 4px; width: 55px; border-right: 1px solid #000000; text-align: center;">શિફ્ટ</th>
              <th style="padding: 7px 6px; width: 60px; border-right: 1px solid #000000; text-align: right;">જથ્થો</th>
              <th style="padding: 7px 6px; width: 65px; border-right: 1px solid #000000; text-align: right;">ભાવ (₹)</th>
              <th style="padding: 7px 8px; width: 85px; text-align: right;">કુલ રકમ (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-top: 2px solid #000000; background: #ffffff; font-weight: 900; font-size: 12px;">
              <td colspan="4" style="padding: 8px 10px; border-right: 1px solid #000000; text-align: right; text-transform: uppercase;">કુલ સરવાળો (TOTAL)</td>
              <td style="padding: 8px 6px; border-right: 1px solid #000000; text-align: right; font-weight: 900;">${totalQty.toFixed(1)} L</td>
              <td style="padding: 8px 6px; border-right: 1px solid #000000; text-align: right;">-</td>
              <td style="padding: 8px 8px; text-align: right; font-weight: 900; font-size: 13px;">₹${totalAmt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- FOOTER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1.5px solid #000000; font-size: 10.5px; background: #ffffff;">
          <div>
            <div style="font-weight: 800;">કુલ રકમ: ₹${totalAmt.toFixed(2)} (${this.numberToWords(totalAmt)} Rupees Only)</div>
            <div style="color: #555; margin-top: 2px;">રિપોર્ટ સમય: ${new Date().toLocaleTimeString('en-GB')}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: 800; border-top: 1px solid #000; padding-top: 4px; width: 130px; text-align: center;">મેનેજર સહી</div>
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
          <div class="flex items-center space-x-1.5 flex-wrap">
            <button onclick="app.downloadInvoicePdf('printable-all-orders-report', 'AmritMilk_Orders_${targetDate}.pdf')" class="px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 PDF</span>
            </button>
            <button onclick="app.triggerPrintElement('printable-all-orders-report', 'AmritMilk_Orders')" class="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>🖨️ Print</span>
            </button>
            <button onclick="app.sharePdfDirectToWhatsApp('printable-all-orders-report', 'AmritMilk_Orders_${targetDate}.pdf', '', '📋 *અમૃત મિલ્ક - ઓર્ડર્સ રિપોર્ટ*
📅 તારીખ: ${targetDate}
📦 કુલ ઓર્ડર: ${filteredOrders.length}
💰 કુલ રકમ: ₹${totalAmt.toFixed(2)}')" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>WhatsApp PDF</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs ml-1">✕</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-all-orders-report" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top">
            ${reportHtml}
          </div>
        </div>
      </div>
    `);
  }

  async downloadAllOrdersPDF() {
    this.openAllOrdersReportModal();
  }

  shareAllOrdersWhatsApp() {
    this.openAllOrdersReportModal();
  }

  triggerPrintElement(elementId, jobTitle = 'AmritMilk_Print') {
    const element = document.getElementById(elementId);
    if (!element) return;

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
            @page { size: auto; margin: 8mm; }
            body { background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; margin: 0; padding: 0; }
            .invoice-box { border: 1.5px solid #000000 !important; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #000000; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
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
      } catch (e) {
        window.print();
      }
    }, 350);
  }

  triggerPrintInvoice(jobTitle = 'AmritMilk_Invoice') {
    this.triggerPrintElement('printable-invoice-content', jobTitle);
  }

  triggerPrintSlip(slipId = 'ThermalSlip') {
    this.triggerPrintElement('printable-thermal-slip', slipId);
  }

  numberToWords(num) {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const n = ('000000000' + Math.floor(num)).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return '';
    let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + ' Hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
    return str.trim() || 'Zero';
  }

  /* -------------------------------------------------------------
     MODALS, TOASTS & ANDROID BACK HANDLER
  ------------------------------------------------------------- */
  openModal(html) {
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    if (container && content) {
      content.innerHTML = html;
      container.classList.remove('hidden');
      if (document.body && document.body.classList) document.body.classList.add('modal-open');
      try {
        if (window.history && window.history.pushState) {
          window.history.pushState({ modalOpen: true }, '');
        }
      } catch (e) {}
    }
  }

  closeModal() {
    const container = document.getElementById('modal-container');
    if (container && !container.classList.contains('hidden')) {
      container.classList.add('hidden');
      if (document.body && document.body.classList) document.body.classList.remove('modal-open');
    }
    const content = document.getElementById('modal-content');
    if (content) content.innerHTML = '';
  }

  showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    container.innerHTML = '';
    const toast = document.createElement('div');
    const bg = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-rose-600' : 'bg-slate-900';
    toast.className = `${bg} text-white px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-bold transition-all transform duration-200 opacity-0 -translate-y-2 flex items-center justify-center space-x-2 pointer-events-auto border border-white/20`;
    toast.innerHTML = `<span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.remove('opacity-0', '-translate-y-2'), 10);
    setTimeout(() => {
      toast.classList.add('opacity-0', '-translate-y-2');
      setTimeout(() => toast.remove(), 250);
    }, 2500);
  }

  startSplashScreen() {
    const splash = document.getElementById('app-splash-screen');
    const bar = document.getElementById('splash-progress-bar');
    if (!splash) return;

    setTimeout(() => {
      if (bar) bar.style.width = '100%';
    }, 50);

    setTimeout(() => {
      splash.style.opacity = '0';
      splash.style.pointerEvents = 'none';
      setTimeout(() => {
        splash.style.display = 'none';
      }, 750);
    }, 2000);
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
try {
  if (!window.app) {
    window.app = app = new SwatMilkApp();
  } else {
    app = window.app;
  }
} catch (err) {
  console.error('[SwatMilkApp] Initialization error:', err);
}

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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.app) {
      app = window.app;
      window.app.render();
      window.app.startSplashScreen();
    }
  });
} else {
  if (window.app) {
    app = window.app;
    window.app.render();
    window.app.startSplashScreen();
  }
}