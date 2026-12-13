// The one permanent user. No login: this profile is always signed in.
export const user = {
  id: 'u_1',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  address: '42 Market St, Springfield',
}

// Saved shopping preferences. Kept apart from the contact details above so that
// personalization can read these without ever touching the email or address.
export const preferences = {
  categories: ['Tech'],
}
