import { Module } from '@nestjs/common';
import { PartidaController } from './partida/partida.controller.js';
import { PartidaService } from './partida/partida.service.js';

// Sin base de datos: las partidas se guardan en memoria dentro de
// PartidaService. Nest crea UN solo PartidaService para todo el
// microservicio, por eso los dos jugadores ven la misma partida.
@Module({
  controllers: [PartidaController],
  providers: [PartidaService],
})
export class AppModule {}
