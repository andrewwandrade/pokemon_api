import { Router } from 'express';
import { makeAuthController } from '@main/factories/authController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import { authRateLimiter } from '@infrastructure/http/middlewares/security';
import { registerSchema, loginSchema, refreshSchema } from '@infrastructure/http/schemas/authSchema';

const authRoutes = Router();
const authController = makeAuthController();

authRoutes.post(
  '/auth/register',
  authRateLimiter,
  validateRequest(registerSchema),
  (req, res) => authController.register(req, res),
);

authRoutes.post(
  '/auth/login',
  authRateLimiter,
  validateRequest(loginSchema),
  (req, res) => authController.login(req, res),
);

authRoutes.post(
  '/auth/refresh',
  authRateLimiter,
  validateRequest(refreshSchema),
  (req, res) => authController.refresh(req, res),
);

export { authRoutes };