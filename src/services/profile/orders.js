// Past orders, by user id. There is no checkout yet, so these hardcoded orders stand in for an
// order database. Lines hold product ids and quantities only, nothing personal.
export const orders = {
  u_1: [
    { id: 'o_101', lines: [{ productId: 3, qty: 1 }, { productId: 6, qty: 2 }] }, // Earbuds, Mugs
    { id: 'o_102', lines: [{ productId: 2, qty: 1 }, { productId: 15, qty: 1 }] }, // Bottle, Stickers
  ],
  // Other shoppers. Only used for the shop-wide order counts, never shown.
  u_2: [{ id: 'o_201', lines: [{ productId: 11, qty: 2 }, { productId: 14, qty: 1 }, { productId: 6, qty: 1 }] }],
  u_3: [{ id: 'o_301', lines: [{ productId: 11, qty: 1 }, { productId: 9, qty: 1 }, { productId: 3, qty: 1 }] }],
}
