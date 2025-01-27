import dotenv from "dotenv";
dotenv.config();
import express, { Express, Request, Response } from "express";
import bodyParser from 'body-parser';
import expressListEndpoints from 'express-list-endpoints';
import Endpoints from "./endpoints";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.post("/api/powerload/readings", Endpoints.powerloadReadings);
app.get("/api/bookshelf/:userId", authenticateJWT, checkUserAuthorization, Endpoints.getBookshelfOfUser);
app.post("/api/bookshelf/:userId", authenticateJWT, checkUserAuthorization, Endpoints.addBookToUser);
app.delete("/api/bookshelf/:userId/:bookId", authenticateJWT, checkUserAuthorization, Endpoints.removeBookFromUser);
app.put("/api/bookshelf/:userId/:bookId", authenticateJWT, checkUserAuthorization, Endpoints.editBookOfUser);

app.get("/api/reviews/byuser/:userId", authenticateJWT, checkUserAuthorization, Endpoints.getReviewsOfUser);
app.post("/api/reviews/byuser/:userId", authenticateJWT, checkUserAuthorization, Endpoints.addReview);
app.delete("/api/reviews/byuser/:userId/:bookId", authenticateJWT, checkUserAuthorization, Endpoints.removeReview);
app.put("/api/reviews/byuser/:userId/:bookId", authenticateJWT, checkUserAuthorization, Endpoints.editReview);

app.get("/api/reviews/bybook/:bookId", Endpoints.getReviewsOfBook);
app.post("/api/reviews/bybook/:bookId", Endpoints.addReview);
app.delete("/api/reviews/bybook/:bookId/:userId", authenticateJWT, checkUserAuthorization, Endpoints.removeReview);
app.put("/api/reviews/bybook/:bookId/:userId", authenticateJWT, checkUserAuthorization, Endpoints.editReview);

app.post("/api/reviews", Endpoints.addReview);

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
