// MOCK order history. It stands in for a real order system: nothing here is real customer data.
// Each order is { id, userId, items } where items are catalog product ids (one entry per product bought).
// Only ids are stored: no email, address or other personal data.
export const orders = [
  { id: 'o_1001', userId: 'u_1', items: [3, 9] },
  { id: 'o_1002', userId: 'u_1', items: [14, 9, 11] },
  { id: 'o_1003', userId: 'u_1', items: [3, 12] },
  { id: 'o_2001', userId: 'u_2', items: [6, 2, 5] },
  { id: 'o_2002', userId: 'u_2', items: [6, 15, 5] },
  { id: 'o_3001', userId: 'u_3', items: [8, 7, 2] },
  { id: 'o_3002', userId: 'u_3', items: [2, 7] },
  { id: 'o_4001', userId: 'u_4', items: [4, 13, 16] },
  { id: 'o_4002', userId: 'u_4', items: [2, 4, 6] },
  { id: 'o_5001', userId: 'u_5', items: [1, 10, 3] },
  { id: 'o_5002', userId: 'u_5', items: [3, 11, 2] },
]
