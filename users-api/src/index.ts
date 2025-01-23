// src/index.ts
import express, { Express, Request, Response } from "express";
const bodyParser = require('body-parser');
import dotenv from "dotenv";
dotenv.config();
import DB from "./db";
import expressListEndpoints from 'express-list-endpoints';
import jwt from "jsonwebtoken";

const app: Express = express();
app.use(bodyParser.json());
const port = process.env.PORT || 3000;

const HTTP_CREATED = 201;
const HTTP_NO_CONTENT = 204;
const HTTP_BAD_REQUEST = 400;
const HTTP_INTERNAL_SERVER_ERROR = 500;

// POST /api/login
app.post("/api/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    const user = await DB.getUserById(username);

    if (!user || user.password !== password) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const token = generateUserJwt(user.username, user.admin);
    res.json({ 
      message: 'Login successful', 
      token, 
      isAdmin: user.admin 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Funzione per generare un token JWT
// User Login Token (30 minutes)
const generateUserJwt = (username: string, admin: boolean): string => {
  const payload = { 
    username, 
    admin,
    type: 'user'
  };
  const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';
  const options = { expiresIn: '30m' };
  return jwt.sign(payload, secretKey, options);
};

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

// GET /api/users
app.get("/api/users", authenticateJWT, requireAdminAccess, async (req: Request, res: Response) => {
  try {
    const users = await DB.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(HTTP_INTERNAL_SERVER_ERROR).end();
  }
});

// GET /api/users/:userid
app.get("/api/users/:userid", authenticateJWT, checkUserAuthorization, async (req: Request, res: Response) => {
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
app.put("/api/users/:userid", authenticateJWT, checkUserAuthorization, async (req: Request, res: Response) => {
  const userId = req.params.userid;
  const updates = { ...req.body };  
  const preferences = updates.preferences;  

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
app.delete("/api/users/:userid", authenticateJWT, checkUserAuthorization, async (req: Request, res: Response) => {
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
app.get(
  "/api/powerload/users",
  authenticateJWT,
  (req: Request, res: Response, next: Function) => {
    // Verifica se è un token di tipo API
    if (!req.isApiToken) {
      return res.status(403).json({ message: "Access restricted to API tokens only" });
    }
    next();
  },
  async (req: Request, res: Response) => {
    try {
      const userPreferences = await DB.getUserPreferences();
      res.json(userPreferences);
    } catch (error) {
      console.error(error);
      res.status(HTTP_INTERNAL_SERVER_ERROR).end();
    }
  }
);

const endpoints = expressListEndpoints(app);
app.get("/api", async (req: Request, res: Response) => {
  res.json(endpoints);
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});


