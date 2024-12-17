

pool.query('SELECT * FROM users ORDER BY id ASC', (error, results) => {
  if (error) {
    throw error;
  }
  console.log(results.rows);
})
