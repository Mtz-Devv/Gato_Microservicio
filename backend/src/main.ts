import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Todas las rutas empiezan con /api (ej. /api/partidas)
  app.setGlobalPrefix('api');

  // CORS: permite que el front (que corre en el puerto 5173, en
  // esta u otra computadora) le haga peticiones a este back
  app.enableCors({ origin: true });

  // Revisa los DTO; si algo viene mal contesta 422
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // quita campos que no estén en el DTO
      transform: true, // convierte el body en la clase del DTO
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    }),
  );

  const port = Number(process.env.PORT ?? 3000);
  const partidaHost = process.env.PARTIDA_HOST ?? '127.0.0.1';
  const partidaPort = Number(process.env.PARTIDA_PORT ?? 4001);
  // '0.0.0.0' = escucha en todas las tarjetas de red, así la otra
  // computadora puede entrar con la IP de esta (ej. 192.168.1.70:3000)
  await app.listen(port, '0.0.0.0');
  console.log(
    `Back del gato en http://0.0.0.0:${port}/api (microservicio TCP: ${partidaHost}:${partidaPort})`,
  );
}
await bootstrap();
