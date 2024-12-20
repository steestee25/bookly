// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
import DB from "./db";
import OL from "./open_library";
import expressListEndpoints from 'express-list-endpoints';

dotenv.config();

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.get("/api/authors", async (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM authors", [], (error, results) => {
    if (error) {
      throw error;
    }
    res.json(results.rows);
  });
});

app.get("/api/author/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM authors WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      throw error;
    }
    res.json(results.rows);
  });
});

app.get("/api/books", async (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books", [], (error, results) => {
    if (error) {
      throw error;
    }
    res.json(results.rows);
  });
});

app.get("/api/book/:id", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM books WHERE id=$1", [req.params.id], (error, results) => {
    if (error) {
      throw error;
    }
    res.json(results.rows);
  });
});

app.post("/api/books", async (req: Request, res: Response) => {
  const workID = req.body.id;
  OL.get_work(workID).then(work => {
    OL.get_editions(workID).then(editions => {
      DB.ensure_author_exist(work.author)
      .then(() => DB.insert_book_into_db(work))
      .then(() => DB.insert_isbns_into_db(work.id, editions))
      .then(() => res.json(work));
    });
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
