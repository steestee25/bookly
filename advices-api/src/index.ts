// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';
import Cron from './cron';

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_ACCEPTED = 203;

app.post("/api/advices", async (req: Request, res: Response) => {
  res.statusCode = HTTP_ACCEPTED;
  res.end();
  Cron.enqueue('computeAdvices', {}).then(job => {
    console.log(job);
  }).catch((error) => {
    console.log(error);
  });
});

app.get("/api/advices/:userId", async (req: Request, res: Response) => {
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
