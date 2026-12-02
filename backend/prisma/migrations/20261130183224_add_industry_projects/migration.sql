-- CreateTable
CREATE TABLE `IndustryProject` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `industryProfileId` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `duration` VARCHAR(191) NULL,
    `deadline` DATETIME(3) NULL,
    `description` TEXT NOT NULL,
    `requirements` TEXT NOT NULL,
    `technologies` TEXT NULL,
    `deliverables` TEXT NULL,
    `difficulty` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PUBLISHED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `IndustryProject_industryProfileId_idx`(`industryProfileId`),
    INDEX `IndustryProject_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectParticipation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `projectId` INTEGER NOT NULL,
    `studentProfileId` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'INTERESTED',
    `message` TEXT NULL,
    `appliedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ProjectParticipation_studentProfileId_idx`(`studentProfileId`),
    UNIQUE INDEX `ProjectParticipation_projectId_studentProfileId_key`(`projectId`, `studentProfileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `IndustryProject` ADD CONSTRAINT `IndustryProject_industryProfileId_fkey` FOREIGN KEY (`industryProfileId`) REFERENCES `IndustryProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectParticipation` ADD CONSTRAINT `ProjectParticipation_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `IndustryProject`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectParticipation` ADD CONSTRAINT `ProjectParticipation_studentProfileId_fkey` FOREIGN KEY (`studentProfileId`) REFERENCES `StudentProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
