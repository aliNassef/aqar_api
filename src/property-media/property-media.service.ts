import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import type { PropertyImageResponseDto } from './dto/property-image-response.dto.js';

@Injectable()
export class PropertyMediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async upload(propertyId: bigint, file: Express.Multer.File): Promise<PropertyImageResponseDto> {
    await this.ensureProperty(propertyId);
    const folder = `aqar/properties/${propertyId}`;
    cloudinary.config({
      cloud_name: this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
    const uploaded = await new Promise<{
      public_id: string;
      secure_url: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder, public_id: randomUUID(), resource_type: 'image' },
        (error, result) => {
          if (error || !result) reject(error ?? new Error('Cloudinary upload failed'));
          else resolve(result);
        },
      );
      uploadStream.end(file.buffer);
    });

    try {
      const image = await this.prisma.propertyImage.create({
        data: {
          propertyId,
          imageUrl: uploaded.secure_url,
          publicId: uploaded.public_id,
          width: uploaded.width,
          height: uploaded.height,
          format: uploaded.format,
          bytes: uploaded.bytes,
          position: 0,
          isPrimary: false,
        },
      });
      return this.toResponse(image);
    } catch (error) {
      await cloudinary.uploader.destroy(uploaded.public_id, { invalidate: true });
      throw error;
    }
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
