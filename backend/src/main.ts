import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({ origin: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    }),
  );

  const port = Number(process.env.PORT ?? 3000);
  const partidaHost = process.env.PARTIDA_HOST ?? '127.0.0.1';
  const partidaPort = Number(process.env.PARTIDA_PORT ?? 4001);
  await app.listen(port, '0.0.0.0');
  console.log(
    `Back del gato en http://0.0.0.0:${port}/api (microservicio TCP: ${partidaHost}:${partidaPort})`,
  );
}
await bootstrap();
