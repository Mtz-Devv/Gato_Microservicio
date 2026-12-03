import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PartidaService } from './partida.service.js';
import type { Ficha } from './partida.types.js';

@Controller()
export class PartidaController {
  constructor(private readonly partidaService: PartidaService) {}

  @MessagePattern('partida.crear')
  crear(@Payload() data: { cpu?: boolean }) {
    return this.partidaService.crear(data?.cpu === true);
  }

  @MessagePattern('partida.ver')
  ver(@Payload() data: { codigo: string }) {
    return this.partidaService.ver(data.codigo);
  }

  @MessagePattern('partida.elegir')
  elegir(@Payload() data: { codigo: string; ficha: Ficha }) {
    return this.partidaService.elegir(data.codigo, data.ficha);
  }

  @MessagePattern('partida.jugar')
  jugar(
    @Payload() data: { codigo: string; jugadorId: string; columna: number },
  ) {
    return this.partidaService.jugar(data.codigo, data.jugadorId, data.columna);
  }

  @MessagePattern('partida.revancha')
  revancha(@Payload() data: { codigo: string; jugadorId: string }) {
    return this.partidaService.revancha(data.codigo, data.jugadorId);
  }

  @MessagePattern('partida.salir')
  salir(@Payload() data: { codigo: string; jugadorId: string }) {
    return this.partidaService.salir(data.codigo, data.jugadorId);
  }

  @MessagePattern('partida.esperar')
  esperar(@Payload() data: { codigo: string; version: number }) {
    return this.partidaService.esperar(data.codigo, data.version);
  }
}
