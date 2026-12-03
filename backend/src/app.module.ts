import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PartidasController } from './partidas/partidas.controller.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'PARTIDA',
        transport: Transport.TCP,
        options: {
          host: process.env.PARTIDA_HOST ?? '127.0.0.1',
          port: Number(process.env.PARTIDA_PORT ?? 4001),
        },
      },
    ]),
  ],
  controllers: [PartidasController],
})
export class AppModule {}
