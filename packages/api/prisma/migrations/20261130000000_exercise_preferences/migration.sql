-- AlterTable
ALTER TABLE "HealthProfile" ADD COLUMN     "exerciseActivities" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "exerciseDaysPerWeek" INTEGER,
ADD COLUMN     "exerciseEquipment" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "exerciseIntensity" TEXT,
ADD COLUMN     "exerciseLimitations" TEXT,
ADD COLUMN     "exerciseLocation" TEXT,
ADD COLUMN     "exerciseMinutes" INTEGER;

-- AlterTable
ALTER TABLE "GeneratedPlan" ADD COLUMN     "exerciseNotice" TEXT;

