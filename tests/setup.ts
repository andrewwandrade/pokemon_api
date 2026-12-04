process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgresql://test:test@localhost:5432/test';
process.env.JWT_ACCESS_SECRET ??= 'test-access-com-mais-de-32-caracteres!!';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-com-mais-de-32-caracteres!';
process.env.CORS_ORIGIN ??= '*';
process.env.BCRYPT_SALT_ROUNDS ??= '10';