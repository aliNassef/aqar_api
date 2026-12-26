export interface FavoriteResponseDto {
  createdAt: Date;
  property: {
    id: string;
    address: string;
    description: string | null;
    latitude: string;
    longitude: string;
    bedrooms: number | null;
    floor: number | null;
    bathrooms: number | null;
    price: string;
    areaSqm: string;
    listingType: string;
    unitType: string;
    status: string;
    residentArea: { id: string; name: string } | null;
    images: Array<{
      id: string;
      imageUrl: string;
      isPrimary: boolean;
      position: number;
    }>;
  };
}
