import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Req,
  UseGuards,
  BadRequestException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { Request } from 'express';

import { FeedbackService } from './feedback.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UserRole } from '../../generated/prisma/client.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
  };
}

@Controller('feedback')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FeedbackController {
  constructor(
    private readonly feedbackService: FeedbackService,
  ) {}

  @Post()
  @Roles(UserRole.MENTOR)
  createFeedback(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      studentIdentifier: string;
      category: string;
      feedback: string;
      recommendedSteps?: string;
    },
  ) {
    if (
      !body.studentIdentifier?.trim() ||
      !body.category?.trim() ||
      !body.feedback?.trim()
    ) {
      throw new BadRequestException(
        'Student, category and feedback are required.',
      );
    }

    return this.feedbackService.createFeedback(
      req.user.id,
      body.studentIdentifier.trim(),
      body.category.trim(),
      body.feedback.trim(),
      body.recommendedSteps?.trim(),
    );
  }

  @Get('mentor')
  @Roles(UserRole.MENTOR)
  getMentorFeedback(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.feedbackService.getMentorFeedback(
      req.user.id,
    );
  }

  @Get('student')
  @Roles(UserRole.STUDENT)
  getStudentFeedback(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.feedbackService.getStudentFeedback(
      req.user.id,
    );
  }
  @Get('notifications')
@Roles(UserRole.STUDENT)
getStudentNotifications(@Req() req: AuthenticatedRequest) {
  return this.feedbackService.getStudentNotifications(req.user.id);
}

@Patch('notifications/:id/read')
@Roles(UserRole.STUDENT)
markNotificationAsRead(
  @Req() req: AuthenticatedRequest,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.feedbackService.markNotificationAsRead(req.user.id, id);
}

}