import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateResidentAreaDto {
  @ApiProperty({ example: 'New Cairo' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
}
