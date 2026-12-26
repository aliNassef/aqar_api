export interface PropertyImageResponseDto {
  id: string;
  propertyId: string;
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
}
