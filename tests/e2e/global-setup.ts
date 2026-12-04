import { execSync } from 'node:child_process';
import { config } from 'dotenv';

export default function setup() {
  config({ path: '.env.test', override: true });

  if (!/_test(\?|$)/.test(process.env.DATABASE_URL ?? '')) {
    throw new Error('DATABASE_URL não aponta para um banco "_test".');
  }

  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env },
  });
}