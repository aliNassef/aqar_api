-- DropForeignKey
ALTER TABLE "properties" DROP CONSTRAINT "properties_resident_area_id_fkey";

-- AlterTable
ALTER TABLE "properties" ALTER COLUMN "resident_area_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "resident_areas_name_key" ON "resident_areas"("name");

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_resident_area_id_fkey" FOREIGN KEY ("resident_area_id") REFERENCES "resident_areas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
