// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';
import Cron from './cron';
import jwt from "jsonwebtoken";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_ACCEPTED = 203;

import jwt from "jsonwebtoken";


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

app.post("/api/advices", authenticateJWT, requireAdminAccess, async (req: Request, res: Response) => {
  res.statusCode = HTTP_ACCEPTED;
  res.end();
  Cron.enqueue('computeAdvices', {}).then(job => {
    console.log(job);
  }).catch((error) => {
    console.log(error);
  });
});

app.get("/api/advices/:userId", authenticateJWT, checkUserAuthorization, async (req: Request, res: Response) => {
  DB.getAdvicesForUser(req.params.userId).then(advices => {
    res.json(advices);
  }).catch(error => {
    res.statusCode = 500;
    res.end();
  });
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
