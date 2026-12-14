// The one permanent user. No login: this profile is always signed in.
export const user = {
  id: 'u_1',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  address: '42 Market St, Springfield',
}

// Product ids each user has bought before. Seed data standing in for an orders database.
export const purchaseHistory = {
  u_1: [3, 2, 12], // Wireless Earbuds, Steel Water Bottle, Beanie Hat
}
