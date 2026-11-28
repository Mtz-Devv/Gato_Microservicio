import { NestFactory } from '@nestjs/core';
import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const port = Number(process.env.PORT ?? 4001);

  // createMicroservice en vez de create: no abre un servidor HTTP,
  // abre un servidor TCP que solo entiende mensajes de Nest
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      // 127.0.0.1 = solo acepta conexiones de esta misma computadora.
      // El único que le habla es el back, que corre en la misma máquina.
      options: { host: '127.0.0.1', port },
    },
  );
  await app.listen();
  console.log(`Microservicio partida escuchando por TCP en el puerto ${port}`);
}
await bootstrap();
