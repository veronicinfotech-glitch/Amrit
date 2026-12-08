function normalizeOrdersList(rawOrders) {
  if (!Array.isArray(rawOrders)) return [];

  const grouped = new Map();
  const alreadyStructured = [];

  rawOrders.forEach(o => {
    // If already has items array
    if (o.items && Array.isArray(o.items) && o.items.length > 0) {
      alreadyStructured.push(o);
      return;
    }

    // Determine batch key for legacy separate items
    const orderNo = String(o.order_no || '');
    let batchKey = null;
    if (orderNo.startsWith('ORD-')) {
      const parts = orderNo.split('-');
      if (parts.length >= 3) {
        // e.g. ORD-951894-257 -> ORD-951894
        batchKey = parts.slice(0, 2).join('-') + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
      } else {
        batchKey = orderNo + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
      }
    } else {
      batchKey = 'ORD_' + (o.id || Math.random()) + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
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
      baseQuantity: r.baseQuantity || r.base_quantity || 1,
      orderMultiplier: r.orderMultiplier || r.order_multiplier || 1,
      quantity: r.finalQuantity || r.final_quantity || r.quantity || 1,
      unitPrice: r.rate || 0,
      rate: r.rate || 0,
      totalPrice: r.amount || 0,
      amount: r.amount || 0,
      session: r.session || r.shift || 'morning',
      fat: r.fat || 4.5,
      snf: r.snf || 8.5
    }));

    const grandTotal = items.reduce((sum, it) => sum + (parseFloat(it.totalPrice || it.amount) || 0), 0);
    const totalQty = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0), 0);
    const paidAmt = parseFloat(primary.paidAmount || primary.paid_amount || 0);

    migratedOrders.push({
      id: primary.id,
      order_no: cleanOrderNo,
      orderId: cleanOrderNo,
      member_id: primary.member_id,
      customerId: primary.member_code || ('CUST-' + primary.member_id),
      member_code: primary.member_code,
      member_name: primary.member_name,
      customerName: primary.member_name,
      mobile: primary.mobile || '',
      village: primary.village || '',
      items: items,
      totalItems: items.length,
      totalQuantity: totalQty,
      grandTotal: grandTotal,
      amount: grandTotal,
      paidAmount: paidAmt,
      remainingBalance: Math.max(0, grandTotal - paidAmt),
      session: primary.session || primary.shift || 'morning',
      shift: primary.shift || primary.session || 'Morning',
      date: primary.date || primary.order_date || new Date().toISOString().split('T')[0],
      orderDate: primary.orderDate || primary.created_at || new Date().toISOString(),
      status: primary.status || 'pending',
      is_archived: !!primary.is_archived,
      created_at: primary.created_at || new Date().toISOString()
    });
  });

  return [...alreadyStructured, ...migratedOrders];
}

// Test with 12 items simulating screenshot
const sample14Orders = [];
for (let i = 1; i <= 12; i++) {
  sample14Orders.push({
    id: 1000 + i,
    order_no: `ORD-951894-${100 + i}`,
    member_id: 5,
    member_code: 'CUST-0005',
    member_name: 'હરસિદ્ધિ',
    product_id: i,
    product_name: `Product ${i}`,
    quantity: 24,
    rate: 29,
    amount: 696,
    date: '2026-10-31',
    session: 'morning'
  });
}
sample14Orders.push({
  id: 2001,
  order_no: 'ORD-951891-781',
  member_id: 5,
  member_code: 'CUST-0005',
  member_name: 'હરસિદ્ધિ',
  product_id: 1,
  product_name: 'TAAZA 500X24 ML',
  quantity: 48,
  rate: 29,
  amount: 58,
  date: '2026-10-31',
  session: 'morning'
});
sample14Orders.push({
  id: 2002,
  order_no: 'ORD-677563-388',
  member_id: 1,
  member_code: 'CUST-0001',
  member_name: 'ચામુંડા',
  product_id: 1,
  product_name: 'TAAZA 500X24 ML',
  quantity: 48,
  rate: 29,
  amount: 58,
  date: '2026-10-31',
  session: 'morning'
});

console.log('Original count:', sample14Orders.length);
const normalized = normalizeOrdersList(sample14Orders);
console.log('Normalized count:', normalized.length);
normalized.forEach(o => {
  console.log(`Order: ${o.order_no} | Customer: ${o.member_name} (${o.member_code}) | Items: ${o.items.length} | Grand Total: ₹${o.grandTotal}`);
});
