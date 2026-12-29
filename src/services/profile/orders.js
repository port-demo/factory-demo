// Seeded past orders, keyed by user id. They stand in for an order database.
// An order holds product ids and quantities only: no names, no addresses, no prices.
const seedOrders = {
  u_1: [
    { id: 'o_1001', lines: [{ productId: 3, qty: 1 }, { productId: 9, qty: 1 }] }, // Wireless Earbuds, Phone Stand
    { id: 'o_1002', lines: [{ productId: 2, qty: 1 }, { productId: 15, qty: 2 }] }, // Steel Water Bottle, Sticker Pack
  ],
}

export const ordersFor = (userId) => structuredClone(seedOrders[userId] ?? [])
