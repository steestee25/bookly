// src/index.ts
import dotenv from "dotenv";
dotenv.config();
import express, { Express, Request, Response } from "express";
import bodyParser from 'body-parser';
import DB from "./db";
import OL from "./open_library";
import expressListEndpoints from 'express-list-endpoints';
import {StatusCodes} from 'http-status-codes';
import security from './security';

const app: Express = express();
const cors = require('cors');
app.use(cors());
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.get("/api/powerload/books", security.Middleware.authenticateJWT, security.Middleware.requireApiAccess, async (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books", [], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/authors", async (req: Request, res: Response) => {
  const tables = [];
  const where_clauses = [];
  const name = req.query['name']
  const book_id = req.query['book_id'];
  const isbn = req.query['isbn'];
  const topic_id = req.query['topic_id'];
  
  if(name) where_clauses.push(`authors.name = '${name}'`);
  if(book_id) {
    tables.push(['books', 'authors.id = books.author']);
    where_clauses.push(`books.id = '${book_id}'`);
  }
  if(isbn) {
    if(!tables.some(([table_name]) => table_name === 'books')) tables.push(['books', 'authors.id = books.author']);
    tables.push(['isbns', 'books.id = isbns.book']);
    where_clauses.push(`isbns.isbn = '${isbn}'`);
  }
  if(topic_id) {
    if(!tables.some(([table_name]) => table_name === 'books')) tables.push(['books', 'authors.id = books.author']);
    tables.push(['book_topics', 'books.id = book_topics.book_id']);
    where_clauses.push(`book_topics.topic_id = ${topic_id}`);
  }
  
  const query = 'SELECT DISTINCT authors.* FROM authors'
              + tables.map(([table_name, table_inner_join_on]) => ` INNER JOIN ${table_name} ON ${table_inner_join_on}`).join('')
              + (where_clauses.length !== 0 ? ' WHERE ' + where_clauses.join(' AND ') : '');

  //console.log(query);

  DB.pool.query(query, [], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/authors/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM authors WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      if (results.rowCount == 0) {
        res.statusCode = StatusCodes.NOT_FOUND;
        res.end();
      } else {
        res.json(results.rows[0]);
      }
    }
  });
});

app.get("/api/books", async (req: Request, res: Response) => {
  const tables = [];
  const where_clauses = [];

  const title = req.query['title']
  const author_id = req.query['author_id'];
  const isbn = req.query['isbn'];
  const topic_id = req.query['topic_id'];
  const q = req.query['q'];

  if(title) where_clauses.push(`books.title = '${title}'`);
  if(author_id) {
    tables.push(['authors', 'books.author = authors.id']);
    where_clauses.push(`authors.id = '${author_id}'`);
  }
  if(isbn) {
    tables.push(['isbns', 'books.id = isbns.book']);
    where_clauses.push(`isbns.isbn = '${isbn}'`);
  }
  if(topic_id) {
    tables.push(['book_topics', 'books.id = book_topics.book_id']);
    where_clauses.push(`book_topics.topic_id = ${topic_id}`);
  }
  if (q) {
    where_clauses.push(`books.title LIKE '%${q}%'`);
  }
  
  const query = 'SELECT DISTINCT books.* FROM books'
              + tables.map(([table_name, table_inner_join_on]) => ` INNER JOIN ${table_name} ON ${table_inner_join_on}`).join('')
              + (where_clauses.length !== 0 ? ' WHERE ' + where_clauses.join(' AND ') : '');


  DB.pool.query(query, [], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});
            
app.get("/api/book/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      if (results.rowCount == 0) {
        res.statusCode = StatusCodes.NOT_FOUND;
        res.end();
      } else {
        res.json(results.rows[0]);
      }
    }
  });
});

app.post("/api/books", security.Middleware.authenticateJWT, async (req: Request, res: Response) => {
  const workID = req.body.id;
  DB.pool.query("SELECT * FROM books WHERE id=$1", [workID], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      console.log(error);
      res.end();
    } else {
      if (results.rowCount == 0) {
        OL.get_work(workID).then(work => {
          OL.get_editions(workID).then(editions => {
            if (work.coverId == "" && editions.covers.length > 0) {
              work.coverId = editions.covers[0];
            }
            DB.ensure_author_exist(work.author)
            .then(() => DB.insert_book_into_db(work))
            .then(() => DB.insert_isbns_into_db(work.id, editions))
            .then(() => DB.insert_topics_into_db(work.topics))
            .then(() => DB.insert_links_book_topic_into_db(work.id, work.topics))
            .then(() => res.json(work));
          });
        });
      } else {
        res.json(results.rows[0]);
      }
    }
  });
});

app.get("/api/search", (req: Request, res: Response) => {
  OL.search({
    'title': req.query['title'] as String,
    'author': req.query['author'] as String,
    'isbn': req.query['isbn'] as String,
    'q': req.query['q'] as String,
  }).then(works => {
    res.json(works);
  });
}); 

app.get("/api/topics", (req: Request, res: Response) => {
  const where_clauses = [];
  const name = req.query['name']
  if(name) where_clauses.push(`topics.name ILIKE '%${name}%'`);
  const query = 'SELECT topics.* FROM topics' + (where_clauses.length !== 0 ? ' WHERE ' + where_clauses[0] : '');
  DB.pool.query(query, [], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/topic/:topicId", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM topics WHERE id=$1", [req.params.topicId], (error, results) => {
    if (error) {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/covers/:coverId", async (req: Request, res: Response) => {
  OL.get_cover(Number.parseInt(req.params.coverId)).then(blob => {
    res.type(blob.type)
    blob.arrayBuffer().then((buf) => {
      res.send(Buffer.from(buf));
    }).catch(err => {
      res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
      res.end();
      console.log(err);
    });
  }).catch(err => {
    res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
    res.end();
    console.log(err);
  });
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
