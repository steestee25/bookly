// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import OL from "./open_library";
import expressListEndpoints from 'express-list-endpoints';

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_NOT_FOUND = 404;
const HTTP_INTERNAL_SERVER_ERROR = 500;

app.get("/api/powerload/books", async (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books", [], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/authors", async (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM authors", [], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/author/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM authors WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      if (results.rowCount == 0) {
        res.statusCode = HTTP_NOT_FOUND;
        res.end();
      } else {
        res.json(results.rows[0]);
      }
    }
  });
});

app.get("/api/books", async (req: Request, res: Response) => {
  let query = 'SELECT books.* FROM books';
  let where_clause = '';

  const title = req.query['title']
  const author_id = req.query['author_id'];
  const isbn = req.query['isbn'];
  const topic_id = req.query['topic_id'];

  if(title) {
    where_clause += ` WHERE books.title = '${title}'`;
  }
  if(author_id) {
    query += ` INNER JOIN (SELECT * FROM authors WHERE authors.id = '${author_id}') AS a ON books.author = a.id`;
  }
  if(isbn) {
    query += ` INNER JOIN (SELECT * FROM isbns WHERE isbns.isbn = '${isbn}') AS i ON books.id = i.book`; 
  }
  if(topic_id) {
    query += ` INNER JOIN (SELECT * FROM book_topics WHERE book_topics.topic_id = ${topic_id}) AS bt ON books.id = bt.book_id`;
  }

  console.log(query + where_clause + ';');
  DB.pool.query(query + where_clause + ';', [], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/book/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      if (results.rowCount == 0) {
        res.statusCode = HTTP_NOT_FOUND;
        res.end();
      } else {
        res.json(results.rows[0]);
      }
    }
  });
});

app.post("/api/books", async (req: Request, res: Response) => {
  const workID = req.body.id;
  DB.pool.query("SELECT * FROM books WHERE id=$1", [workID], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      if (results.rowCount == 0) {
        OL.get_work(workID).then(work => {
          OL.get_editions(workID).then(editions => {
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
  }).then(works => res.json(works));
}); 

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
