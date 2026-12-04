import { RequestHandler } from 'express';
import { Role } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

export const ensureRole =
  (...allowed: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!allowed.includes(req.user.role)) throw new ForbiddenError();
    next();
  };
