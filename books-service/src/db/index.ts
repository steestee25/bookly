import {Pool} from "pg";
const pool = new Pool({
  user: 'ccsbe',
  host: 'localhost',
  database: 'books',
  password: 'ccsbe',
  port: 5432,
})

export default pool;
