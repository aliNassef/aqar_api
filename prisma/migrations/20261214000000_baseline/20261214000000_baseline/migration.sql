-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."listing_type" AS ENUM ('rent', 'ownership', 'invest');

-- CreateEnum
CREATE TYPE "public"."property_status" AS ENUM ('available', 'reserved', 'sold', 'rented');

-- CreateEnum
CREATE TYPE "public"."property_type" AS ENUM ('apartment', 'villa');

-- CreateTable
CREATE TABLE "public"."properties" (
    "id" BIGSERIAL NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" DECIMAL(10,8) NOT NULL,
    "longitude" DECIMAL(11,8) NOT NULL,
    "bedrooms" INTEGER DEFAULT 1,
    "floor" INTEGER DEFAULT 1,
    "bathrooms" INTEGER DEFAULT 1,
    "listing_type" "public"."listing_type" NOT NULL,
    "unit_type" "public"."property_type" NOT NULL,
    "status" "public"."property_status" NOT NULL DEFAULT 'available',
    "resident_area_id" BIGINT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "area_sqm" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."properties_images" (
    "id" BIGSERIAL NOT NULL,
    "property_id" BIGINT NOT NULL,
    "image_url" TEXT NOT NULL,

    CONSTRAINT "properties_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."resident_areas" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "resident_areas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_resident_area_id_fkey" FOREIGN KEY ("resident_area_id") REFERENCES "public"."resident_areas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."properties_images" ADD CONSTRAINT "properties_images_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
