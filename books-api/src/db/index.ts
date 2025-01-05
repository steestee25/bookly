import {Pool} from "pg";
import camelCase from 'lodash.camelcase';
import OL, {OLBook, OLEditions} from "../open_library";
import format from 'pg-format';
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOSTNAME,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT ? parseInt(process.env.POSTGRES_PORT, 10) : undefined
});
pool.on('connect', (client: any) => {
  client.connection.on('rowDescription', (msg: any) => {
    for (const field of msg.fields) {
      field.name = camelCase(field.name);
    }
    client.activeQuery.handleRowDescription(msg);
  })
})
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
  },
  
  //Funzione che consente di aggiungere i topic nella tabella topics
  insert_topics_into_db: (topics: String[]): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query('SELECT name FROM topics', async (error, results) => {
        if(error) rej(error);
        const dbTopics = results.rows.map(e => e.name);
        const newTopics = topics.filter(topic => !dbTopics.some(res => res === topic));

        const handleNewTopic = (newTopic: String): Promise<void> => new Promise((acc, rej) => {
          pool.query('INSERT INTO topics (name) VALUES ($1)', [newTopic], (error, results) => {
            if(error) rej(error);
            acc();
          });
        });

        if(newTopics.length !== 0) {
          await Promise.all(newTopics.map(handleNewTopic));
        }
        acc();
      });
    });
  },

  insert_links_book_topic_into_db: (workID: String, topics: String[]): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query('SELECT id FROM topics WHERE name = ANY($1)', [topics], async (error, results) => {
        if(error) rej(error);
        const topicsIDs = results.rows.map(e => e.id);

        const handleBookTopicIDs = (workID: String, topicID: number): Promise<void> => new Promise((acc, rej) => {
          pool.query('INSERT INTO book_topics (book_id, topic_id) VALUES ($1, $2)', [workID, topicID], (error, results) => {
            if(error) rej(error);
            acc();
          });
        });

        if(topics.length !== 0) {
          await Promise.all(topicsIDs.map(topicID => handleBookTopicIDs(workID, topicID)));
        }
        acc();
      });
    });
  }
};
