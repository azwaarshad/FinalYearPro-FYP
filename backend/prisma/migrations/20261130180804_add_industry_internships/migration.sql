-- CreateTable
CREATE TABLE `IndustryInternship` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `industryProfileId` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `department` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `workType` VARCHAR(191) NOT NULL,
    `duration` VARCHAR(191) NULL,
    `deadline` DATETIME(3) NULL,
    `description` TEXT NOT NULL,
    `skills` TEXT NULL,
    `applicationLink` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PUBLISHED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `IndustryInternship_industryProfileId_idx`(`industryProfileId`),
    INDEX `IndustryInternship_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InternshipApplication` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `internshipId` INTEGER NOT NULL,
    `studentProfileId` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `coverLetter` TEXT NULL,
    `appliedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `InternshipApplication_studentProfileId_idx`(`studentProfileId`),
    UNIQUE INDEX `InternshipApplication_internshipId_studentProfileId_key`(`internshipId`, `studentProfileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `IndustryInternship` ADD CONSTRAINT `IndustryInternship_industryProfileId_fkey` FOREIGN KEY (`industryProfileId`) REFERENCES `IndustryProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InternshipApplication` ADD CONSTRAINT `InternshipApplication_internshipId_fkey` FOREIGN KEY (`internshipId`) REFERENCES `IndustryInternship`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InternshipApplication` ADD CONSTRAINT `InternshipApplication_studentProfileId_fkey` FOREIGN KEY (`studentProfileId`) REFERENCES `StudentProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
