import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PartidasController } from './partidas/partidas.controller.js';

@Module({
  imports: [
    // Registra un cliente TCP llamado 'PARTIDA' que sabe hablar con
    // el microservicio. Tiene que ser el mismo host y puerto que puso
    // el microservicio en su main.ts (127.0.0.1:4001).
    ClientsModule.register([
      {
        name: 'PARTIDA',
        transport: Transport.TCP,
        options: {
          host: '127.0.0.1',
          port: Number(process.env.PARTIDA_PORT ?? 4001),
        },
      },
    ]),
  ],
  controllers: [PartidasController],
})
export class AppModule {}
