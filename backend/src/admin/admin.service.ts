
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  UserRole,
  ApprovalStatus,
} from '../../generated/prisma/client.js';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // GET ALL REGISTERED USERS
  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        approvalStatus: true,
        isActive: true,
        createdAt: true,

        studentProfile: {
          select: {
            id: true,
            university: true,
            department: true,
            degree: true,
            currentYear: true,
          },
        },

        mentorProfile: {
          select: {
            id: true,
            designation: true,
            department: true,
          },
        },

        industryProfile: {
          select: {
            id: true,
            companyName: true,
            industryType: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // DEACTIVATE USER
  async deactivateUser(id: number, adminId: number) {
    if (id === adminId) {
      throw new BadRequestException(
        'You cannot deactivate your own administrator account.',
      );
    }

    const result = await this.prisma.user.updateMany({
      where: {
        id,
        role: {
          not: UserRole.ADMIN,
        },
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Active non-administrator account not found.',
      );
    }

    return {
      message: 'Account deactivated successfully. Historical records have been preserved.',
    };
  }

  // REACTIVATE USER
  async reactivateUser(id: number) {
    const result = await this.prisma.user.updateMany({
      where: {
        id,
        role: {
          not: UserRole.ADMIN,
        },
        approvalStatus: ApprovalStatus.APPROVED,
        isActive: false,
      },
      data: {
        isActive: true,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Inactive approved non-administrator account not found.',
      );
    }

    return {
      message: 'Account reactivated successfully.',
    };
  }

  // GET PENDING APPLICATIONS
  async getPendingApplications() {
    return this.prisma.user.findMany({
      where: {
        role: {
          in: [UserRole.MENTOR, UserRole.INDUSTRY],
        },
        approvalStatus: ApprovalStatus.PENDING,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        approvalStatus: true,
        createdAt: true,
        mentorProfile: true,
        industryProfile: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // APPROVE APPLICATION
  async approveApplication(id: number) {
    const result = await this.prisma.user.updateMany({
      where: {
        id,
        role: {
          in: [UserRole.MENTOR, UserRole.INDUSTRY],
        },
        approvalStatus: ApprovalStatus.PENDING,
      },
      data: {
        approvalStatus: ApprovalStatus.APPROVED,
        isActive: true,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Pending application not found.',
      );
    }

    return {
      message: 'Application approved successfully.',
    };
  }

  // REJECT APPLICATION
  async rejectApplication(id: number) {
    const result = await this.prisma.user.updateMany({
      where: {
        id,
        role: {
          in: [UserRole.MENTOR, UserRole.INDUSTRY],
        },
        approvalStatus: ApprovalStatus.PENDING,
      },
      data: {
        approvalStatus: ApprovalStatus.REJECTED,
        isActive: false,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Pending application not found.',
      );
    }

    return {
      message: 'Application rejected successfully.',
    };
  }

  // GET STUDENTS FOR MENTOR ASSIGNMENT
  async getStudentsForAssignment() {
    return this.prisma.user.findMany({
      where: {
        role: UserRole.STUDENT,
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        studentProfile: {
          select: {
            id: true,
            university: true,
            department: true,
            degree: true,
            currentYear: true,
            mentorAssignments: {
              select: {
                id: true,
                mentor: {
                  select: {
                    user: {
                      select: {
                        fullName: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        fullName: 'asc',
      },
    });
  }

  // GET APPROVED MENTORS FOR ASSIGNMENT
  async getMentorsForAssignment() {
    return this.prisma.user.findMany({
      where: {
        role: UserRole.MENTOR,
        approvalStatus: ApprovalStatus.APPROVED,
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        mentorProfile: {
          select: {
            id: true,
            designation: true,
            department: true,
            assignedStudents: {
              select: {
                id: true,
              },
            },
          },
        },
      },
      orderBy: {
        fullName: 'asc',
      },
    });
  }

  // ASSIGN STUDENT TO MENTOR
  async assignStudentToMentor(
    mentorProfileId: number,
    studentProfileId: number,
  ) {
    if (!mentorProfileId || !studentProfileId) {
      throw new BadRequestException(
        'Mentor and student are required.',
      );
    }

    const mentor = await this.prisma.mentorProfile.findFirst({
      where: {
        id: mentorProfileId,
        user: {
          role: UserRole.MENTOR,
          approvalStatus: ApprovalStatus.APPROVED,
          isActive: true,
        },
      },
    });

    if (!mentor) {
      throw new NotFoundException(
        'Approved mentor not found.',
      );
    }

    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: studentProfileId,
        user: {
          role: UserRole.STUDENT,
          isActive: true,
        },
      },
    });

    if (!student) {
      throw new NotFoundException(
        'Student not found.',
      );
    }

    const existing = await this.prisma.mentorAssignment.findUnique({
      where: {
        mentorProfileId_studentProfileId: {
          mentorProfileId,
          studentProfileId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException(
        'This student is already assigned to this mentor.',
      );
    }

    return this.prisma.mentorAssignment.create({
      data: {
        mentorProfileId,
        studentProfileId,
      },
      include: {
        mentor: {
          include: {
            user: {
              select: {
                fullName: true,
                email: true,
              },
            },
          },
        },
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
    });
  }
}
