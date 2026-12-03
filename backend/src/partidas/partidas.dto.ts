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

export class CrearDto {
  @IsOptional()
  @IsBoolean({ message: 'cpu debe ser true o false.' })
  cpu?: boolean;
}

export class EsperarQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La versión debe ser un número entero.' })
  @Min(0, { message: 'La versión debe ser mayor o igual a 0.' })
  version?: number;
}

export class ElegirDto {
  @IsIn(['rojo', 'amarillo'], {
    message: 'La ficha debe ser rojo o amarillo.',
  })
  ficha: 'rojo' | 'amarillo';
}

export class JugadorDto {
  @IsString({ message: 'Falta el jugadorId.' })
  @IsNotEmpty({ message: 'Falta el jugadorId.' })
  jugadorId: string;
}

export class JugarDto extends JugadorDto {
  @IsInt({ message: 'La columna debe ser un número entero.' })
  @Min(0, { message: 'La columna debe ir de 0 a 6.' })
  @Max(6, { message: 'La columna debe ir de 0 a 6.' })
  columna: number;
}
