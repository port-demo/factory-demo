// Seeded past orders, standing in for an order database. Keyed by user id.
// Orders hold product ids and quantities only: no names, emails or addresses.
export const seedOrders = {
  u_1: [
    { id: 'o_1001', lines: [{ productId: 6, qty: 1 }, { productId: 5, qty: 2 }, { productId: 15, qty: 1 }] }, // Mug, Notebooks, Stickers
    { id: 'o_1002', lines: [{ productId: 6, qty: 1 }, { productId: 2, qty: 1 }, { productId: 5, qty: 1 }] }, // Mug, Bottle, Notebook
    { id: 'o_1003', lines: [{ productId: 3, qty: 1 }, { productId: 9, qty: 1 }] }, // Earbuds, Phone Stand
  ],
  u_2: [
    { id: 'o_2001', lines: [{ productId: 3, qty: 1 }, { productId: 11, qty: 1 }] }, // Earbuds, Speaker
    { id: 'o_2002', lines: [{ productId: 3, qty: 2 }, { productId: 14, qty: 1 }] }, // Earbuds, Keyboard
    { id: 'o_2003', lines: [{ productId: 5, qty: 1 }, { productId: 15, qty: 2 }] }, // Notebook, Stickers
  ],
}
