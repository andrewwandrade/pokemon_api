import { createApp } from './app';
import { env } from '@main/config/env';

const PORT = env.PORT || 3000;

createApp().listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor em http://localhost:${PORT}`);
  console.log(`Swagger em http://localhost:${PORT}/api/docs`);
});
