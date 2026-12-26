-- DropForeignKey
ALTER TABLE "properties" DROP CONSTRAINT "properties_resident_area_id_fkey";

-- DropForeignKey
ALTER TABLE "properties_images" DROP CONSTRAINT "properties_images_property_id_fkey";

-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "properties_images" ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "resident_areas" ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "properties_resident_area_id_idx" ON "properties"("resident_area_id");

-- CreateIndex
CREATE INDEX "properties_created_at_id_idx" ON "properties"("created_at", "id");

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_resident_area_id_fkey" FOREIGN KEY ("resident_area_id") REFERENCES "resident_areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties_images" ADD CONSTRAINT "properties_images_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;
