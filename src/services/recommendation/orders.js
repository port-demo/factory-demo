// Past orders keyed by user id. They stand in for an order database.
// An order holds only its date and the product ids in it: no email, address or other personal data.
export const seedOrders = {
  u_1: [
    { date: '2025-10-12', productIds: [5, 15] }, // Notebook 3-Pack, Sticker Pack
    { date: '2025-12-02', productIds: [5, 4] }, // Notebook 3-Pack, Desk Lamp
  ],
  u_2: [{ date: '2025-11-20', productIds: [6, 3, 11] }],
  u_3: [{ date: '2025-12-09', productIds: [3, 2, 5] }],
}
