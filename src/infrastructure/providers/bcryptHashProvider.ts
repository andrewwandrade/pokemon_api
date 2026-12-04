import bcrypt from 'bcrypt';
import { IHashProvider } from '@domain/providers/IHashProvider';
import { env } from '@main/config/env';

export class BcryptHashProvider implements IHashProvider {
  hash(plain: string) {
    return bcrypt.hash(plain, env.BCRYPT_SALT_ROUNDS);
  }
  compare(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }
}
