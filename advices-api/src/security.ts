import {Request, Response} from "express";
import jwt, {SignOptions} from "jsonwebtoken";
import {StatusCodes} from 'http-status-codes';

export class Generate {
  // User Login Token (30 minutes)
  static userJwt(username: string, admin: boolean): string {
    const payload = { 
      username, 
      admin,
      type: 'user'
    };
    const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';
    const options: SignOptions = { expiresIn: '30m' };
    return jwt.sign(payload, secretKey, options);
  };

  // API-to-API Token (5 minutes)
  static apiJwt(): string {
    const payload = { 
      type: 'api'
    };
    const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';
    const options: SignOptions = { expiresIn: '5m' };
    return jwt.sign(payload, secretKey, options);
  };
};

export class Middleware {
  // Middleware per proteggere endpoint con JWT
  static authenticateJWT(req: Request, res: Response, next: Function): void {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(StatusCodes.UNAUTHORIZED).json({ message: "Authorization header missing" });
      return;
    }

    const token = authHeader;
    const secretKey = process.env.MASTER_TOKEN_KEY || 'fallback-secret';
    console.log(token);

    jwt.verify(token, secretKey, (err, decoded: any) => {
      if (err) {
        res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid or expired token" });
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
          res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized token type" });
        return;
      }

      next();
    });
  };

  // Middleware per verificare l'autorizzazione dell'utente
  static sameUserAsParameterOrAdmin(req: Request, res: Response, next: Function): void {
    const requestingUser = (req.user as { username: string }).username;
    const requestedUserId = req.params.userid;
    if (requestingUser !== requestedUserId && !(req.user as { admin: boolean }).admin) {
      res.status(StatusCodes.FORBIDDEN).json({ message: "Unauthorized access" });
      return;
    }
    next();
  };

  // Middleware per verificare l'autorizzazione dell'utente
  static sameUserAsBodyOrAdmin(req: Request, res: Response, next: Function): void {
    const requestingUser = (req.user as { username: string }).username;
    const requestedUserId = req.body.userid;
    if (requestingUser !== requestedUserId && !(req.user as { admin: boolean }).admin) {
      res.status(StatusCodes.FORBIDDEN).json({ message: "Unauthorized access" });
      return;
    }
    next();
  };

  // Middleware per verificare l'uso da parte di API
  static requireApiAccess(req: Request, res: Response, next: Function): void {
    if (req.isApiToken) {
      next();
    } else {
      res.status(StatusCodes.FORBIDDEN).json({ message: "Unauthorized access" });
    }
  };

  // Middleware per verificare se l'utente è un amministratore
  static requireAdminAccess(req: Request, res: Response, next: Function): void {
    if (!(req.user as { admin: boolean }).admin) {
      res.status(StatusCodes.FORBIDDEN).json({ message: "Admin access required" });
      return;
    }
    next();
  };
};

export default {
  Generate: Generate,
  Middleware: Middleware
};
