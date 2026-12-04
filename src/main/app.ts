import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './config/swagger-output.json';
import { pokemonRoutes } from '../infrastructure/http/routes/pokemonRoutes';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import { trainerRoutes } from '@infrastructure/http/routes/trainerRoutes';
import { pokedexRoutes } from '@infrastructure/http/routes/pokedexRoutes';
import { authRoutes } from '@infrastructure/http/routes/authRoutes';
import { meRoutes } from '@infrastructure/http/routes/meRoutes';
import {
  helmetMiddleware,
  globalRateLimiter,
  corsMiddleware,
} from '@infrastructure/http/middlewares/security';

export function createApp() {
    const swaggerDoc = {
      ...swaggerDocument,
      servers: [{ url: '/' }],
      host: undefined,
      schemes: undefined,
    };

  const app = express();

  app.set('trust proxy', 1);

  app.use(express.json());
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(globalRateLimiter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/v1', pokemonRoutes);
  app.use('/api/v1', trainerRoutes);
  app.use('/api/v1', pokedexRoutes);
  app.use('/api/v1', authRoutes);
  app.use('/api/v1', meRoutes);

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

  app.use(errorHandler);

  return app;
}
