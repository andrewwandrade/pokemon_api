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
  (req, res) => {
    /*
    #swagger.tags = ['Me']
    #swagger.summary = 'Captura um pokémon para o time'
    #swagger.description = 'Adiciona um pokémon ao time do treinador autenticado.'
    #swagger.deprecated = false
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              pokemonName: { type: 'string', example: 'Mewtwo' }
            },
            required: ['pokemonId']
          }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Pokémon capturado com sucesso',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '8c1d4e2a-7b3f-4a9e-b5c6-1f2e3d4c5b6a' },
              pokemonId: { type: 'string', example: '1' },
              trainerId: { type: 'string', example: '3f2b8c1e-5a4d-4e7b-9c1a-2d6f8e9a0b11' },
              capturedAt: { type: 'string', example: '2026-11-01T12:00:00.000Z' }
            }
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Dados inválidos',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Dados inválidos.' }
            }
          }
        }
      }
    }
    #swagger.responses[401] = {
      description: 'Token ausente, inválido ou expirado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Não autenticado.' }
            }
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pokémon não encontrado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Pokémon não encontrado' }
            }
          }
        }
      }
    }
    #swagger.responses[429] = {
      description: 'Muitas requisições',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Muitas requisições. Tente novamente mais tarde.' }
            }
          }
        }
      }
    }
    */
    return meController.catch(req, res);
  },
);

meRoutes.delete(
  '/me/team/:captureId',
  validateRequest(releaseSchema),
  (req, res) => {
    /*
    #swagger.tags = ['Me']
    #swagger.summary = 'Libera um pokémon do time'
    #swagger.description = 'Remove uma captura do time do treinador autenticado.'
    #swagger.deprecated = false
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.parameters['captureId'] = {
      in: 'path',
      type: 'string',
      required: true,
      description: 'ID da captura a ser liberada',
      example: '8c1d4e2a-7b3f-4a9e-b5c6-1f2e3d4c5b6a'
    }
    #swagger.responses[204] = { description: 'Pokémon liberado com sucesso (sem conteúdo)' }
    #swagger.responses[400] = {
      description: 'ID inválido',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'ID inválido.' }
            }
          }
        }
      }
    }
    #swagger.responses[401] = {
      description: 'Token ausente, inválido ou expirado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Não autenticado.' }
            }
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Captura não encontrada no seu time',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Captura não encontrada.' }
            }
          }
        }
      }
    }
    #swagger.responses[429] = {
      description: 'Muitas requisições',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Muitas requisições. Tente novamente mais tarde.' }
            }
          }
        }
      }
    }
    */
    return meController.release(req, res);
  },
);

export { meRoutes };