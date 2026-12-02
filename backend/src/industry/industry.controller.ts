
import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Req,
  UseGuards,
  BadRequestException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { Request } from 'express';

import { IndustryService } from './industry.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UserRole } from '../../generated/prisma/client.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
  };
}

@Controller('industry')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.INDUSTRY)
export class IndustryController {
  constructor(
    private readonly industryService: IndustryService,
  ) {}

  @Get('profile')
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.industryService.getProfile(req.user.id);
  }

  @Patch('profile')
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      companyName: string;
      industryType: string;
      website?: string;
      description: string;
      contactPhone?: string;
      notifyInternshipApplications?: boolean;
      notifyProjectSubmissions?: boolean;
      notifyStudentMatching?: boolean;
    },
  ) {
    if (
      !body.companyName?.trim() ||
      !body.industryType?.trim() ||
      !body.description?.trim()
    ) {
      throw new BadRequestException(
        'Company name, industry sector and description are required.',
      );
    }

    return this.industryService.updateProfile(
      req.user.id,
      {
        companyName: body.companyName.trim(),
        industryType: body.industryType.trim(),
        website: body.website?.trim() || undefined,
        description: body.description.trim(),
        contactPhone: body.contactPhone,
        notifyInternshipApplications:
          body.notifyInternshipApplications,
        notifyProjectSubmissions:
          body.notifyProjectSubmissions,
        notifyStudentMatching:
          body.notifyStudentMatching,
      },
    );
  }

  @Post('internships')
  createInternship(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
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
    if (
      !body.title?.trim() ||
      !body.department?.trim() ||
      !body.description?.trim() ||
      !body.workType?.trim()
    ) {
      throw new BadRequestException(
        'Title, department, work arrangement and description are required.',
      );
    }

    return this.industryService.createInternship(req.user.id, {
      ...body,
      title: body.title.trim(),
      department: body.department.trim(),
      description: body.description.trim(),
    });
  }

  @Get('internships')
  getInternships(@Req() req: AuthenticatedRequest) {
    return this.industryService.getInternships(req.user.id);
  }

  @Delete('internships/:id')
  deleteInternship(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.industryService.deleteInternship(req.user.id, id);
  }

  @Post('projects')
  createProject(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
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
    if (
      !body.title?.trim() ||
      !body.category?.trim() ||
      !body.description?.trim() ||
      !body.requirements?.trim()
    ) {
      throw new BadRequestException(
        'Title, category, description and requirements are required.',
      );
    }

    return this.industryService.createProject(req.user.id, {
      ...body,
      title: body.title.trim(),
      category: body.category.trim(),
      description: body.description.trim(),
      requirements: body.requirements.trim(),
    });
  }

  @Get('projects')
  getProjects(@Req() req: AuthenticatedRequest) {
    return this.industryService.getProjects(req.user.id);
  }

  // View students who expressed interest in a project
  @Get('projects/:id/participants')
  getProjectParticipants(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.industryService.getProjectParticipants(
      req.user.id,
      id,
    );
  }

  // Accept or reject a student's participation
  @Patch('projects/:projectId/participants/:participationId/status')
  updateProjectParticipationStatus(
    @Req() req: AuthenticatedRequest,
    @Param('projectId', ParseIntPipe) projectId: number,
    @Param('participationId', ParseIntPipe) participationId: number,
    @Body() body: { status: string },
  ) {
    if (!body.status?.trim()) {
      throw new BadRequestException('Status is required.');
    }

    return this.industryService.updateProjectParticipationStatus(
      req.user.id,
      projectId,
      participationId,
      body.status.trim().toUpperCase(),
    );
  }

  @Delete('projects/:id')
  deleteProject(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.industryService.deleteProject(req.user.id, id);
  }

  @Get('students')
  getVisibleStudents(@Req() req: AuthenticatedRequest) {
    return this.industryService.getVisibleStudents(req.user.id, {});
  }

  // ==========================================
  // INDUSTRY NOTIFICATIONS
  // ==========================================

  // Get all notifications for the logged-in industry.
  @Get('notifications')
  getIndustryNotifications(@Req() req: AuthenticatedRequest) {
    return this.industryService.getIndustryNotifications(req.user.id);
  }

  // Mark an industry notification as read.
  @Patch('notifications/:id/read')
  markIndustryNotificationAsRead(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.industryService.markIndustryNotificationAsRead(
      req.user.id,
      id,
    );
  }
}
