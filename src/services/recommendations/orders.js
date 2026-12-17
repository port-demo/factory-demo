// Mock past purchases, keyed by user id. Each order is a list of product ids, nothing else.
// Stands in for an order database. Also the source of popularity (how often a product was bought).
export const ordersByUser = {
  u_1: [
    [3, 2], // Wireless Earbuds, Steel Water Bottle
    [7, 8, 2], // Running Socks, Yoga Mat, Steel Water Bottle
  ],
  u_2: [
    [3, 11, 9],
    [14, 9, 3],
  ],
  u_3: [
    [2, 8, 12],
    [3, 13],
  ],
}
