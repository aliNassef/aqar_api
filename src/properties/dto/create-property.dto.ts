import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Matches,
  Min,
  MinLength,
} from 'class-validator';
import {
  ListingType,
  PropertyType,
} from '../../generated/prisma/client.js';

export class CreatePropertyDto {
  @IsString()
  @MinLength(1)
  address!: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  description?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-90)
  @Max(90)
  latitude!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-180)
  @Max(180)
  longitude!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bedrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  floor?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bathrooms?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  price!: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  areaSqm!: number;

  @IsEnum(ListingType)
  listingType!: ListingType;

  @IsEnum(PropertyType)
  unitType!: PropertyType;

  @IsOptional()
  @IsString()
  @Matches(/^\d+$/)
  residentAreaId?: string;
}
