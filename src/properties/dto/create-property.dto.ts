import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ListingType, PropertyType } from '../../generated/prisma/client.js';

export class CreatePropertyDto {
  @ApiProperty({ example: '123 Example Street, New Cairo' })
  @IsString()
  @MinLength(1)
  address!: string;

  @ApiPropertyOptional({ example: 'Bright apartment close to shops and transit.' })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  description?: string;

  @ApiProperty({ example: 30.0074, minimum: -90, maximum: 90 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ example: 31.4913, minimum: -180, maximum: 180 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiPropertyOptional({ example: 3, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bedrooms?: number;

  @ApiPropertyOptional({ example: 2, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  floor?: number;

  @ApiPropertyOptional({ example: 2, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bathrooms?: number;

  @ApiProperty({ example: 3250000, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  price!: number;

  @ApiProperty({ example: 165, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  areaSqm!: number;

  @ApiProperty({ enum: ListingType, example: ListingType.ownership })
  @IsEnum(ListingType)
  listingType!: ListingType;

  @ApiProperty({ enum: PropertyType, example: PropertyType.apartment })
  @IsEnum(PropertyType)
  unitType!: PropertyType;

  @ApiPropertyOptional({ example: '1', description: 'Resident area ID as a decimal string' })
  @IsOptional()
  @IsString()
  @Matches(/^\d+$/)
  residentAreaId?: string;
}
