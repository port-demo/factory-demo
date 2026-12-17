// Static popularity score per product id (higher = more popular). A stand-in for real sales data.
// Products missing from this table score 0.
export const POPULARITY = {
  3: 95, // Wireless Earbuds
  2: 90, // Steel Water Bottle
  6: 85, // Ceramic Mug
  1: 80, // Canvas Backpack
  14: 75, // Mechanical Keyboard
  11: 70, // Bluetooth Speaker
  4: 65, // Desk Lamp
  9: 60, // Phone Stand
  8: 55, // Yoga Mat
  5: 50, // Notebook 3-Pack
  10: 45, // Sunglasses
  12: 40, // Beanie Hat
  16: 35, // Throw Blanket
  13: 30, // Plant Pot
  7: 25, // Running Socks
  15: 20, // Sticker Pack
}

export const popularity = (productId) => POPULARITY[productId] ?? 0
