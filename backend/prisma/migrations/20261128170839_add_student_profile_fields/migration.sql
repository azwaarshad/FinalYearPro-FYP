-- AlterTable
ALTER TABLE `studentprofile` ADD COLUMN `careerGoal` TEXT NULL,
    ADD COLUMN `cgpa` DOUBLE NULL,
    ADD COLUMN `currentYear` VARCHAR(191) NULL,
    ADD COLUMN `degree` VARCHAR(191) NULL,
    ADD COLUMN `mobile` VARCHAR(191) NULL,
    ADD COLUMN `preferredWorkType` VARCHAR(191) NULL,
    ADD COLUMN `primaryInterests` TEXT NULL,
    ADD COLUMN `projectExperience` TEXT NULL,
    ADD COLUMN `skillsToLearn` TEXT NULL,
    ADD COLUMN `technicalSkills` TEXT NULL;
