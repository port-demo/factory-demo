// The one permanent user. No login: this profile is always signed in.
export const user = {
  id: 'u_1',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  address: '42 Market St, Springfield',
  // Saved shopping preferences. Not PII. Seed data: there is no edit screen yet.
  preferences: {
    categories: ['Audio', 'Tech'],
  },
}
