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
          <td colspan="7" style="padding: 18px 8px; text-align: center; color: #64748b; font-weight: 700; font-size: 10px;">
            ${this.lang === 'en' ? 'No orders found for this date (00 Orders)' : (this.lang === 'hi' ? 'इस तारीख के लिए कोई ऑर्डर नहीं मिला (00 ऑर्डर)' : 'આ તારીખ માટે કોઈ ઓર્ડર મળ્યા નથી (00 ઓર્ડર)')}
          </td>
        </tr>
      `;
    } else {
      filteredOrders.forEach((o, idx) => {
        const q = parseFloat(o.quantity) || 1;
        const r = parseFloat(o.rate) || 30;
        const amt = parseFloat(o.amount) || (q * r);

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