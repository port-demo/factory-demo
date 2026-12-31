// Fake purchase history for the one demo user, standing in for an order database.
// Product ids, keyed by user id. Nothing is read from or written to a real order system.
export const sampleHistory = {
  u_1: [
    1, // Canvas Backpack
    3, // Wireless Earbuds
    8, // Yoga Mat
    2, // Steel Water Bottle
  ],
}
