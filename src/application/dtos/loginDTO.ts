import { TrainerResponseDTO } from './trainerResponseDTO';

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponseDTO {
  trainer: TrainerResponseDTO;
  accessToken: string;
  refreshToken: string;
}
