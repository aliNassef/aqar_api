-- AlterTable
ALTER TABLE "properties_images" ADD COLUMN     "bytes" INTEGER,
ADD COLUMN     "format" TEXT,
ADD COLUMN     "height" INTEGER,
ADD COLUMN     "is_primary" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "public_id" TEXT NOT NULL,
ADD COLUMN     "width" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "properties_images_public_id_key" ON "properties_images"("public_id");

-- CreateIndex
CREATE INDEX "properties_images_property_id_is_primary_position_idx" ON "properties_images"("property_id", "is_primary", "position");

-- At most one primary image per property (Prisma cannot express partial indexes).
CREATE UNIQUE INDEX "properties_images_one_primary_per_property_key"
ON "properties_images"("property_id") WHERE "is_primary";
