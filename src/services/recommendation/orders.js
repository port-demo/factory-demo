// Seed past orders, standing in for an order database. Lines are { productId, qty }.
// Keyed by user id. No names, emails or addresses are stored here.
// u_1 is the signed-in shop user; the other ids are anonymous shoppers whose orders feed popularity.
const seedOrders = {
  u_1: [
    [{ productId: 3, qty: 1 }, { productId: 2, qty: 1 }], // Wireless Earbuds, Steel Water Bottle
    [{ productId: 4, qty: 1 }],                           // Desk Lamp
  ],
  u_2: [
    [{ productId: 15, qty: 3 }, { productId: 5, qty: 1 }], // Sticker Pack, Notebook 3-Pack
    [{ productId: 9, qty: 2 }, { productId: 14, qty: 1 }], // Phone Stand, Mechanical Keyboard
  ],
  u_3: [
    [{ productId: 2, qty: 2 }, { productId: 12, qty: 1 }], // Steel Water Bottle, Beanie Hat
    [{ productId: 3, qty: 1 }, { productId: 11, qty: 1 }], // Wireless Earbuds, Bluetooth Speaker
  ],
}

const flatten = (orders) => orders.flat()

// One user's past order lines.
export const orderLinesFor = (userId) => flatten(seedOrders[userId] ?? [])

// Every seed order line, across all users.
export const allOrderLines = () => Object.values(seedOrders).flatMap(flatten)
