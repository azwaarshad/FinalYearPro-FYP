import {
  Injectable,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
  UserRole,
  ApprovalStatus,
} from '../../generated/prisma/client.js';

@Injectable()
export class MentorService {
  constructor(private prisma: PrismaService) {}

  async getAssignedStudents(userId: number) {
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
      throw new ForbiddenException(
        'Your mentor account is not approved or does not have a mentor profile.',
      );
    }

    const assignments = await this.prisma.mentorAssignment.findMany({
      where: {
        mentorProfileId: mentor.id,
      },
      include: {
        student: {
          select: {
            id: true,
            userId: true,
            mobile: true,
            university: true,
            department: true,
            degree: true,
            currentYear: true,
            semester: true,
            cgpa: true,
            primaryInterests: true,
            careerGoal: true,
            preferredWorkType: true,
            technicalSkills: true,
            skillsToLearn: true,
            projectExperience: true,
            bio: true,
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
            skills: true,
            learningGoals: true,
          },
        },
      },
      orderBy: {
        assignedAt: 'desc',
      },
    });

    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      assignedAt: assignment.assignedAt,
      student: assignment.student,
    }));
  }
  async getAssignedStudentProgress(userId: number) {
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
    throw new ForbiddenException(
      'Your mentor account is not approved or does not have a mentor profile.',
    );
  }

  const assignments = await this.prisma.mentorAssignment.findMany({
    where: {
      mentorProfileId: mentor.id,
    },
    include: {
      student: {
        select: {
          id: true,
          university: true,
          department: true,
          degree: true,
          currentYear: true,
          careerMilestones: {
            include: {
              tasks: true,
            },
          },
          careerTasks: true,
          skills: true,
          learningGoals: true,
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

  return assignments.map((assignment) => {
    const student = assignment.student;

    const milestones = student.careerMilestones;
    const tasks = student.careerTasks;
    const skills = student.skills;
    const learningGoals = student.learningGoals;

    const completedMilestones = milestones.filter(
      (milestone) => milestone.completed,
    ).length;

    const completedTasks = tasks.filter(
      (task) => task.completed,
    ).length;

    const totalItems = milestones.length + tasks.length;
    const completedItems = completedMilestones + completedTasks;

    const progressPercentage =
      totalItems > 0
        ? Math.round((completedItems / totalItems) * 100)
        : 0;

    return {
      assignmentId: assignment.id,

      student: {
        id: student.id,
        fullName: student.user.fullName,
        email: student.user.email,
        university: student.university,
        department: student.department,
        degree: student.degree,
        currentYear: student.currentYear,
      },

      progress: {
        totalMilestones: milestones.length,
        completedMilestones,
        totalTasks: tasks.length,
        completedTasks,
        progressPercentage,
        totalSkills: skills.length,
        totalLearningGoals: learningGoals.length,
        roadmapCompleted:
          milestones.length > 0 &&
          completedMilestones === milestones.length,
      },
    };
  });
}
}