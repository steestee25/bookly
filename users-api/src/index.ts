import dotenv from "dotenv";
dotenv.config();
import express, { Express, Request, Response } from "express";
import bodyParser from 'body-parser';
import DB, { User, user_from_object } from "./db";
import expressListEndpoints from 'express-list-endpoints';
import security from './security';
import {StatusCodes} from 'http-status-codes';

const app: Express = express();
const cors = require('cors');
app.use(cors());
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

// POST /api/login
app.post("/api/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    const user = await DB.getUserById(username);

    if (!user || user.password !== password) {
      res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid credentials" });
      return;
    }

    const token = security.Generate.userJwt(user.username, user.admin);
    res.json({ 
      message: 'Login successful', 
      token, 
      isAdmin: user.admin 
    });
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
});

// POST /api/renew
app.post("/api/renew", security.Middleware.authenticateJWT, async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = req.user;
    if (payload === undefined) {
      throw Error();
    }
    const username = payload.username;
    const admin = payload.admin;

    const token = security.Generate.userJwt(username, admin);
    res.json({ 
      message: 'Renewal successful', 
      token, 
      isAdmin: admin 
    });
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }
});

// GET /api/users
app.get("/api/users", security.Middleware.authenticateJWT, security.Middleware.requireAdminAccess, async (req: Request, res: Response) => {
  try {
    const users = await DB.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();
  }
});

// GET /api/users/:userid
app.get("/api/users/:userid", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, async (req: Request, res: Response) => {
  const userId = req.params.userid;

  try {
    const userWithPreferences = await DB.getUserById(userId);
    if (userWithPreferences) {
      res.json(userWithPreferences);
    } else {
      res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" }); 
    }
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();  
  }
});

async function create_user(req: Request, res: Response, user: User) {
  if (user.admin === undefined || user.admin === null) {
    user.admin = false;
  }
  if (DB.validateUser(user)) {
    try {
      const preferences = req.body.preferences || []; 
      await DB.addUser(user, preferences);
      res.status(StatusCodes.CREATED).json(user);
    } catch (error) {
      console.error(error);
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();
    }
  } else {
    res.status(StatusCodes.BAD_REQUEST).end();
  }
} 

// POST /api/users
app.post("/api/users", async (req: Request, res: Response) => {
  const user: User = user_from_object(req.body);

  if (user.admin) {
    security.Middleware.authenticateJWT(req, res, () => {
      security.Middleware.requireAdminAccess(req, res, () => {
        create_user(req, res, user);
      });
    });
  } else {
    create_user(req, res, user);
  }
});

async function edit_user(req: Request, res: Response, userId: string, updates: any, preferences: any) {
  try {
    // Aggiorna le informazioni dell'utente, passando solo i campi necessari
    await DB.updateUser(userId, updates);

    // Se sono state passate delle preferenze, aggiorna anche quelle
    if (preferences) {
      await DB.updateUserPreferences(userId, preferences);
    }

    res.status(StatusCodes.NO_CONTENT).end();
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();
  }
}

// PUT /api/users/:userid
app.put("/api/users/:userid", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, async (req: Request, res: Response) => {
  const userId = req.params.userid;
  const updates = { ...req.body };  
  const preferences = updates.preferences;  

  delete updates.preferences;

  if (updates.admin) {
    security.Middleware.requireAdminAccess(req, res, () => {
      edit_user(req, res, userId, updates, preferences);
    });
  } else {
    edit_user(req, res, userId, updates, preferences);
  }
});

// DELETE api/users/:userid
app.delete("/api/users/:userid", security.Middleware.authenticateJWT, security.Middleware.sameUserAsParameterOrAdmin, async (req: Request, res: Response) => {
  const userId = req.params.userid;

  try {
    await DB.deleteUser(userId);
    res.status(StatusCodes.NO_CONTENT).end(); 
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();
  }
});

// GET /api/powerload/users
app.get("/api/powerload/users", security.Middleware.authenticateJWT, security.Middleware.requireApiAccess, async (req: Request, res: Response) => {
  try {
    const userPreferences = await DB.getUserPreferences();
    res.json(userPreferences);
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).end();
  }
});

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
