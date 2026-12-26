import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const demos = [
  {
    address: 'Demo listing: Apartment in New Cairo',
    description: 'Demo property for API and Swagger testing.',
    latitude: 30.0074,
    longitude: 31.4913,
    bedrooms: 3,
    floor: 2,
    bathrooms: 2,
    price: 3_250_000,
    areaSqm: 165,
    listingType: 'ownership',
    unitType: 'apartment',
    residentAreaName: 'New Cairo (Demo)',
  },
  {
    address: 'Demo listing: Villa in Sheikh Zayed',
    description: 'Demo property for API and Swagger testing.',
    latitude: 30.0444,
    longitude: 30.9823,
    bedrooms: 4,
    floor: 1,
    bathrooms: 3,
    price: 8_900_000,
    areaSqm: 280,
    listingType: 'ownership',
    unitType: 'villa',
    residentAreaName: 'Sheikh Zayed (Demo)',
  },
  {
    address: 'Demo listing: Apartment in Maadi',
    description: 'Demo property for API and Swagger testing.',
    latitude: 29.9602,
    longitude: 31.2569,
    bedrooms: 2,
    floor: 4,
    bathrooms: 1,
    price: 28_000,
    areaSqm: 120,
    listingType: 'rent',
    unitType: 'apartment',
    residentAreaName: 'Maadi (Demo)',
  },
];

try {
  for (const demo of demos) {
    const residentArea = await prisma.residentArea.upsert({
      where: { name: demo.residentAreaName },
      update: {},
      create: { name: demo.residentAreaName },
    });
    const existing = await prisma.property.findFirst({
      where: { address: demo.address },
      select: { id: true },
    });
    if (!existing) {
      await prisma.property.create({
        data: {
          address: demo.address,
          description: demo.description,
          latitude: demo.latitude,
          longitude: demo.longitude,
          bedrooms: demo.bedrooms,
          floor: demo.floor,
          bathrooms: demo.bathrooms,
          price: demo.price,
          areaSqm: demo.areaSqm,
          listingType: demo.listingType,
          unitType: demo.unitType,
          status: 'available',
          residentAreaId: residentArea.id,
        },
      });
    }
  }
  console.log(`Seeded ${demos.length} demo properties (existing demo rows were kept).`);
} finally {
  await prisma.$disconnect();
}
