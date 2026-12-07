-- SQLite changes a column default by rebuilding its table.
PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
ALTER TABLE "BusinessSettings" RENAME TO "BusinessSettings_old";
CREATE TABLE "BusinessSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'singleton',
    "businessName" TEXT NOT NULL DEFAULT 'Golden Glam Wig Installs',
    "studioLabel" TEXT NOT NULL DEFAULT 'Bergsjön Private Studio',
    "address" TEXT NOT NULL DEFAULT 'Bergsjön, 415 67 Gothenburg, Sweden',
    "contactPhone" TEXT,
    "contactEmail" TEXT,
    "instagramHandle" TEXT NOT NULL DEFAULT 'fitnight_agyei',
    "depositPercent" INTEGER NOT NULL DEFAULT 50,
    "swishLink" TEXT,
    "swishLabel" TEXT,
    "paypalLink" TEXT,
    "otherPaymentLink" TEXT,
    "otherPaymentLabel" TEXT,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "BusinessSettings" ("id", "businessName", "studioLabel", "address", "contactPhone", "contactEmail", "instagramHandle", "depositPercent", "swishLink", "swishLabel", "paypalLink", "otherPaymentLink", "otherPaymentLabel", "updatedAt")
SELECT "id", "businessName", "studioLabel", "address", "contactPhone", "contactEmail", "instagramHandle", CASE WHEN "depositPercent" = 25 THEN 50 ELSE "depositPercent" END, "swishLink", "swishLabel", "paypalLink", "otherPaymentLink", "otherPaymentLabel", "updatedAt"
FROM "BusinessSettings_old";
DROP TABLE "BusinessSettings_old";
COMMIT;
PRAGMA foreign_keys=ON;
