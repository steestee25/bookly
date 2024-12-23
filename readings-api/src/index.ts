// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
import expressListEndpoints from 'express-list-endpoints';

dotenv.config();

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
