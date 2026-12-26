import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { AttachPropertyImageDto } from './dto/attach-property-image.dto.js';
import type { PropertyImageResponseDto } from './dto/property-image-response.dto.js';

@Injectable()
export class PropertyMediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async createUploadSignature(propertyId: bigint): Promise<{
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    publicId: string;
    signature: string;
  }> {
    await this.ensureProperty(propertyId);
    const cloudName = this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.getOrThrow<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.getOrThrow<string>('CLOUDINARY_API_SECRET');
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `aqar/properties/${propertyId}`;
    const publicId = `${folder}/${randomUUID()}`;
    const paramsToSign = { folder, public_id: publicId, timestamp };

    return {
      cloudName,
      apiKey,
      timestamp,
      folder,
      publicId,
      signature: cloudinary.utils.api_sign_request(paramsToSign, apiSecret),
    };
  }

  async attach(
    propertyId: bigint,
    dto: AttachPropertyImageDto,
  ): Promise<PropertyImageResponseDto> {
    await this.ensureProperty(propertyId);
    const cloudName = this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME');
    const expectedPrefix = `aqar/properties/${propertyId}/`;
    const imageUrl = new URL(dto.imageUrl);
    const expectedPathPrefix = `/${cloudName}/image/upload/`;
    if (
      !dto.publicId.startsWith(expectedPrefix) ||
      imageUrl.hostname !== 'res.cloudinary.com' ||
      !imageUrl.pathname.startsWith(expectedPathPrefix)
    ) {
      throw new NotFoundException('Image does not belong to this property upload');
    }

    const image = await this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.propertyImage.updateMany({
          where: { propertyId, isPrimary: true },
          data: { isPrimary: false },
        });
      }
      return tx.propertyImage.create({
        data: {
          propertyId,
          imageUrl: dto.imageUrl,
          publicId: dto.publicId,
          isPrimary: dto.isPrimary ?? false,
          position: dto.position ?? 0,
          width: dto.width,
          height: dto.height,
          format: dto.format,
          bytes: dto.bytes,
        },
      });
    });

    return this.toResponse(image);
  }

  async delete(propertyId: bigint, imageId: bigint): Promise<void> {
    const image = await this.prisma.propertyImage.findFirst({
      where: { id: imageId, propertyId },
    });
    if (!image) throw new NotFoundException('Property image not found');

    cloudinary.config({
      cloud_name: this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
    await cloudinary.uploader.destroy(image.publicId, { invalidate: true });
    await this.prisma.propertyImage.delete({ where: { id: image.id } });
  }

  private async ensureProperty(id: bigint): Promise<void> {
    const property = await this.prisma.property.findUnique({ where: { id }, select: { id: true } });
    if (!property) throw new NotFoundException('Property not found');
  }

  private toResponse(image: {
    id: bigint;
    propertyId: bigint;
    imageUrl: string;
    publicId: string;
    isPrimary: boolean;
    position: number;
    width: number | null;
    height: number | null;
    format: string | null;
    bytes: number | null;
    createdAt: Date;
    updatedAt: Date;
  }): PropertyImageResponseDto {
    return {
      ...image,
      id: image.id.toString(),
      propertyId: image.propertyId.toString(),
    };
  }
}
