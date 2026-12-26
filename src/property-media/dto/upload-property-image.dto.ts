import { ApiProperty } from '@nestjs/swagger';

export class UploadPropertyImageDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'JPEG, PNG, WebP, or GIF image; maximum size 10 MB',
  })
  file!: unknown;
}
