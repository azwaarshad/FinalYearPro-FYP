-- CreateTable
CREATE TABLE `MockInterview` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentProfileId` INTEGER NOT NULL,
    `jobRole` VARCHAR(191) NOT NULL,
    `interviewType` VARCHAR(191) NOT NULL,
    `difficulty` VARCHAR(191) NOT NULL,
    `totalQuestions` INTEGER NOT NULL DEFAULT 5,
    `status` VARCHAR(191) NOT NULL DEFAULT 'IN_PROGRESS',
    `totalScore` DOUBLE NULL,
    `overallFeedback` TEXT NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InterviewQuestion` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `interviewId` INTEGER NOT NULL,
    `question` TEXT NOT NULL,
    `answer` TEXT NULL,
    `score` DOUBLE NULL,
    `evaluation` TEXT NULL,
    `improvementTips` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MockInterview` ADD CONSTRAINT `MockInterview_studentProfileId_fkey` FOREIGN KEY (`studentProfileId`) REFERENCES `StudentProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InterviewQuestion` ADD CONSTRAINT `InterviewQuestion_interviewId_fkey` FOREIGN KEY (`interviewId`) REFERENCES `MockInterview`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
