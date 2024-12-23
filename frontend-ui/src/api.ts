export default {
  books: (process.env.BOOKS_API_ENDPOINT||"http://localhost:3000"),
  users: (process.env.USERS_API_ENDPOINT||"http://localhost:3001"),
  readings: (process.env.READINGS_API_ENDPOINT||"http://localhost:3002"),
  advices: (process.env.ADVICES_API_ENDPOINT||"http://localhost:3003"),
};
