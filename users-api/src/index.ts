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
const HTTP_NO_CONTENT = 204;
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

// GET /api/users/:userid
app.get("/api/users/:userid", async (req: Request, res: Response) => {
  const userId = req.params.userid;

  try {
    const userWithPreferences = await DB.getUserById(userId);
    if (userWithPreferences) {
      res.json(userWithPreferences);
    } else {
      res.status(404).json({ message: "User not found" }); 
    }
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();  
  }
});

// POST /api/users
app.post("/api/users", async (req: Request, res: Response) => {
  const user = req.body;
 
  if (DB.validateUser(user)) {
    try {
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

// PUT /api/users/:userid
app.put("/api/users/:userid", async (req: Request, res: Response) => {
  const userId = req.params.userid;
  const updates = { ...req.body };  // Crea una copia di 'req.body'
  const preferences = updates.preferences;  // Estrai 'preferences' in una variabile separata

  // Rimuovi 'preferences' dall'oggetto 'updates'
  delete updates.preferences;

  try {
    // Aggiorna le informazioni dell'utente, passando solo i campi necessari
    await DB.updateUser(userId, updates);

    // Se sono state passate delle preferenze, aggiorna anche quelle
    if (preferences) {
      await DB.updateUserPreferences(userId, preferences);
    }

    res.status(HTTP_NO_CONTENT).end();
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();
  }
});



// DELETE api/users/:userid
app.delete("/api/users/:userid", async (req: Request, res: Response) => {
  const userId = req.params.userid;

  try {
    await DB.deleteUser(userId);
    res.status(HTTP_NO_CONTENT).end(); 
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();
  }
});


// GET /api/powerload/users
app.get("/api/powerload/users", async (req: Request, res: Response) => {
  try {
    const userPreferences = await DB.getUserPreferences();
    res.json(userPreferences);
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();
  }
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});


