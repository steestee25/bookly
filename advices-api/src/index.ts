import dotenv from "dotenv";
dotenv.config();
import express, { Express, Request, Response } from "express";
import bodyParser from 'body-parser';
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';
import Cron from './cron';
import {StatusCodes} from 'http-status-codes';
import security from './security';

const app: Express = express();
const cors = require('cors');
app.use(cors());
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.post("/api/advices", security.Middleware.authenticateJWT, security.Middleware.requireAdminAccess, async (req: Request, res: Response) => {
  res.statusCode = StatusCodes.ACCEPTED;
  res.end();
  Cron.enqueue('computeAdvices', {}).then(job => {
    console.log(job);
  }).catch((error) => {
    console.log(error);
  });
});

app.get("/api/advices/:userId", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, async (req: Request, res: Response) => {
  DB.getAdvicesForUser(req.params.userId).then(advices => {
    res.json(advices);
  }).catch(error => {
    res.statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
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
