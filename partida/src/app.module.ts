import { Module } from '@nestjs/common';
import { PartidaController } from './partida/partida.controller.js';
import { PartidaService } from './partida/partida.service.js';

@Module({
  controllers: [PartidaController],
  providers: [PartidaService],
})
export class AppModule {}
