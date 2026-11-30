import { Type } from 'class-transformer';
import {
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

// GET /api/partidas/:codigo/esperar?version=7
export class EsperarQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La versión debe ser un número entero.' })
  @Min(0, { message: 'La versión debe ser mayor o igual a 0.' })
  version?: number;
}

// POST /api/partidas/:codigo/elegir → { "simbolo": "X" }
export class ElegirDto {
  @IsIn(['X', 'O'], { message: 'El símbolo debe ser X u O.' })
  simbolo: 'X' | 'O';
}

// POST .../revancha y .../salir → { "jugadorId": "..." }
export class JugadorDto {
  @IsString({ message: 'Falta el jugadorId.' })
  @IsNotEmpty({ message: 'Falta el jugadorId.' })
  jugadorId: string;
}

// POST .../jugar → { "jugadorId": "...", "casilla": 4 }
// "extends JugadorDto" hereda la validación de jugadorId
export class JugarDto extends JugadorDto {
  @IsInt({ message: 'La casilla debe ser un número entero.' })
  @Min(0, { message: 'La casilla debe ir de 0 a 8.' })
  @Max(8, { message: 'La casilla debe ir de 0 a 8.' })
  casilla: number;
}
