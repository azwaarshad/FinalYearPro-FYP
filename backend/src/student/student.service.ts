
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) {}

  // Find the student's profile
  private async findStudentProfile(userId: number) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Student profile not found.');
    }

    return profile;
  }

  // Get student profile
  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        studentProfile: true,
      },
    });

    if (!user || !user.studentProfile) {
      throw new NotFoundException('Student profile not found.');
    }

    return user;
  }

  // Update student profile
  async updateProfile(userId: number, data: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!user || user.role !== 'STUDENT') {
      throw new NotFoundException('Student account not found.');
    }

    const isProfileVisibleToIndustry =
      typeof data.isProfileVisibleToIndustry === 'boolean'
        ? data.isProfileVisibleToIndustry
        : undefined;

    const {
      fullName,
      email,
      mobile,
      university,
      degree,
      currentYear,
      semester,
      cgpa,
      primaryInterests,
      careerGoal,
      preferredWorkType,
      technicalSkills,
      skillsToLearn,
      projectExperience,
    } = data;

    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: {
            fullName,
            email,
          },
        });

        await tx.studentProfile.upsert({
          where: { userId },

          create: {
            userId,
            mobile,
            university,
            degree,
            currentYear,
            semester,
            cgpa,
            primaryInterests,
            careerGoal,
            preferredWorkType,
            technicalSkills,
            skillsToLearn,
            projectExperience,
            isProfileVisibleToIndustry: isProfileVisibleToIndustry ?? false,
          },

          update: {
            mobile,
            university,
            degree,
            currentYear,
            semester,
            cgpa,
            primaryInterests,
            careerGoal,
            preferredWorkType,
            technicalSkills,
            skillsToLearn,
            projectExperience,
            ...(isProfileVisibleToIndustry !== undefined && {
              isProfileVisibleToIndustry,
            }),
          },
        });
      });

      return this.getProfile(userId);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This email address is already registered.',
        );
      }

      throw error;
    }
  }

  // ==========================================
  // CURRENT SKILLS
  // ==========================================

  // Get all current skills
  async getSkills(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.studentSkill.findMany({
      where: {
        studentProfileId: profile.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Add a current skill
  async addSkill(userId: number, data: any) {
    const profile = await this.findStudentProfile(userId);

    const name = String(data.name || '').trim();
    const category = String(data.category || '').trim();
    const level = String(data.level || '').trim();

    if (!name || !category || !level) {
      throw new BadRequestException(
        'Skill name, category and level are required.',
      );
    }

    if (
      !['Technical', 'Professional', 'Communication', 'Other'].includes(category)
    ) {
      throw new BadRequestException('Invalid skill category.');
    }

    if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
      throw new BadRequestException('Invalid proficiency level.');
    }

    try {
      return await this.prisma.studentSkill.create({
        data: {
          studentProfileId: profile.id,
          name,
          category,
          level,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This skill already exists in your list.',
        );
      }

      throw error;
    }
  }

  // Update skill proficiency
  async updateSkill(userId: number, skillId: number, level: string) {
    const profile = await this.findStudentProfile(userId);

    if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
      throw new BadRequestException('Invalid proficiency level.');
    }

    const result = await this.prisma.studentSkill.updateMany({
      where: {
        id: skillId,
        studentProfileId: profile.id,
      },
      data: {
        level,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Skill not found.');
    }

    return this.prisma.studentSkill.findUnique({
      where: { id: skillId },
    });
  }

  // Delete a current skill
  async deleteSkill(userId: number, skillId: number) {
    const profile = await this.findStudentProfile(userId);

    const result = await this.prisma.studentSkill.deleteMany({
      where: {
        id: skillId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Skill not found.');
    }

    return {
      message: 'Skill deleted successfully.',
    };
  }

  // ==========================================
  // LEARNING GOALS
  // ==========================================

  // Get all learning goals
  async getLearningGoals(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.studentLearningGoal.findMany({
      where: {
        studentProfileId: profile.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Add a learning goal
  async addLearningGoal(userId: number, name: string) {
    const profile = await this.findStudentProfile(userId);

    const trimmedName = String(name || '').trim();

    if (!trimmedName) {
      throw new BadRequestException(
        'Learning goal name is required.',
      );
    }

    try {
      return await this.prisma.studentLearningGoal.create({
        data: {
          studentProfileId: profile.id,
          name: trimmedName,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This learning goal already exists.',
        );
      }

      throw error;
    }
  }

  // Delete a learning goal
  async deleteLearningGoal(userId: number, goalId: number) {
    const profile = await this.findStudentProfile(userId);

    const result = await this.prisma.studentLearningGoal.deleteMany({
      where: {
        id: goalId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Learning goal not found.');
    }

    return {
      message: 'Learning goal deleted successfully.',
    };
  }

  // ================================
  // CAREER MILESTONES
  // ================================

  async getCareerMilestones(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.careerMilestone.findMany({
      where: { studentProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addCareerMilestone(userId: number, data: any) {
    const profile = await this.findStudentProfile(userId);

    const title = String(data.title || '').trim();

    if (!title) {
      throw new BadRequestException('Milestone title is required.');
    }

    let targetDate: Date | null = null;

    if (data.targetDate) {
      targetDate = new Date(`${data.targetDate}T00:00:00.000Z`);

      if (Number.isNaN(targetDate.getTime())) {
        throw new BadRequestException('Invalid milestone target date.');
      }
    }

    const semester = data.semester
      ? Number(data.semester)
      : null;

    if (
      semester !== null &&
      (!Number.isInteger(semester) || semester < 1 || semester > 10)
    ) {
      throw new BadRequestException('Semester must be between 1 and 10.');
    }

    return this.prisma.careerMilestone.create({
      data: {
        studentProfileId: profile.id,
        title,
        semester,
        targetDate,
        description: data.description
          ? String(data.description).trim()
          : null,
      },
    });
  }

  async toggleCareerMilestone(userId: number, milestoneId: number) {
    const profile = await this.findStudentProfile(userId);

    const milestone = await this.prisma.careerMilestone.findFirst({
      where: {
        id: milestoneId,
        studentProfileId: profile.id,
      },
    });

    if (!milestone) {
      throw new NotFoundException('Career milestone not found.');
    }

    return this.prisma.careerMilestone.update({
      where: { id: milestoneId },
      data: { completed: !milestone.completed },
    });
  }

  async deleteCareerMilestone(userId: number, milestoneId: number) {
    const profile = await this.findStudentProfile(userId);

    const result = await this.prisma.careerMilestone.deleteMany({
      where: {
        id: milestoneId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Career milestone not found.');
    }

    return { message: 'Career milestone deleted successfully.' };
  }

  // ================================
  // CAREER LEARNING TASKS
  // ================================

  async getCareerTasks(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.careerTask.findMany({
      where: { studentProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addCareerTask(userId: number, data: any) {
    const profile = await this.findStudentProfile(userId);

    const title = String(data.title || '').trim();

    if (!title) {
      throw new BadRequestException('Task name is required.');
    }

    const frequency = String(data.frequency || 'Weekly');

    if (!['Weekly', 'Monthly', 'One-time'].includes(frequency)) {
      throw new BadRequestException('Invalid task frequency.');
    }

    let dueDate: Date | null = null;

    if (data.dueDate) {
      dueDate = new Date(`${data.dueDate}T00:00:00.000Z`);

      if (Number.isNaN(dueDate.getTime())) {
        throw new BadRequestException('Invalid task due date.');
      }
    }

    let milestoneId: number | null = null;

    if (data.milestoneId) {
      milestoneId = Number(data.milestoneId);

      if (!Number.isInteger(milestoneId) || milestoneId <= 0) {
        throw new BadRequestException('Invalid milestone.');
      }

      const milestone = await this.prisma.careerMilestone.findFirst({
        where: {
          id: milestoneId,
          studentProfileId: profile.id,
        },
      });

      if (!milestone) {
        throw new BadRequestException(
          'The selected milestone does not exist.',
        );
      }
    }

    return this.prisma.careerTask.create({
      data: {
        studentProfileId: profile.id,
        milestoneId,
        title,
        frequency,
        dueDate,
      },
    });
  }

  async toggleCareerTask(userId: number, taskId: number) {
    const profile = await this.findStudentProfile(userId);

    const task = await this.prisma.careerTask.findFirst({
      where: {
        id: taskId,
        studentProfileId: profile.id,
      },
    });

    if (!task) {
      throw new NotFoundException('Learning task not found.');
    }

    return this.prisma.careerTask.update({
      where: { id: taskId },
      data: { completed: !task.completed },
    });
  }

  async deleteCareerTask(userId: number, taskId: number) {
    const profile = await this.findStudentProfile(userId);

    const result = await this.prisma.careerTask.deleteMany({
      where: {
        id: taskId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Learning task not found.');
    }

    return { message: 'Learning task deleted successfully.' };
  }

  // ================================
  // STUDENT PROJECTS
  // ================================

  async getProjects(userId: number) {
    const profile = await this.findStudentProfile(userId);

    const projects = await this.prisma.studentProject.findMany({
      where: { studentProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });

    return projects.map((project) => ({
      ...project,
      technologies: project.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    }));
  }

  async addProject(userId: number, data: any) {
    const profile = await this.findStudentProfile(userId);

    const title = String(data.title || '').trim();
    const category = String(data.category || '').trim();
    const description = String(data.description || '').trim();

    if (!title || !category || !description) {
      throw new BadRequestException(
        'Project title, category and description are required.',
      );
    }

    const allowedCategories = [
      'Web Development',
      'Mobile Application',
      'Artificial Intelligence',
      'Data Science',
      'Cybersecurity',
      'Software Engineering',
      'Other',
    ];

    if (!allowedCategories.includes(category)) {
      throw new BadRequestException('Invalid project category.');
    }

    const allowedStatuses = ['Planned', 'In Progress', 'Completed'];
    const status = String(data.status || 'In Progress');

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid project status.');
    }

    const technologies = Array.isArray(data.technologies)
      ? data.technologies.map((item: unknown) => String(item).trim()).filter(Boolean)
      : String(data.technologies || '')
          .split(',')
          .map((item: string) => item.trim())
          .filter(Boolean);

    if (technologies.length === 0) {
      throw new BadRequestException(
        'At least one technology is required.',
      );
    }

    const parseDate = (value: any, fieldName: string) => {
      if (!value) return null;

      const date = new Date(`${value}T00:00:00.000Z`);

      if (Number.isNaN(date.getTime())) {
        throw new BadRequestException(`Invalid ${fieldName}.`);
      }

      return date;
    };

    const startDate = parseDate(data.startDate, 'start date');
    const completionDate = parseDate(
      data.completionDate,
      'completion date',
    );

    if (
      startDate &&
      completionDate &&
      completionDate < startDate
    ) {
      throw new BadRequestException(
        'Completion date cannot be before the start date.',
      );
    }

    const project = await this.prisma.studentProject.create({
      data: {
        studentProfileId: profile.id,
        title,
        category,
        description,
        technologies: technologies.join(','),
        status,
        githubLink: data.githubLink
          ? String(data.githubLink).trim()
          : null,
        liveLink: data.liveLink
          ? String(data.liveLink).trim()
          : null,
        startDate,
        completionDate,
      },
    });

    return {
      ...project,
      technologies,
    };
  }

  async updateProject(
    userId: number,
    projectId: number,
    data: any,
  ) {
    const profile = await this.findStudentProfile(userId);

    const existingProject = await this.prisma.studentProject.findFirst({
      where: {
        id: projectId,
        studentProfileId: profile.id,
      },
    });

    if (!existingProject) {
      throw new NotFoundException('Project not found.');
    }

    const title =
      data.title !== undefined
        ? String(data.title).trim()
        : existingProject.title;

    const category =
      data.category !== undefined
        ? String(data.category).trim()
        : existingProject.category;

    const description =
      data.description !== undefined
        ? String(data.description).trim()
        : existingProject.description;

    if (!title || !category || !description) {
      throw new BadRequestException(
        'Project title, category and description are required.',
      );
    }

    const allowedCategories = [
      'Web Development',
      'Mobile Application',
      'Artificial Intelligence',
      'Data Science',
      'Cybersecurity',
      'Software Engineering',
      'Other',
    ];

    if (!allowedCategories.includes(category)) {
      throw new BadRequestException('Invalid project category.');
    }

    const status =
      data.status !== undefined
        ? String(data.status)
        : existingProject.status;

    if (!['Planned', 'In Progress', 'Completed'].includes(status)) {
      throw new BadRequestException('Invalid project status.');
    }

    let technologies = existingProject.technologies;

    if (data.technologies !== undefined) {
      const items = Array.isArray(data.technologies)
        ? data.technologies
        : String(data.technologies).split(',');

      technologies = items
        .map((item: unknown) => String(item).trim())
        .filter(Boolean)
        .join(',');

      if (!technologies) {
        throw new BadRequestException(
          'At least one technology is required.',
        );
      }
    }

    const parseDate = (value: any, fieldName: string) => {
      if (!value) return null;

      const date = new Date(`${value}T00:00:00.000Z`);

      if (Number.isNaN(date.getTime())) {
        throw new BadRequestException(`Invalid ${fieldName}.`);
      }

      return date;
    };

    const startDate =
      data.startDate !== undefined
        ? parseDate(data.startDate, 'start date')
        : existingProject.startDate;

    const completionDate =
      data.completionDate !== undefined
        ? parseDate(data.completionDate, 'completion date')
        : existingProject.completionDate;

    if (
      startDate &&
      completionDate &&
      completionDate < startDate
    ) {
      throw new BadRequestException(
        'Completion date cannot be before the start date.',
      );
    }

    const updatedProject = await this.prisma.studentProject.update({
      where: { id: projectId },
      data: {
        title,
        category,
        description,
        technologies,
        status,
        githubLink:
          data.githubLink !== undefined
            ? data.githubLink
              ? String(data.githubLink).trim()
              : null
            : existingProject.githubLink,
        liveLink:
          data.liveLink !== undefined
            ? data.liveLink
              ? String(data.liveLink).trim()
              : null
            : existingProject.liveLink,
        startDate,
        completionDate,
      },
    });

    return {
      ...updatedProject,
      technologies: updatedProject.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
  }

  async deleteProject(userId: number, projectId: number) {
    const profile = await this.findStudentProfile(userId);

    const result = await this.prisma.studentProject.deleteMany({
      where: {
        id: projectId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Project not found.');
    }

    return { message: 'Project deleted successfully.' };
  }

  // ==============================
  // STUDENT INTERNSHIPS
  // ==============================

  private parseInternshipDate(value: any): Date | null {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date provided.');
    }

    return date;
  }

  async getInternships(userId: number) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Student profile not found.');
    }

    return this.prisma.studentInternship.findMany({
      where: { studentProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addInternship(userId: number, data: any) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Student profile not found.');
    }

    if (!data.company?.trim() || !data.role?.trim()) {
      throw new BadRequestException(
        'Company name and internship role are required.',
      );
    }

    const allowedWorkTypes = ['On-site', 'Remote', 'Hybrid'];
    const allowedStatuses = [
      'Interested',
      'Applied',
      'Interview',
      'Selected',
      'Rejected',
    ];

    const workType = data.workType || 'On-site';
    const status = data.status || 'Interested';

    if (!allowedWorkTypes.includes(workType)) {
      throw new BadRequestException('Invalid work type.');
    }

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid application status.');
    }

    const applicationDate = this.parseInternshipDate(data.applicationDate);
    const deadline = this.parseInternshipDate(data.deadline);

    if (
      applicationDate &&
      deadline &&
      deadline < applicationDate
    ) {
      throw new BadRequestException(
        'Deadline cannot be earlier than application date.',
      );
    }

    return this.prisma.studentInternship.create({
      data: {
        studentProfileId: profile.id,
        company: data.company.trim(),
        role: data.role.trim(),
        location: data.location || null,
        workType,
        applicationDate,
        deadline,
        status,
        description: data.description || null,
        applicationLink: data.applicationLink || null,
      },
    });
  }

  async updateInternship(
    userId: number,
    internshipId: number,
    data: any,
  ) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Student profile not found.');
    }

    const existing = await this.prisma.studentInternship.findFirst({
      where: {
        id: internshipId,
        studentProfileId: profile.id,
      },
    });

    if (!existing) {
      throw new NotFoundException('Internship record not found.');
    }

    if (!data.company?.trim() || !data.role?.trim()) {
      throw new BadRequestException(
        'Company name and internship role are required.',
      );
    }

    const allowedWorkTypes = ['On-site', 'Remote', 'Hybrid'];
    const allowedStatuses = [
      'Interested',
      'Applied',
      'Interview',
      'Selected',
      'Rejected',
    ];

    const workType = data.workType || 'On-site';
    const status = data.status || 'Interested';

    if (!allowedWorkTypes.includes(workType)) {
      throw new BadRequestException('Invalid work type.');
    }

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid application status.');
    }

    const applicationDate = this.parseInternshipDate(data.applicationDate);
    const deadline = this.parseInternshipDate(data.deadline);

    if (
      applicationDate &&
      deadline &&
      deadline < applicationDate
    ) {
      throw new BadRequestException(
        'Deadline cannot be earlier than application date.',
      );
    }

    return this.prisma.studentInternship.update({
      where: { id: internshipId },
      data: {
        company: data.company.trim(),
        role: data.role.trim(),
        location: data.location || null,
        workType,
        applicationDate,
        deadline,
        status,
        description: data.description || null,
        applicationLink: data.applicationLink || null,
      },
    });
  }

  async deleteInternship(userId: number, internshipId: number) {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Student profile not found.');
    }

    const result = await this.prisma.studentInternship.deleteMany({
      where: {
        id: internshipId,
        studentProfileId: profile.id,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('Internship record not found.');
    }

    return { message: 'Internship record deleted successfully.' };
  }

  // ==============================
  // STUDENT RESUME
  // ==============================

  private parseResumeDate(value: any): Date | null {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid resume date provided.');
    }

    return date;
  }

  async getResume(userId: number) {
    const studentProfile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!studentProfile) {
      throw new NotFoundException('Student profile not found.');
    }

    const resume = await this.prisma.resumeProfile.findUnique({
      where: { studentProfileId: studentProfile.id },
      include: {
        education: { orderBy: { createdAt: 'asc' } },
        experience: { orderBy: { createdAt: 'asc' } },
        certifications: { orderBy: { createdAt: 'asc' } },
      },
    });

    return resume;
  }

  async saveResume(userId: number, data: any) {
    const studentProfile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!studentProfile) {
      throw new NotFoundException('Student profile not found.');
    }

    if (!data.fullName?.trim() || !data.email?.trim()) {
      throw new BadRequestException(
        'Full name and email address are required.',
      );
    }

    const education = Array.isArray(data.education) ? data.education : [];
    const experience = Array.isArray(data.experience) ? data.experience : [];
    const certifications = Array.isArray(data.certifications)
      ? data.certifications
      : [];

    for (const item of education) {
      if (!item.institution?.trim() || !item.degree?.trim()) {
        throw new BadRequestException(
          'Every education entry requires an institution and degree.',
        );
      }

      const startYear = item.startYear ? Number(item.startYear) : null;
      const endYear = item.endYear ? Number(item.endYear) : null;

      if (
        (startYear !== null && (!Number.isInteger(startYear) || startYear < 1950 || startYear > 2100)) ||
        (endYear !== null && (!Number.isInteger(endYear) || endYear < 1950 || endYear > 2100))
      ) {
        throw new BadRequestException('Invalid education year.');
      }

      if (startYear && endYear && endYear < startYear) {
        throw new BadRequestException(
          'Education end year cannot be earlier than start year.',
        );
      }
    }

    for (const item of experience) {
      if (!item.organization?.trim() || !item.position?.trim()) {
        throw new BadRequestException(
          'Every experience entry requires an organization and position.',
        );
      }

      const startDate = this.parseResumeDate(item.startDate);
      const endDate = this.parseResumeDate(item.endDate);

      if (startDate && endDate && endDate < startDate) {
        throw new BadRequestException(
          'Experience end date cannot be earlier than start date.',
        );
      }
    }

    for (const item of certifications) {
      if (!item.name?.trim()) {
        throw new BadRequestException(
          'Every certification requires a name.',
        );
      }

      this.parseResumeDate(item.issueDate);
    }

    const resume = await this.prisma.resumeProfile.upsert({
      where: {
        studentProfileId: studentProfile.id,
      },
      create: {
        studentProfileId: studentProfile.id,
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone || null,
        location: data.location || null,
        headline: data.headline || null,
        summary: data.summary || null,
        linkedIn: data.linkedIn || null,
        github: data.github || null,
        portfolio: data.portfolio || null,
      },
      update: {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone || null,
        location: data.location || null,
        headline: data.headline || null,
        summary: data.summary || null,
        linkedIn: data.linkedIn || null,
        github: data.github || null,
        portfolio: data.portfolio || null,
      },
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.resumeEducation.deleteMany({
        where: { resumeProfileId: resume.id },
      });

      await tx.resumeExperience.deleteMany({
        where: { resumeProfileId: resume.id },
      });

      await tx.resumeCertification.deleteMany({
        where: { resumeProfileId: resume.id },
      });

      if (education.length > 0) {
        await tx.resumeEducation.createMany({
          data: education.map((item: any) => ({
            resumeProfileId: resume.id,
            institution: item.institution.trim(),
            degree: item.degree.trim(),
            startYear: item.startYear ? Number(item.startYear) : null,
            endYear: item.endYear ? Number(item.endYear) : null,
            details: item.details || null,
          })),
        });
      }

      if (experience.length > 0) {
        await tx.resumeExperience.createMany({
          data: experience.map((item: any) => ({
            resumeProfileId: resume.id,
            organization: item.organization.trim(),
            position: item.position.trim(),
            startDate: this.parseResumeDate(item.startDate),
            endDate: this.parseResumeDate(item.endDate),
            description: item.description || null,
          })),
        });
      }

      if (certifications.length > 0) {
        await tx.resumeCertification.createMany({
          data: certifications.map((item: any) => ({
            resumeProfileId: resume.id,
            name: item.name.trim(),
            issuer: item.issuer || null,
            issueDate: this.parseResumeDate(item.issueDate),
            credentialLink: item.credentialLink || null,
          })),
        });
      }
    });

    return this.getResume(userId);
  }

  async saveResumeFile(
    userId: number,
    file: {
      originalname: string;
      path: string;
      mimetype: string;
      size: number;
    },
  ) {
    const profile = await this.findStudentProfile(userId);

    const resume = await this.prisma.resumeProfile.findUnique({
      where: { studentProfileId: profile.id },
    });

    if (!resume) {
      throw new NotFoundException(
        'Please save your resume details before uploading a file.',
      );
    }

    return this.prisma.resumeProfile.update({
      where: { studentProfileId: profile.id },
      data: {
        resumeFileName: file.originalname,
        resumeFilePath: file.path,
        resumeFileType: file.mimetype,
        resumeFileSize: file.size,
      },
      select: {
        resumeFileName: true,
        resumeFileType: true,
        resumeFileSize: true,
      },
    });
  }

  async getResumeFile(userId: number) {
    const profile = await this.findStudentProfile(userId);

    const resume = await this.prisma.resumeProfile.findUnique({
      where: { studentProfileId: profile.id },
      select: {
        resumeFileName: true,
        resumeFilePath: true,
        resumeFileType: true,
        resumeFileSize: true,
      },
    });

    if (!resume?.resumeFilePath) {
      throw new NotFoundException('No resume file has been uploaded.');
    }

    return resume;
  }

  async clearResumeFile(userId: number) {
    const profile = await this.findStudentProfile(userId);

    const resume = await this.prisma.resumeProfile.findUnique({
      where: { studentProfileId: profile.id },
    });

    if (!resume?.resumeFilePath) {
      throw new NotFoundException('No resume file has been uploaded.');
    }

    await this.prisma.resumeProfile.update({
      where: { studentProfileId: profile.id },
      data: {
        resumeFileName: null,
        resumeFilePath: null,
        resumeFileType: null,
        resumeFileSize: null,
      },
    });

    return { message: 'Resume file deleted successfully.' };
  }

  // ==========================================
  // DATA FOR GENERATED RESUME PDF
  // ==========================================

  async getResumePdfData(userId: number) {
    const [resume, skills, projects, profile] = await Promise.all([
      this.getResume(userId),
      this.getSkills(userId),
      this.getProjects(userId),
      this.getProfile(userId),
    ]);

    if (!resume) {
      throw new NotFoundException(
        'Please save your resume details before generating a PDF.',
      );
    }

    return {
      personalDetails: {
        fullName: resume.fullName,
        email: resume.email,
        phone: resume.phone,
        location: resume.location,
        headline: resume.headline,
        summary: resume.summary,
        linkedIn: resume.linkedIn,
        github: resume.github,
        portfolio: resume.portfolio,
      },

      education: resume.education,

      experience: resume.experience,

      certifications: resume.certifications,

      skills,

      projects,

      studentProfile: profile.studentProfile,
    };
  }

  // ==========================================
  // INDUSTRY PROJECT OPPORTUNITIES
  // ==========================================

  // Get published projects from approved and active industry accounts.
  // Only the current student's participation is returned with each project.
  async getIndustryProjects(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.industryProject.findMany({
      where: {
        status: 'PUBLISHED',
        industry: {
          user: {
            role: 'INDUSTRY',
            approvalStatus: 'APPROVED',
            isActive: true,
          },
        },
      },
      include: {
        industry: {
          select: {
            companyName: true,
            industryType: true,
            website: true,
          },
        },
        participations: {
          where: { studentProfileId: profile.id },
          select: {
            id: true,
            status: true,
            message: true,
            appliedAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Express interest in an industry-posted project and ensure the industry is notified.
  async expressInterestInIndustryProject(
    userId: number,
    projectId: number,
    message?: string,
  ) {
    const profile = await this.findStudentProfile(userId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      throw new BadRequestException('Invalid industry project.');
    }

    const project = await this.prisma.industryProject.findFirst({
      where: {
        id: projectId,
        status: 'PUBLISHED',
        industry: {
          user: {
            role: 'INDUSTRY',
            approvalStatus: 'APPROVED',
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        title: true,
        industryProfileId: true,
        industry: {
          select: {
            notifyProjectSubmissions: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(
        'This industry project is no longer available.',
      );
    }

    let participation;
    let alreadyExpressedInterest = false;

    try {
      participation = await this.prisma.projectParticipation.create({
        data: {
          projectId: project.id,
          studentProfileId: profile.id,
          message: message?.trim() || null,
        },
        select: {
          id: true,
          projectId: true,
          studentProfileId: true,
          status: true,
          message: true,
          appliedAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        alreadyExpressedInterest = true;

        participation = await this.prisma.projectParticipation.findUnique({
          where: {
            projectId_studentProfileId: {
              projectId: project.id,
              studentProfileId: profile.id,
            },
          },
          select: {
            id: true,
            projectId: true,
            studentProfileId: true,
            status: true,
            message: true,
            appliedAt: true,
            updatedAt: true,
          },
        });

        if (!participation) {
          throw error;
        }
      } else {
        throw error;
      }
    }

    // Check/create the notification separately so a notification failure
    // does not erase the participation. A later duplicate submission can
    // retry notification creation for the existing participation.
    if (project.industry.notifyProjectSubmissions) {
      const notificationMessage =
        `A student has expressed interest in your project "${project.title}". ` +
        `Participation reference: ${participation.id}.`;

      const existingNotification = await this.prisma.notification.findFirst({
        where: {
          industryProfileId: project.industryProfileId,
          title: 'New Project Interest',
          message: notificationMessage,
        },
        select: { id: true },
      });

      if (!existingNotification) {
        await this.prisma.notification.create({
          data: {
            industryProfileId: project.industryProfileId,
            title: 'New Project Interest',
            message: notificationMessage,
          },
        });
      }
    }

    if (alreadyExpressedInterest) {
      throw new ConflictException(
        'You have already expressed interest in this project. Your notification has been checked.',
      );
    }

    return participation;
  }

  // Get only the current student's industry project participation records.
  async getMyIndustryProjectParticipation(userId: number) {
    const profile = await this.findStudentProfile(userId);

    return this.prisma.projectParticipation.findMany({
      where: { studentProfileId: profile.id },
      include: {
        project: {
          include: {
            industry: {
              select: {
                companyName: true,
                industryType: true,
                website: true,
              },
            },
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }
}
