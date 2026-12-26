import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AttachPropertyImageDto {
  @ApiProperty({ example: 'aqar/properties/1/asset-uuid' })
  @IsString()
  publicId!: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/example/image/upload/asset.jpg' })
  @IsUrl({ protocols: ['https'], require_protocol: true })
  imageUrl!: string;

  @IsOptional()
  @ApiPropertyOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  position?: number;

  @IsOptional()
  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  width?: number;

  @IsOptional()
  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  height?: number;

  @IsOptional()
  @ApiPropertyOptional()
  @IsString()
  @MaxLength(20)
  format?: string;

  @IsOptional()
  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  bytes?: number;
}
