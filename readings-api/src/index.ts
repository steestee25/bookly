import dotenv from "dotenv";
dotenv.config();
import express, { Express, Request, Response } from "express";
import bodyParser from 'body-parser';
import expressListEndpoints from 'express-list-endpoints';
import Endpoints from "./endpoints";
import security from './security';

const app: Express = express();
const cors = require('cors');
app.use(cors());
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.post("/api/powerload/readings", security.Middleware.authenticateJWT, security.Middleware.requireApiAccess, Endpoints.powerloadReadings);

app.get("/api/bookshelf/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.getBookshelfOfUser);
app.post("/api/bookshelf/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.addBookToUser);
app.get("/api/bookshelf/:userId/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.getReadingOfUser);
app.delete("/api/bookshelf/:userId/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.removeBookFromUser);
app.put("/api/bookshelf/:userId/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.editBookOfUser);

app.get("/api/reviews/byuser/:userId", security.Middleware.authenticateJWT, Endpoints.getReviewsOfUser);
app.post("/api/reviews/byuser/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.addReview);
app.delete("/api/reviews/byuser/:userId/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.removeReview);
app.put("/api/reviews/byuser/:userId/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.editReview);

app.get("/api/reviews/bybook/:bookId", security.Middleware.authenticateJWT, Endpoints.getReviewsOfBook);
app.post("/api/reviews/bybook/:bookId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsBodyOrAdmin, Endpoints.addReview);
app.delete("/api/reviews/bybook/:bookId/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.removeReview);
app.put("/api/reviews/bybook/:bookId/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, Endpoints.editReview);

app.post("/api/reviews", security.Middleware.authenticateJWT, security.Middleware.sameUserAsBodyOrAdmin, Endpoints.addReview);

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
