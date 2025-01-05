// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import expressListEndpoints from 'express-list-endpoints';
import Endpoints from "./endpoints";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
const HTTP_INTERNAL_SERVER_ERROR = 500;

app.post("/api/powerload/readings", Endpoints.powerloadReadings);
app.get("/api/bookshelf/:userId", Endpoints.getBookshelfOfUser);
app.post("/api/bookshelf/:userId", Endpoints.addBookToUser);
app.delete("/api/bookshelf/:userId/:bookId", Endpoints.removeBookFromUser);
app.put("/api/bookshelf/:userId/:bookId", Endpoints.editBookOfUser);

app.get("/api/reviews/byuser/:userId", Endpoints.getReviewsOfUser);
app.post("/api/reviews/byuser/:userId", Endpoints.addReview);
app.delete("/api/reviews/byuser/:userId/:bookId", Endpoints.removeReview);
app.put("/api/reviews/byuser/:userId/:bookId", Endpoints.editReview);

app.get("/api/reviews/bybook/:bookId", Endpoints.getReviewsOfBook);
app.post("/api/reviews/bybook/:bookId", Endpoints.addReview);
app.delete("/api/reviews/bybook/:bookId/:userId", Endpoints.removeReview);
app.put("/api/reviews/bybook/:bookId/:userId", Endpoints.editReview);

app.post("/api/reviews", Endpoints.addReview);

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
