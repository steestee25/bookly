import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        username: string;
        admin: boolean;
      };
      api?: boolean; // Nuova proprietà per token delle API
    }
  }
}
