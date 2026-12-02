
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  UserRole,
  ApprovalStatus,
} from '../../generated/prisma/client.js';

interface IndustryProfileData {
  companyName: string;
  industryType: string;
  website?: string;
  description: string;
  contactPhone?: string;
  notifyInternshipApplications?: boolean;
  notifyProjectSubmissions?: boolean;
  notifyStudentMatching?: boolean;
}

@Injectable()
export class IndustryService {
  constructor(private readonly prisma: PrismaService) {}

  private async verifyIndustry(userId: number) {
    const industry = await this.prisma.industryProfile.findFirst({
      where: {
        userId,
        user: {
          role: UserRole.INDUSTRY,
          approvalStatus: ApprovalStatus.APPROVED,
          isActive: true,
        },
      },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    });

    if (!industry) {
      throw new ForbiddenException(
        'Industry account is not approved or profile was not found.',
      );
    }

    return industry;
  }

  async getProfile(userId: number) {
    return this.verifyIndustry(userId);
  }

  async updateProfile(userId: number, data: IndustryProfileData) {
    await this.verifyIndustry(userId);

    return this.prisma.industryProfile.update({
      where: { userId },
      data: {
        companyName: data.companyName,
        industryType: data.industryType,
        website: data.website || null,
        description: data.description,

        ...(data.contactPhone !== undefined && {
          contactPhone: data.contactPhone || null,
        }),

        ...(data.notifyInternshipApplications !== undefined && {
          notifyInternshipApplications: data.notifyInternshipApplications,
        }),

        ...(data.notifyProjectSubmissions !== undefined && {
          notifyProjectSubmissions: data.notifyProjectSubmissions,
        }),

        ...(data.notifyStudentMatching !== undefined && {
          notifyStudentMatching: data.notifyStudentMatching,
        }),
      },
      include: {
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    });
  }

  async createInternship(
    userId: number,
    data: {
      title: string;
      department: string;
      location?: string;
      workType: string;
      duration?: string;
      deadline?: string;
      description: string;
      skills?: string[];
      applicationLink?: string;
    },
  ) {
    const industry = await this.verifyIndustry(userId);

    return this.prisma.industryInternship.create({
      data: {
        industryProfileId: industry.id,
        title: data.title,
        department: data.department,
        location: data.location || null,
        workType: data.workType,
        duration: data.duration || null,
        deadline: data.deadline
          ? new Date(`${data.deadline}T23:59:59`)
          : null,
        description: data.description,
        skills: data.skills?.join(',') || null,
        applicationLink: data.applicationLink || null,
      },
    });
  }

  async getInternships(userId: number) {
    const industry = await this.verifyIndustry(userId);

    return this.prisma.industryInternship.findMany({
      where: {
        industryProfileId: industry.id,
      },
      include: {
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async deleteInternship(userId: number, internshipId: number) {
    const industry = await this.verifyIndustry(userId);

    const internship = await this.prisma.industryInternship.findFirst({
      where: {
        id: internshipId,
        industryProfileId: industry.id,
      },
    });

    if (!internship) {
      throw new NotFoundException('Internship not found.');
    }

    return this.prisma.industryInternship.delete({
      where: {
        id: internship.id,
      },
    });
  }

  async createProject(
    userId: number,
    data: {
      title: string;
      category: string;
      duration?: string;
      deadline?: string;
      description: string;
      requirements: string;
      technologies?: string[];
      deliverables?: string;
      difficulty?: string;
    },
  ) {
    const industry = await this.verifyIndustry(userId);

    return this.prisma.industryProject.create({
      data: {
        industryProfileId: industry.id,
        title: data.title,
        category: data.category,
        duration: data.duration || null,
        deadline: data.deadline
          ? new Date(`${data.deadline}T23:59:59`)
          : null,
        description: data.description,
        requirements: data.requirements,
        technologies: data.technologies?.join(',') || null,
        deliverables: data.deliverables || null,
        difficulty: data.difficulty || null,
      },
    });
  }

  async getProjects(userId: number) {
    const industry = await this.verifyIndustry(userId);

    return this.prisma.industryProject.findMany({
      where: {
        industryProfileId: industry.id,
      },
      include: {
        _count: {
          select: {
            participations: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async deleteProject(userId: number, projectId: number) {
    const industry = await this.verifyIndustry(userId);

    const project = await this.prisma.industryProject.findFirst({
      where: {
        id: projectId,
        industryProfileId: industry.id,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found.');
    }

    return this.prisma.industryProject.delete({
      where: {
        id: project.id,
      },
    });
  }

  // GET PARTICIPANTS FOR AN INDUSTRY PROJECT
  async getProjectParticipants(userId: number, projectId: number) {
    const industry = await this.verifyIndustry(userId);

    const project = await this.prisma.industryProject.findFirst({
      where: {
        id: projectId,
        industryProfileId: industry.id,
      },
      select: {
        id: true,
        title: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found.');
    }

    const participations =
      await this.prisma.projectParticipation.findMany({
        where: {
          projectId: project.id,
        },
        include: {
          student: {
            select: {
              id: true,
              isProfileVisibleToIndustry: true,
              university: true,
              department: true,
              degree: true,
              currentYear: true,
              primaryInterests: true,
              careerGoal: true,
              preferredWorkType: true,
              technicalSkills: true,
              skills: {
                select: {
                  name: true,
                  category: true,
                  level: true,
                },
              },
              user: {
                select: {
                  fullName: true,
                },
              },
            },
          },
        },
        orderBy: {
          appliedAt: 'desc',
        },
      });

    return {
      project,
      participants: participations.map((participation) => {
        const student = participation.student;
        const profileVisible = student.isProfileVisibleToIndustry;

        return {
          id: participation.id,
          projectId: participation.projectId,
          status: participation.status,
          message: participation.message,
          appliedAt: participation.appliedAt,
          updatedAt: participation.updatedAt,

          student: profileVisible
            ? {
                profileVisible: true,
                id: student.id,
                fullName: student.user.fullName,
                university: student.university,
                department: student.department,
                degree: student.degree,
                currentYear: student.currentYear,
                primaryInterests: student.primaryInterests,
                careerGoal: student.careerGoal,
                preferredWorkType: student.preferredWorkType,
                technicalSkills: student.technicalSkills,
                skills: student.skills,
              }
            : {
                profileVisible: false,
                message:
                  'This student has not enabled Industry Profile Visibility.',
              },
        };
      }),
    };
  }

  // ACCEPT OR REJECT A STUDENT'S PARTICIPATION
  async updateProjectParticipationStatus(
    userId: number,
    projectId: number,
    participationId: number,
    status: string,
  ) {
    const industry = await this.verifyIndustry(userId);

    if (!['ACCEPTED', 'REJECTED'].includes(status)) {
      throw new BadRequestException(
        'Status must be ACCEPTED or REJECTED.',
      );
    }

    const project = await this.prisma.industryProject.findFirst({
      where: {
        id: projectId,
        industryProfileId: industry.id,
      },
      select: {
        id: true,
        title: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found.');
    }

    const participation =
      await this.prisma.projectParticipation.findFirst({
        where: {
          id: participationId,
          projectId: project.id,
        },
      });

    if (!participation) {
      throw new NotFoundException(
        'Student participation request not found for this project.',
      );
    }

    if (participation.status === status) {
      return participation;
    }

    const updatedParticipation =
      await this.prisma.projectParticipation.update({
        where: {
          id: participation.id,
        },
        data: {
          status,
        },
      });

    await this.prisma.notification.create({
      data: {
        studentProfileId: participation.studentProfileId,
        title:
          status === 'ACCEPTED'
            ? 'Project Participation Accepted'
            : 'Project Participation Rejected',
        message:
          status === 'ACCEPTED'
            ? `Your participation request for "${project.title}" has been accepted by the industry.`
            : `Your participation request for "${project.title}" has been rejected by the industry.`,
      },
    });

    return updatedParticipation;
  }

  async getVisibleStudents(
    userId: number,
    filters: {
      search?: string;
      skill?: string;
      careerGoal?: string;
    },
  ) {
    await this.verifyIndustry(userId);

    const where: any = {
      isProfileVisibleToIndustry: true,
      user: {
        role: UserRole.STUDENT,
        approvalStatus: ApprovalStatus.APPROVED,
        isActive: true,
      },
    };

    if (filters.search?.trim()) {
      const searchTerm = filters.search.trim();

      where.OR = [
        {
          user: {
            fullName: {
              contains: searchTerm,
            },
          },
        },
        {
          technicalSkills: {
            contains: searchTerm,
          },
        },
        {
          primaryInterests: {
            contains: searchTerm,
          },
        },
        {
          careerGoal: {
            contains: searchTerm,
          },
        },
        {
          skills: {
            some: {
              name: {
                contains: searchTerm,
              },
            },
          },
        },
      ];
    }

    if (filters.skill?.trim()) {
      const skillTerm = filters.skill.trim();

      where.AND = [
        {
          OR: [
            {
              technicalSkills: {
                contains: skillTerm,
              },
            },
            {
              skills: {
                some: {
                  name: {
                    contains: skillTerm,
                  },
                },
              },
            },
          ],
        },
      ];
    }

    if (filters.careerGoal?.trim()) {
      where.careerGoal = {
        contains: filters.careerGoal.trim(),
      };
    }

    return this.prisma.studentProfile.findMany({
      where,
      select: {
        id: true,
        university: true,
        department: true,
        degree: true,
        currentYear: true,
        primaryInterests: true,
        careerGoal: true,
        preferredWorkType: true,
        technicalSkills: true,

        user: {
          select: {
            fullName: true,
          },
        },

        skills: {
          select: {
            name: true,
            category: true,
            level: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // ==========================================
  // INDUSTRY NOTIFICATIONS
  // ==========================================

  // Get notifications belonging to the logged-in industry.
  async getIndustryNotifications(userId: number) {
    const industry = await this.verifyIndustry(userId);

    const notifications = await this.prisma.notification.findMany({
      where: {
        industryProfileId: industry.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const unreadCount = notifications.filter(
      (notification) => !notification.isRead,
    ).length;

    return {
      notifications,
      unreadCount,
    };
  }

  // Mark an industry notification as read.
  async markIndustryNotificationAsRead(
    userId: number,
    notificationId: number,
  ) {
    const industry = await this.verifyIndustry(userId);

    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        industryProfileId: industry.id,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found.');
    }

    if (notification.isRead) {
      return notification;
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
