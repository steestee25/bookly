import {Pool} from "pg";
import OL, {OLBook, OLEditions} from "../open_library";
import format from 'pg-format';
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOSTNAME,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT ? parseInt(process.env.POSTGRES_PORT, 10) : undefined
});
export default {
  pool: pool,
  ensure_author_exist: (authorID: String): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("SELECT * FROM authors WHERE id=$1", [authorID], (error, results) => {
        if (error) {
          rej(error);
        } else {
          if (results.rowCount == 0) {
            OL.get_author(authorID).then(author => {
              pool.query("INSERT INTO authors (id, name) VALUES ($1, $2)", [author.id, author.name], (error, results) => {
                if (error) {
                  rej(error);
                } else {
                  acc();
                }
              });
            });
          } else {
            acc();
          }
        }
      });
    });
  },

  insert_book_into_db: (work: OLBook): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("INSERT INTO books (id, title, author, cover_id) VALUES ($1, $2, $3, $4)", [work.id, work.title, work.author, work.cover_id], (error, results) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },

  insert_isbns_into_db: (workID: String, editions: OLEditions): Promise<void> => {
    return new Promise((acc, rej) => {
      let values: [String, String][] = [];
      editions.isbns.map(isbn => {
        values.push([isbn, workID]);
      });
      if (values.length > 0) {
        pool.query(format("INSERT INTO isbns (isbn, book) VALUES %L", values), [], (error, results) => {
          if (error) {
            rej(error);
          } else {
            acc();
          }
        });
      } else {
        acc();
      }
    });
  }
};
