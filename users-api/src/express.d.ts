import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        username: string;
        admin: boolean;
      };
      isApiToken?: boolean; 
    }
  }
}
