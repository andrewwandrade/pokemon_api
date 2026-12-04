import { Router } from 'express';
import { makeAuthController } from '@main/factories/authController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import { authRateLimiter } from '@infrastructure/http/middlewares/security';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from '@infrastructure/http/schemas/authSchema';

const authRoutes = Router();
const authController = makeAuthController();

authRoutes.post(
  '/auth/register',
  authRateLimiter,
  validateRequest(registerSchema),
  (req, res) => {
    /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Registra um novo treinador'
    #swagger.description = 'Cria uma conta com o papel TRAINER. Papéis superiores só podem ser atribuídos por ADMIN ou GYM_LEADER.'
    #swagger.deprecated = false
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'Ash Ketchum' },
              email: { type: 'string', example: 'ash@pokemon.com' },
              password: { type: 'string', example: 'Pikachu@123' }
            },
            required: ['name', 'email', 'password']
          }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Treinador registrado com sucesso',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '3f2b8c1e-5a4d-4e7b-9c1a-2d6f8e9a0b11' },
              name: { type: 'string', example: 'Ash Ketchum' },
              email: { type: 'string', example: 'ash@pokemon.com' },
              role: { type: 'string', example: 'TRAINER' }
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
    #swagger.responses[409] = {
      description: 'E-mail já cadastrado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'E-mail já cadastrado.' }
            }
          }
        }
      }
    }
    #swagger.responses[429] = {
      description: 'Muitas tentativas, tente novamente mais tarde',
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
    return authController.register(req, res);
  },
);

authRoutes.post(
  '/auth/login',
  authRateLimiter,
  validateRequest(loginSchema),
  (req, res) => {
    /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Autentica um treinador'
    #swagger.description = 'Valida as credenciais e retorna um access token e um refresh token.'
    #swagger.deprecated = false
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              email: { type: 'string', example: 'ash@pokemon.com' },
              password: { type: 'string', example: 'Pikachu@123' }
            },
            required: ['email', 'password']
          }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Login realizado com sucesso',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
              refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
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
      description: 'Credenciais inválidas',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Credenciais inválidas.' }
            }
          }
        }
      }
    }
    #swagger.responses[429] = {
      description: 'Muitas tentativas de login',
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
    return authController.login(req, res);
  },
);

authRoutes.post(
  '/auth/refresh',
  authRateLimiter,
  validateRequest(refreshSchema),
  (req, res) => {
    /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Renova o access token'
    #swagger.description = 'Recebe um refresh token válido e retorna um novo par de tokens.'
    #swagger.deprecated = false
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
            },
            required: ['refreshToken']
          }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Tokens renovados com sucesso',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
              refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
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
      description: 'Refresh token inválido, expirado ou revogado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Refresh token inválido.' }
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
    return authController.refresh(req, res);
  },
);

export { authRoutes };
