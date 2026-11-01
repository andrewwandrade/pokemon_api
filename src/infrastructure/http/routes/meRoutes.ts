import { Router } from 'express';
import { makeMeController } from '@main/factories/meController.factory';
import { ensureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import { catchSchema, releaseSchema } from '@infrastructure/http/schemas/authSchema';

const meRoutes = Router();
const meController = makeMeController();

meRoutes.use('/me', ensureAuthenticated);

meRoutes.post(
  '/me/team/catch',
  validateRequest(catchSchema),
  (req, res) => meController.catch(req, res),
);

meRoutes.delete(
  '/me/team/:captureId',
  validateRequest(releaseSchema),
  (req, res) => meController.release(req, res),
);

export { meRoutes };