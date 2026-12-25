import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  };
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  const secret = process.env.JWT_SECRET || 'docconnect_jwt_secret_key_default';

  jwt.verify(token, secret, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export const optionalAuthenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = { userId: 'demo-patient-id', email: 'patient@docconnect.org', role: 'PATIENT' };
    return next();
  }

  const secret = process.env.JWT_SECRET || 'docconnect_jwt_secret_key_default';

  jwt.verify(token, secret, (err: any, user: any) => {
    if (err) {
      req.user = { userId: 'demo-patient-id', email: 'patient@docconnect.org', role: 'PATIENT' };
    } else {
      req.user = user;
    }
    next();
  });
};

export const requireRole = (allowedRoles: Array<'PATIENT' | 'DOCTOR' | 'ADMIN'>) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized access' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions for this operation' });
    }

    next();
  };
};
