import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  UserRole,
  ApprovalStatus,
} from '../../generated/prisma/client.js';

@Injectable()
export class FeedbackService {
  constructor(private readonly prisma: PrismaService) {}

  async createFeedback(
    userId: number,
    studentIdentifier: string,
    category: string,
    feedback: string,
    recommendedSteps?: string,
  ) {
    const mentor = await this.prisma.mentorProfile.findFirst({
      where: {
        userId,
        user: {
          role: UserRole.MENTOR,
          approvalStatus: ApprovalStatus.APPROVED,
          isActive: true,
        },
      },
    });

    if (!mentor) {
      throw new ForbiddenException('Mentor account is not approved.');
    }

    const student = await this.prisma.studentProfile.findFirst({
      where: {
        OR: [
          { user: { email: studentIdentifier } },
          { id: Number(studentIdentifier) || -1 },
        ],
      },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found.');
    }

    const assignment = await this.prisma.mentorAssignment.findFirst({
      where: {
        mentorProfileId: mentor.id,
        studentProfileId: student.id,
      },
    });

    if (!assignment) {
      throw new ForbiddenException(
        'You can only send feedback to students assigned to you.',
      );
    }

    const savedFeedback = await this.prisma.mentorFeedback.create({
  data: {
    mentorProfileId: mentor.id,
    studentProfileId: student.id,
    category,
    feedback,
    recommendedSteps,
  },
});

await this.prisma.notification.create({
  data: {
    studentProfileId: student.id,
    title: 'New Mentor Feedback',
    message: `Your mentor has submitted new feedback in ${category}.`,
  },
});

return savedFeedback;
  }

  async getMentorFeedback(userId: number) {
    const mentor = await this.prisma.mentorProfile.findFirst({
      where: {
        userId,
        user: {
          role: UserRole.MENTOR,
          approvalStatus: ApprovalStatus.APPROVED,
          isActive: true,
        },
      },
    });

    if (!mentor) {
      throw new ForbiddenException('Mentor account is not approved.');
    }

    return this.prisma.mentorFeedback.findMany({
      where: {
        mentorProfileId: mentor.id,
      },
      include: {
        student: {
          include: {
            user: {
              select: {
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getStudentFeedback(userId: number) {
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        userId,
        user: {
          role: UserRole.STUDENT,
          isActive: true,
        },
      },
    });

    if (!student) {
      throw new ForbiddenException('Student profile not found.');
    }

    return this.prisma.mentorFeedback.findMany({
      where: {
        studentProfileId: student.id,
      },
      include: {
        mentor: {
          include: {
            user: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getStudentNotifications(userId: number) {
  const student = await this.prisma.studentProfile.findFirst({
    where: {
      userId,
      user: {
        role: UserRole.STUDENT,
        isActive: true,
      },
    },
  });

  if (!student) {
    throw new ForbiddenException('Student profile not found.');
  }

  return this.prisma.notification.findMany({
    where: {
      studentProfileId: student.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

async markNotificationAsRead(userId: number, notificationId: number) {
  const student = await this.prisma.studentProfile.findFirst({
    where: {
      userId,
      user: {
        role: UserRole.STUDENT,
        isActive: true,
      },
    },
  });

  if (!student) {
    throw new ForbiddenException('Student profile not found.');
  }

  const notification = await this.prisma.notification.findFirst({
    where: {
      id: notificationId,
      studentProfileId: student.id,
    },
  });

  if (!notification) {
    throw new NotFoundException('Notification not found.');
  }

  return this.prisma.notification.update({
    where: {
      id: notification.id,
    },
    data: {
      isRead: true,
    },
  });
}
}