// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
const HTTP_INTERNAL_SERVER_ERROR = 500;


// GET /api/users
app.get("/api/users", async (req: Request, res: Response) => {
  try {
    const users = await DB.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();
  }
});

// POST /api/users/:userid
app.post("/api/users/:userid", async (req: Request, res: Response) => {
  const userId = req.params.userid;
  const user = req.body;

  // Overwrite the user ID from params
  user.username = userId;

  console.log(user);
  console.log(userId);
 
  if (DB.validateUser(user)) {
    console.log("Dentro validate");
    try {
      console.log("Dentro try");
      const preferences = req.body.preferences || []; 
      await DB.addUser(user, preferences);
      res.status(HTTP_CREATED).json(user);
    } catch (error) {
      console.error(error);
      res.status(HTTP_INTERNAL_SERVER_ERROR).end();
    }
  } else {
    res.status(HTTP_BAD_REQUEST).end();
  }
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

