import {Pool} from "pg";
export interface Advice {
  userId: String,
  bookId: String,
  score: Number
};
export interface UserBook {
  userId: String,
  bookId: String,
  read: Boolean,
  starred: Boolean
};
export class DB {
  advices_pool: Pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOSTNAME,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: Number.parseInt(process.env.POSTGRES_PORT||"5432"),
  });

  getAdvicesForUser(userId: String): Promise<Advice[]> {
    return new Promise((acc, rej) => {
      this.advices_pool.query("SELECT * FROM advices WHERE userId=$1", [userId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc(results.rows);
        }
      });
    });
  }
};

export default new DB();
