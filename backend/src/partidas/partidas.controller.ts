import {
  Body,
  Controller,
  Get,
  Header,
  HttpException,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  CrearDto,
  ElegirDto,
  EsperarQueryDto,
  JugadorDto,
  JugarDto,
} from './partidas.dto.js';

// El back no guarda nada: es la "puerta" (API Gateway).
// Recibe las peticiones HTTP del front y se las pasa al
// microservicio partida como mensajes TCP.
@Controller('partidas')
export class PartidasController {
  // 'PARTIDA' es el nombre que le dimos al cliente en app.module.ts
  constructor(@Inject('PARTIDA') private readonly partida: ClientProxy) {}

  // POST /api/partidas → crea una partida y regresa su código
  // Cambió: con { "cpu": true } la partida es contra la CPU
  @Post()
  crear(@Body() dto: CrearDto) {
    return this.pedir('partida.crear', { cpu: dto.cpu === true });
  }

  // GET /api/partidas/ABCD → cómo va la partida
  @Get(':codigo')
  ver(@Param('codigo') codigo: string) {
    return this.pedir('partida.ver', { codigo: codigo.toUpperCase() });
  }

  // GET /api/partidas/ABCD/esperar?version=7 → LONG POLLING.
  // La respuesta tarda hasta que la partida cambie (máx. 25 s).
  // no-store: que el navegador nunca guarde en caché esta respuesta.
  @Get(':codigo/esperar')
  @Header('Cache-Control', 'no-store')
  esperar(
    @Param('codigo') codigo: string,
    @Query() query: EsperarQueryDto,
  ) {
    return this.pedir('partida.esperar', {
      codigo: codigo.toUpperCase(),
      version: query.version ?? 0,
    });
  }

  // POST /api/partidas/ABCD/elegir → { ficha }
  @Post(':codigo/elegir')
  elegir(@Param('codigo') codigo: string, @Body() dto: ElegirDto) {
    return this.pedir('partida.elegir', {
      codigo: codigo.toUpperCase(),
      ficha: dto.ficha, // antes: simbolo
    });
  }

  // POST /api/partidas/ABCD/jugar → { jugadorId, columna }
  @Post(':codigo/jugar')
  jugar(@Param('codigo') codigo: string, @Body() dto: JugarDto) {
    return this.pedir('partida.jugar', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
      columna: dto.columna, // antes: casilla
    });
  }

  // POST /api/partidas/ABCD/revancha → { jugadorId }
  @Post(':codigo/revancha')
  revancha(@Param('codigo') codigo: string, @Body() dto: JugadorDto) {
    return this.pedir('partida.revancha', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
    });
  }

  // POST /api/partidas/ABCD/salir → { jugadorId }
  @Post(':codigo/salir')
  salir(@Param('codigo') codigo: string, @Body() dto: JugadorDto) {
    return this.pedir('partida.salir', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
    });
  }

  // Manda un mensaje al microservicio y espera su respuesta.
  private async pedir(patron: string, datos: object) {
    try {
      // send() regresa un Observable; firstValueFrom lo vuelve Promise
      return await firstValueFrom(this.partida.send(patron, datos));
    } catch (err) {
      // Si el microservicio lanzó RpcException({ status, message }),
      // aquí llega ese objeto: lo convertimos en el mismo error HTTP
      const { status, message } = (err ?? {}) as {
        status?: number;
        message?: string;
      };
      if (typeof status === 'number') {
        throw new HttpException(message ?? 'Error', status);
      }
      // Cualquier otro error: el microservicio está apagado o no responde
      throw new HttpException(
        'El microservicio partida no responde. ¿Está prendido?',
        503,
      );
    }
  }
}
