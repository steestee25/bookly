// src/index.ts
import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import pool from "./db";

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

app.get("/api/books", async (req: Request, res: Response) => {
});

app.get("/api/book/:id", (req: Request, res: Response) => {
});

app.post("/api/book", (req: Request, res: Response) => {
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
