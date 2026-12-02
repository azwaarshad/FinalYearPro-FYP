import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';

import { MentorService } from './mentor.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UserRole } from '../../generated/prisma/client.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
  };
}

@Controller('mentor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MENTOR)
export class MentorController {
  constructor(
    private readonly mentorService: MentorService,
  ) {}

  @Get('students')
  getAssignedStudents(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.mentorService.getAssignedStudents(
      req.user.id,
    );
  }
  @Get('progress')
getAssignedStudentProgress(
  @Req() req: AuthenticatedRequest,
) {
  return this.mentorService.getAssignedStudentProgress(
    req.user.id,
  );
}
}

