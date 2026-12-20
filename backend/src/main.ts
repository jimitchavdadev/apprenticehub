import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: '*' });
  const port = Number(process.env.API_PORT || 14505);
  await app.listen(port, '127.0.0.1');
}

bootstrap();
