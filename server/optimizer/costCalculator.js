// converting rupees to cents (to avoid rounding errors)
function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

// converting cents back to rupees
function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

// calculating delivery fee for a supplier from their total items
function getDeliveryFeeCents(itemsTotalCents, quotation) {

  // no items
  if (itemsTotalCents === 0) return 0;

  // when free delivery
  if (quotation.free_delivery_over != null) {
    const freeLimitCents = toCents(quotation.free_delivery_over);
    if (itemsTotalCents >= freeLimitCents) {
      return 0;
    }
  }

  // when not free delivery
  return toCents(quotation.delivery_fee || 0);
}

// calculating the total cost of an order plan
function calculateOrderCost(assignments, quotations) {
  const supplierTotals = {};

  // adding up costs of items for each supplier
  for (const item of assignments) {
    const lineCents = Math.round(Number(item.quantity) * toCents(item.unit_price));
    const id = item.supplier_id;

    if (!supplierTotals[id]) {
      supplierTotals[id] = 0;
    }
    supplierTotals[id] += lineCents;
  }

  let totalItemsCents = 0;
  let totalDeliveryCents = 0;
  const bySupplier = [];
  const violations = [];

  // calculating delivery fee and checking minimum order for each supplier
  for (const supplierId in supplierTotals) {
    const itemsCents = supplierTotals[supplierId];
    const quote = quotations[supplierId];

    if (!quote) {
      throw new Error(`Missing quotation for supplier ${supplierId}`);
    }

    const deliveryCents = getDeliveryFeeCents(itemsCents, quote);
    const minOrderCents = toCents(quote.min_order_value || 0);
    const meetsMinOrder = itemsCents >= minOrderCents;

    if (!meetsMinOrder) {
      violations.push({
        supplier_id: Number(supplierId),
        items_total: fromCents(itemsCents),
        min_order_value: fromCents(minOrderCents),
      });
    }

    totalItemsCents += itemsCents;
    totalDeliveryCents += deliveryCents;

    bySupplier.push({
      supplier_id: Number(supplierId),
      items_total: fromCents(itemsCents),
      delivery_fee: fromCents(deliveryCents),
      total: fromCents(itemsCents + deliveryCents),
      min_order_met: meetsMinOrder,
    });
  }

  return {
    items_cost: fromCents(totalItemsCents),
    delivery_cost: fromCents(totalDeliveryCents),
    total_cost: fromCents(totalItemsCents + totalDeliveryCents),
    valid: violations.length === 0,
    violations,
    by_supplier: bySupplier,
  };
}

module.exports = {
  toCents,
  fromCents,
  getDeliveryFeeCents,
  calculateOrderCost,
};