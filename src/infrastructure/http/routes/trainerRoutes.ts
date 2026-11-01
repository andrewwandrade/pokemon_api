import { Router } from 'express';
import { makeTrainerController } from '@main/factories/trainerController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import { trainerParamsSchema } from '@infrastructure/http/schemas/trainerSchema';
import { ensureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { ensureRole } from '@infrastructure/http/middlewares/ensureRole';
import { changeRoleSchema } from '@infrastructure/http/schemas/authSchema';

const trainerRoutes = Router();
const trainerController = makeTrainerController();

trainerRoutes.get(
  '/trainers',
  ensureAuthenticated,
  ensureRole('ADMIN'),
  (req, res) => {
  /* 
      #swagger.tags = ['Trainers'] 
      #swagger.summary = 'Lista todos os treinadores' 
      #swagger.description = 'Retorna todos os treinadores cadastrados.' 
      #swagger.deprecated = false 
      #swagger.responses[200] = { 
        description: 'Lista de treinadores retornada com sucesso', 
        content: { 
        'application/json': { 
          schema: { 
            type: 'array', 
            items: { 
              type: 'object', 
              properties: { 
                id: { 
                  type: 'string', 
                  example: '3f2b8c1e-7a4d-4e1a-9c55-0d6f2a8b1e10' 
                }, 
                name: { 
                  type: 'string', 
                  example: 'Ash Ketchum' 
                }, 
                email: { 
                  type: 'string', 
                  example: 'ash@pallet.com' 
                }, 
                createdAt: { 
                  type: 'string', 
                  format: 'date-time', 
                  example: '2026-10-12T15:30:00.000Z' 
                } 
              } 
            } 
          } 
        } 
      } 
    } 
  */
  return trainerController.list(req, res);
});

trainerRoutes.get(
  '/trainers/:trainerId/team',
  ensureAuthenticated,
  validateRequest({ params: trainerParamsSchema }),
  (req, res) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Lista o time ativo do treinador'
    #swagger.description = 'Retorna os Pokémons capturados que estão no time ativo (máximo de 6).'
    #swagger.deprecated = false
    #swagger.parameters['trainerId'] = {
      in: 'path',
      type: 'string',
      required: true,
      description: 'ID (UUID) do treinador',
      example: '3f2b8c1e-7a4d-4e1a-9c55-0d6f2a8b1e10'
    }
    #swagger.responses[200] = {
      description: 'Time ativo do treinador',
      content: {
        'application/json': {
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '9a1d4c7e-2b3f-4a6d-8e90-1c2d3e4f5a6b' },
                trainerId: { type: 'string', example: '3f2b8c1e-7a4d-4e1a-9c55-0d6f2a8b1e10' },
                pokedexId: { type: 'integer', example: 25 },
                name: { type: 'string', example: 'pikachu' },
                imageUrl: { type: 'string', example: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png' },
                types: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['electric']
                },
                stats: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      name: { type: 'string', example: 'hp' },
                      value: { type: 'integer', example: 35 }
                    }
                  }
                },
                isActive: { type: 'boolean', example: true },
                capturedAt: { type: 'string', example: '2026-10-12T15:30:00.000Z' }
              }
            }
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Treinador não encontrado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Treinador não encontrado(a)' }
            }
          }
        }
      }
    }
    */

    return trainerController.team(req, res);
  },
);

trainerRoutes.patch(
  '/trainers/:id/role',
  ensureAuthenticated,
  ensureRole('ADMIN'), 
  validateRequest(changeRoleSchema),
  (req, res) => trainerController.changeRole(req, res),
);

export { trainerRoutes };
