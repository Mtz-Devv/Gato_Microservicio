import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

// Los DTO describen qué debe traer el body o query de cada petición.
// Si algo no cumple, el ValidationPipe contesta 422 sin llegar
// al microservicio (y con estos mensajes en español).

// POST /api/partidas → { "cpu": true } (o sin body para 2 jugadores)
export class CrearDto {
  @IsOptional()
  @IsBoolean({ message: 'cpu debe ser true o false.' })
  cpu?: boolean;
}

// GET /api/partidas/:codigo/esperar?version=7
export class EsperarQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La versión debe ser un número entero.' })
  @Min(0, { message: 'La versión debe ser mayor o igual a 0.' })
  version?: number;
}

// POST /api/partidas/:codigo/elegir → { "ficha": "rojo" }
export class ElegirDto {
  @IsIn(['rojo', 'amarillo'], {
    message: 'La ficha debe ser rojo o amarillo.',
  })
  ficha: 'rojo' | 'amarillo';
}

// POST .../revancha y .../salir → { "jugadorId": "..." }
export class JugadorDto {
  @IsString({ message: 'Falta el jugadorId.' })
  @IsNotEmpty({ message: 'Falta el jugadorId.' })
  jugadorId: string;
}

// POST .../jugar → { "jugadorId": "...", "columna": 3 }
// "extends JugadorDto" hereda la validación de jugadorId
export class JugarDto extends JugadorDto {
  @IsInt({ message: 'La columna debe ser un número entero.' })
  @Min(0, { message: 'La columna debe ir de 0 a 6.' })
  @Max(6, { message: 'La columna debe ir de 0 a 6.' })
  columna: number;
}
