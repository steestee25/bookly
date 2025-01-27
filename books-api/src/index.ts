// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import OL from "./open_library";
import expressListEndpoints from 'express-list-endpoints';
import Cache from "./cache";
import jwt from "jsonwebtoken";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_NOT_FOUND = 404;
const HTTP_INTERNAL_SERVER_ERROR = 500;

// API-to-API Token (5 minutes)
const generateApiJwt = (): string => {
  const payload = { 
    type: 'api'
  };
  const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';
  const options = { expiresIn: '5m' };
  return jwt.sign(payload, secretKey, options);
};

// Middleware per proteggere endpoint con JWT
const authenticateJWT = (req: Request, res: Response, next: Function): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ message: "Authorization header missing" });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';

  jwt.verify(token, secretKey, (err, decoded: any) => {
    if (err) {
      res.status(401).json({ message: "Invalid or expired token" });
      return;
    }

    switch(decoded.type) {
      case 'user':
        req.user = {
          username: decoded.username,
          admin: decoded.admin
        };
        break;
      case 'api':
        req.isApiToken = true;
        break;
      default:
        res.status(401).json({ message: "Unauthorized token type" });
        return;
    }

    next();
  });
};


// Middleware per verificare l'autorizzazione dell'utente
const checkUserAuthorization = (req: Request, res: Response, next: Function): void => {
  if (req.isApiToken) {
    next();
    return;
  }

  const requestingUser = (req.user as { username: string }).username;
  const requestedUserId = req.params.userid;

  if (requestingUser !== requestedUserId && !(req.user as { admin: boolean }).admin) {
    res.status(403).json({ message: "Unauthorized access" });
    return;
  }

  next();
};

// Middleware per verificare se l'utente è un amministratore
const requireAdminAccess = (req: Request, res: Response, next: Function): void => {
  if (req.isApiToken) {
    // API tokens can proceed
    next();
    return;
  }

  if (!(req.user as { admin: boolean }).admin) {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  next();
};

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
  const tables = [];
  const where_clauses = [];

  const title = req.query['title']
  const author_id = req.query['author_id'];
  const isbn = req.query['isbn'];
  const topic_id = req.query['topic_id'];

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
  
  const query = 'SELECT DISTINCT books.* FROM books'
              + tables.map(([table_name, table_inner_join_on]) => ` INNER JOIN ${table_name} ON ${table_inner_join_on}`).join('')
              + (where_clauses.length !== 0 ? ' WHERE ' + where_clauses.join(' AND ') : '');


  DB.pool.query(query, [], (error, results) => {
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

app.get("/api/topics", (req: Request, res: Response) => {
  const where_clauses = [];
  const name = req.query['name']
  if(name) where_clauses.push(`topics.name ILIKE '%${name}%'`);
  const query = 'SELECT topics.* FROM topics' + (where_clauses.length !== 0 ? ' WHERE ' + where_clauses[0] : '');
  DB.pool.query(query, [], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    } else {
      res.json(results.rows);
    }
  });
});

app.get("/api/topic/:topicId", (req: Request, res: Response) => {
  DB.pool.query("SELECT * FROM topics WHERE id=$1", [req.params.topicId], (error, results) => {
    if (error) {
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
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
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
      console.log(err);
    });
  }).catch(err => {
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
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
