// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import expressListEndpoints from 'express-list-endpoints';
import Endpoints from "./endpoints";
import jwt from "jsonwebtoken";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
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
