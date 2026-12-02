-- AlterTable
ALTER TABLE `industryprofile` ADD COLUMN `contactPhone` VARCHAR(191) NULL,
    ADD COLUMN `notifyInternshipApplications` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `notifyProjectSubmissions` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `notifyStudentMatching` BOOLEAN NOT NULL DEFAULT true;
