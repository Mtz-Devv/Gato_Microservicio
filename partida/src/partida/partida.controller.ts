import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PartidaService } from './partida.service.js';
import type { Ficha } from './partida.types.js';

// En un microservicio no hay rutas HTTP (@Get, @Post).
// Cada método escucha un "patrón de mensaje" que manda el back por TCP.
// Lo que regresa el método es la respuesta que le llega al back.
@Controller()
export class PartidaController {
  constructor(private readonly partidaService: PartidaService) {}

  // Cambió: puede llegar { cpu: true } para jugar contra la CPU
  @MessagePattern('partida.crear')
  crear(@Payload() data: { cpu?: boolean }) {
    return this.partidaService.crear(data?.cpu === true);
  }

  // @Payload() son los datos que mandó el back junto con el mensaje
  @MessagePattern('partida.ver')
  ver(@Payload() data: { codigo: string }) {
    return this.partidaService.ver(data.codigo);
  }

  // Cambió: llega { codigo, ficha } en vez de { codigo, simbolo }
  @MessagePattern('partida.elegir')
  elegir(@Payload() data: { codigo: string; ficha: Ficha }) {
    return this.partidaService.elegir(data.codigo, data.ficha);
  }

  // Cambió: llega la columna (0 a 6) en vez de la casilla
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

  // Regresa una Promise: Nest espera a que se cumpla (hasta 25 s)
  // y entonces contesta. Así el long polling funciona también por TCP.
  @MessagePattern('partida.esperar')
  esperar(@Payload() data: { codigo: string; version: number }) {
    return this.partidaService.esperar(data.codigo, data.version);
  }
}
