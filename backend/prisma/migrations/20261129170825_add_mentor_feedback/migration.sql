-- CreateTable
CREATE TABLE `MentorFeedback` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mentorProfileId` INTEGER NOT NULL,
    `studentProfileId` INTEGER NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `feedback` TEXT NOT NULL,
    `recommendedSteps` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MentorFeedback` ADD CONSTRAINT `MentorFeedback_mentorProfileId_fkey` FOREIGN KEY (`mentorProfileId`) REFERENCES `MentorProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MentorFeedback` ADD CONSTRAINT `MentorFeedback_studentProfileId_fkey` FOREIGN KEY (`studentProfileId`) REFERENCES `StudentProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
