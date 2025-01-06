// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import expressListEndpoints from 'express-list-endpoints';
import StatusCodes from 'http-status-codes';
import Cache from "./cache";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

app.get("/api/cache/:format/:encoded_url", async (req: Request, res: Response) => {
  const format = req.params.format;
  const encoded_url = req.params.encoded_url;
  const decoded_url = Buffer.from(encoded_url, 'base64').toString('ascii');
  if (URL.canParse(decoded_url)) {
    Cache.cache_file_request(encoded_url, decoded_url, format).then((filepath: string) => {
      res.sendFile(filepath);
    }).catch(error => {
      console.log(error);
      res.status(StatusCodes.INTERNAL_SERVER_ERROR);
      res.end();
    });
  } else {
    res.status(StatusCodes.BAD_REQUEST);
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
