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

// API Gateway: traduce HTTP a mensajes TCP del microservicio partida
@Controller('partidas')
export class PartidasController {
  constructor(@Inject('PARTIDA') private readonly partida: ClientProxy) {}

  @Post()
  crear(@Body() dto: CrearDto) {
    return this.pedir('partida.crear', { cpu: dto.cpu === true });
  }

  @Get(':codigo')
  ver(@Param('codigo') codigo: string) {
    return this.pedir('partida.ver', { codigo: codigo.toUpperCase() });
  }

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

  @Post(':codigo/elegir')
  elegir(@Param('codigo') codigo: string, @Body() dto: ElegirDto) {
    return this.pedir('partida.elegir', {
      codigo: codigo.toUpperCase(),
      ficha: dto.ficha,
    });
  }

  @Post(':codigo/jugar')
  jugar(@Param('codigo') codigo: string, @Body() dto: JugarDto) {
    return this.pedir('partida.jugar', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
      columna: dto.columna,
    });
  }

  @Post(':codigo/revancha')
  revancha(@Param('codigo') codigo: string, @Body() dto: JugadorDto) {
    return this.pedir('partida.revancha', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
    });
  }

  @Post(':codigo/salir')
  salir(@Param('codigo') codigo: string, @Body() dto: JugadorDto) {
    return this.pedir('partida.salir', {
      codigo: codigo.toUpperCase(),
      jugadorId: dto.jugadorId,
    });
  }

  private async pedir(patron: string, datos: object) {
    try {
      return await firstValueFrom(this.partida.send(patron, datos));
    } catch (err) {
      const { status, message } = (err ?? {}) as {
        status?: number;
        message?: string;
      };
      // Errores del microservicio se convierten en el mismo error HTTP
      if (typeof status === 'number') {
        throw new HttpException(message ?? 'Error', status);
      }
      throw new HttpException(
        'El microservicio partida no responde. ¿Está prendido?',
        503,
      );
    }
  }
}
