
import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  ParseIntPipe,
  UseGuards,
  Body,
  BadRequestException,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { AdminService } from './admin.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UserRole } from '../../generated/prisma/client.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
  ) {}

  // GET ALL USERS
  @Get('users')
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  // DEACTIVATE USER
  @Patch('users/:id/deactivate')
  deactivateUser(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adminService.deactivateUser(
      id,
      request.user.id,
    );
  }

  // REACTIVATE USER
  @Patch('users/:id/reactivate')
  reactivateUser(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.adminService.reactivateUser(id);
  }

  // GET PENDING APPLICATIONS
  @Get('applications')
  getPendingApplications() {
    return this.adminService.getPendingApplications();
  }

  // APPROVE APPLICATION
  @Patch('applications/:id/approve')
  approveApplication(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.adminService.approveApplication(id);
  }

  // REJECT APPLICATION
  @Patch('applications/:id/reject')
  rejectApplication(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.adminService.rejectApplication(id);
  }

  // GET STUDENTS FOR ASSIGNMENT
  @Get('assignment/students')
  getStudentsForAssignment() {
    return this.adminService.getStudentsForAssignment();
  }

  // GET MENTORS FOR ASSIGNMENT
  @Get('assignment/mentors')
  getMentorsForAssignment() {
    return this.adminService.getMentorsForAssignment();
  }

  // ASSIGN STUDENT TO MENTOR
  @Post('assignment')
  assignStudentToMentor(
    @Body()
    body: {
      mentorProfileId: number;
      studentProfileId: number;
    },
  ) {
    const mentorProfileId = Number(
      body.mentorProfileId,
    );

    const studentProfileId = Number(
      body.studentProfileId,
    );

    if (
      !Number.isInteger(mentorProfileId) ||
      mentorProfileId <= 0 ||
      !Number.isInteger(studentProfileId) ||
      studentProfileId <= 0
    ) {
      throw new BadRequestException(
        'Valid mentor and student profile IDs are required.',
      );
    }

    return this.adminService.assignStudentToMentor(
      mentorProfileId,
      studentProfileId,
    );
  }
}
