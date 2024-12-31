// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';
import Jobs from "./jobs";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
const HTTP_INTERNAL_SERVER_ERROR = 500;

app.post("/api/powerload/readings", async (req: Request, res: Response) => {
  Jobs.powerloadReadings(req.body).then((readings) => {
    res.json(readings);
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.get("/api/bookshelf/:userId", async (req: Request, res: Response) => {
  DB.getBookshelfOfUser(req.params.userId).then(books => {
    res.json(books);
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.post("/api/bookshelf/:userId", async (req: Request, res: Response) => {
  let userBook = req.body;
  userBook.userId = req.params.userId;
  console.log(userBook);
  if (DB.validateUserBook(userBook)) {
    DB.addBookToBookshelfOfUser(userBook).then(() => {
      res.statusCode = HTTP_CREATED;
      res.json(userBook);
    }).catch(error => {
      console.log(error);
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    });
  } else {
    res.statusCode = HTTP_BAD_REQUEST;
    res.end();
  }
});

app.delete("/api/bookshelf/:userId/:bookId", async (req: Request, res: Response) => {
  DB.removeBookFromBookshelfOfUser(req.params.userId, req.params.bookId).then(() => {
    res.end();
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.get("/api/reviews/byuser/:userId", async (req: Request, res: Response) => {
  DB.getReviewsOfUser(req.params.userId).then(books => {
    res.json(books);
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.post("/api/reviews/byuser/:userId", async (req: Request, res: Response) => {
  let review = req.body;
  review.userId = req.params.userId;
  if (DB.validateReview(review)) {
    DB.addBookReviewFromUser(review).then(() => {
      res.statusCode = HTTP_CREATED;
      res.json(review);
    }).catch(error => {
      console.log(error);
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    });
  } else {
    res.statusCode = HTTP_BAD_REQUEST;
    res.end();
  }
});

app.delete("/api/reviews/byuser/:userId/:bookId", async (req: Request, res: Response) => {
  DB.removeBookReviewFromUser(req.params.userId, req.params.bookId).then(() => {
    res.end();
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.get("/api/reviews/bybook/:bookId", async (req: Request, res: Response) => {
  DB.getReviewsOfBook(req.params.bookId).then(books => {
    res.json(books);
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.post("/api/reviews/bybook/:bookId", async (req: Request, res: Response) => {
  let review = req.body;
  review.bookId = req.params.bookId;
  if (DB.validateReview(review)) {
    DB.addBookReviewFromUser(review).then(() => {
      res.statusCode = HTTP_CREATED;
      res.json(review);
    }).catch(error => {
      console.log(error);
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    });
  } else {
    res.statusCode = HTTP_BAD_REQUEST;
    res.end();
  }
});

app.delete("/api/reviews/bybook/:bookId/:userId", async (req: Request, res: Response) => {
  DB.removeBookReviewFromUser(req.params.userId, req.params.bookId).then(() => {
    res.end();
  }).catch(error => {
    console.log(error);
    res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
    res.end();
  });
});

app.post("/api/reviews", async (req: Request, res: Response) => {
  let review = req.body;
  if (DB.validateReview(review)) {
    DB.addBookReviewFromUser(review).then(() => {
      res.statusCode = HTTP_CREATED;
      res.json(review);
    }).catch(error => {
      console.log(error);
      res.statusCode = HTTP_INTERNAL_SERVER_ERROR;
      res.end();
    });
  } else {
    res.statusCode = HTTP_BAD_REQUEST;
    res.end();
  }
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
