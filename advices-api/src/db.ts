import {Pool} from "pg";
import format from "pg-format";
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
  pool: Pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOSTNAME,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: Number.parseInt(process.env.POSTGRES_PORT||"5432"),
  });

  getAdvicesForUser(userId: String): Promise<Advice[]> {
    return new Promise((acc, rej) => {
      this.pool.query("SELECT * FROM advices WHERE userId=$1", [userId], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc(results.rows);
        }
      });
    });
  }
  deleteAllAdvicesForUsers(userIds: String[]): Promise<void> {
    return new Promise((acc, rej) => {
      this.pool.query(format("DELETE FROM advices WHERE userId IN (%L)", userIds), [], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  };
  insertAdvices(advices: Advice[]): Promise<void> {
    const values = advices.map(advice => [advice.userId, advice.bookId, advice.score]);
    return new Promise((acc, rej) => {
      this.pool.query(format("INSERT INTO advices (userId, bookId, score) VALUES %L", values), [], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  }
};

export default new DB();
