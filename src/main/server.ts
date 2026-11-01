import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './config/swagger-output.json';
import { pokemonRoutes } from '../infrastructure/http/routes/pokemonRoutes';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import { trainerRoutes } from '@infrastructure/http/routes/trainerRoutes';
import { pokedexRoutes } from '@infrastructure/http/routes/pokedexRoutes';
import { authRoutes } from '@infrastructure/http/routes/authRoutes';
import { meRoutes } from '@infrastructure/http/routes/meRoutes';
import { helmetMiddleware } from '@infrastructure/http/middlewares/security';
import { globalRateLimiter } from '@infrastructure/http/middlewares/security';
import { corsMiddleware } from '@infrastructure/http/middlewares/security';
import { env } from '@main/config/env';

const app = express();
const PORT = env.PORT || 3000;

app.use(express.json());

app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(globalRateLimiter);

app.use('/api/v1', pokemonRoutes);
app.use('/api/v1', trainerRoutes);
app.use('/api/v1', pokedexRoutes);
app.use('/api/v1', authRoutes);
app.use('/api/v1', meRoutes);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor em http://localhost:${PORT}`);
  console.log(`Swagger em http://localhost:${PORT}/api/docs`);
});
