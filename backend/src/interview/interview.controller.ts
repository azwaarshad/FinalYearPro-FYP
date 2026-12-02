import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';

import { Request } from 'express';
import { InterviewService } from './interview.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { UserRole } from '../../generated/prisma/client.js';

interface AuthenticatedRequest extends Request {
  user: { id: number };
}

@Controller('interviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STUDENT)
export class InterviewController {
  constructor(private readonly interviewService: InterviewService) {}

  @Post()
  createInterview(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      jobRole: string;
      interviewType: string;
      difficulty: string;
      totalQuestions: number;
    },
  ) {
    if (
      !body.jobRole?.trim() ||
      !body.interviewType?.trim() ||
      !body.difficulty?.trim()
    ) {
      throw new BadRequestException(
        'Job role, interview type and difficulty are required.',
      );
    }

    return this.interviewService.createInterview(
      req.user.id,
      body.jobRole,
      body.interviewType,
      body.difficulty,
      Number(body.totalQuestions),
    );
  }

  @Get()
  getStudentInterviews(@Req() req: AuthenticatedRequest) {
    return this.interviewService.getStudentInterviews(req.user.id);
  }

  @Get(':id')
  getInterviewById(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewService.getInterviewById(req.user.id, id);
  }

  @Patch(':id/questions/:questionId/answer')
submitAnswer(
  @Req() req: AuthenticatedRequest,
  @Param('id', ParseIntPipe) id: number,
  @Param('questionId', ParseIntPipe) questionId: number,
  @Body() body: { answer: string },
) {
  return this.interviewService.submitAnswer(
    req.user.id,
    id,
    questionId,
    body.answer,
  );
}
@Post(':id/questions/:questionId/evaluate')
evaluateAnswer(
  @Req() req: AuthenticatedRequest,
  @Param('id', ParseIntPipe) id: number,
  @Param('questionId', ParseIntPipe) questionId: number,
) {
  return this.interviewService.evaluateAnswer(
    req.user.id,
    id,
    questionId,
  );
}
@Post(':id/complete')
completeInterview(
  @Req() req: AuthenticatedRequest,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.interviewService.completeInterview(
    req.user.id,
    id,
  );
}
}