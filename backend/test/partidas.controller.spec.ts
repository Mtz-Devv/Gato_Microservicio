import 'reflect-metadata';
import { HttpException } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { of, throwError } from 'rxjs';
import { PartidasController } from '../src/partidas/partidas.controller.js';
import {
  CrearDto,
  ElegirDto,
  EsperarQueryDto,
  JugadorDto,
  JugarDto,
} from '../src/partidas/partidas.dto.js';

describe('PartidasController', () => {
  it('reenvía comandos al microservicio con código en mayúsculas', async () => {
    const send = vi.fn().mockReturnValue(of({ codigo: 'ABCD', version: 2 }));
    const client = { send } as unknown as ClientProxy;
    const controller = new PartidasController(client);

    await controller.ver('abcd');
    expect(send).toHaveBeenCalledWith('partida.ver', { codigo: 'ABCD' });

    await controller.esperar('abcd', {});
    expect(send).toHaveBeenCalledWith('partida.esperar', {
      codigo: 'ABCD',
      version: 0,
    });

    await controller.esperar('abcd', { version: 3 });
    expect(send).toHaveBeenCalledWith('partida.esperar', {
      codigo: 'ABCD',
      version: 3,
    });
  });

  it('traduce errores RPC con status a HttpException', async () => {
    const send = vi
      .fn()
      .mockReturnValue(
        throwError(() => ({ status: 409, message: 'No es tu turno.' })),
      );
    const controller = new PartidasController({ send } as unknown as ClientProxy);

    await expect(controller.ver('ABCD')).rejects.toMatchObject({
      status: 409,
      message: 'No es tu turno.',
    });
  });

  it('devuelve 503 si el microservicio no responde', async () => {
    const send = vi
      .fn()
      .mockReturnValue(throwError(() => new Error('ECONNREFUSED')));
    const controller = new PartidasController({ send } as unknown as ClientProxy);

    try {
      await controller.crear({});
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(503);
    }
  });
});

describe('DTOs de partidas', () => {
  it('valida CrearDto, ElegirDto, JugadorDto, JugarDto y EsperarQueryDto', async () => {
    expect(await validate(plainToInstance(CrearDto, {}))).toHaveLength(0);
    expect(await validate(plainToInstance(CrearDto, { cpu: true }))).toHaveLength(0);
    expect(await validate(plainToInstance(CrearDto, { cpu: 'si' }))).not.toHaveLength(0);

    expect(await validate(plainToInstance(ElegirDto, { ficha: 'rojo' }))).toHaveLength(0);
    expect(await validate(plainToInstance(ElegirDto, { ficha: 'verde' }))).not.toHaveLength(0);

    expect(await validate(plainToInstance(JugadorDto, { jugadorId: 'abc' }))).toHaveLength(0);
    expect(await validate(plainToInstance(JugadorDto, { jugadorId: '' }))).not.toHaveLength(0);

    expect(
      await validate(plainToInstance(JugarDto, { jugadorId: 'abc', columna: 6 })),
    ).toHaveLength(0);
    expect(
      await validate(plainToInstance(JugarDto, { jugadorId: 'abc', columna: 7 })),
    ).not.toHaveLength(0);

    const okQuery = plainToInstance(EsperarQueryDto, { version: '5' });
    expect(okQuery.version).toBe(5);
    expect(await validate(okQuery)).toHaveLength(0);

    const badQuery = plainToInstance(EsperarQueryDto, { version: 'hola' });
    expect(await validate(badQuery)).not.toHaveLength(0);
  });
});
