-- CreateTable
CREATE TABLE `ResumeProfile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentProfileId` INTEGER NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `headline` TEXT NULL,
    `summary` TEXT NULL,
    `linkedIn` VARCHAR(191) NULL,
    `github` VARCHAR(191) NULL,
    `portfolio` VARCHAR(191) NULL,
    `resumeFileName` VARCHAR(191) NULL,
    `resumeFilePath` VARCHAR(191) NULL,
    `resumeFileType` VARCHAR(191) NULL,
    `resumeFileSize` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ResumeProfile_studentProfileId_key`(`studentProfileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ResumeEducation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `resumeProfileId` INTEGER NOT NULL,
    `institution` VARCHAR(191) NOT NULL,
    `degree` VARCHAR(191) NOT NULL,
    `startYear` INTEGER NULL,
    `endYear` INTEGER NULL,
    `details` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ResumeExperience` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `resumeProfileId` INTEGER NOT NULL,
    `organization` VARCHAR(191) NOT NULL,
    `position` VARCHAR(191) NOT NULL,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `description` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ResumeCertification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `resumeProfileId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `issuer` VARCHAR(191) NULL,
    `issueDate` DATETIME(3) NULL,
    `credentialLink` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ResumeProfile` ADD CONSTRAINT `ResumeProfile_studentProfileId_fkey` FOREIGN KEY (`studentProfileId`) REFERENCES `StudentProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ResumeEducation` ADD CONSTRAINT `ResumeEducation_resumeProfileId_fkey` FOREIGN KEY (`resumeProfileId`) REFERENCES `ResumeProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ResumeExperience` ADD CONSTRAINT `ResumeExperience_resumeProfileId_fkey` FOREIGN KEY (`resumeProfileId`) REFERENCES `ResumeProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ResumeCertification` ADD CONSTRAINT `ResumeCertification_resumeProfileId_fkey` FOREIGN KEY (`resumeProfileId`) REFERENCES `ResumeProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
