import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const host = process.env.HOST ?? '0.0.0.0';
  const port = Number(process.env.PORT ?? 4001);

  // createMicroservice en vez de create: no abre un servidor HTTP,
  // abre un servidor TCP que solo entiende mensajes de Nest
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      // 0.0.0.0 = acepta conexiones TCP locales y desde otra laptop en la red
      options: { host, port },
    },
  );
  await app.listen();
  console.log(
    `Microservicio partida escuchando por TCP en ${host}:${port}`,
  );
}
await bootstrap();
