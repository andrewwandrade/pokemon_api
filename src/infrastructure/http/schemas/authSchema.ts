import { z } from 'zod';

const password = z
  .string()
  .min(8, 'mínimo 8 caracteres')
  .max(72, 'máximo 72 caracteres') 
  .regex(/[A-Z]/, 'precisa de uma maiúscula')
  .regex(/[a-z]/, 'precisa de uma minúscula')
  .regex(/\d/, 'precisa de um número');

export const registerSchema = {
  body: z.object({ name: z.string().trim().min(2).max(60),
                   email: z.email(),
                   password,
                }).strict()
};

export const loginSchema = {
  body: z.object({ email: z.email(), 
                   password: z.string().min(1)
                }).strict()
};

export const refreshSchema = {
  body: z.object({ refreshToken: z.string().min(1) }).strict(),
};

export const changeRoleSchema = {
  params: z.object({ id: z.uuid() }),
  body: z.object({ role: z.enum(['TRAINER', 'GYM_LEADER', 'ADMIN'])}).strict(),
};

export const catchSchema = {
  body: z.object({ pokemonName: z.string().trim().min(1).toLowerCase() }).strict()
};

export const releaseSchema = {
  params: z.object({ captureId: z.uuid() }),
};