import { RequestHandler } from 'express';
import { JwtTokenProvider } from '@infrastructure/providers/jwtTokenProvider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

const tokenProvider = new JwtTokenProvider();

export const ensureAuthenticated: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header) throw new UnauthorizedError('Token não informado');

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token)
    throw new UnauthorizedError('Formato do token inválido');

  const payload = tokenProvider.verifyAccessToken(token);
  req.user = { id: payload.sub, role: payload.role };
  next();
};
