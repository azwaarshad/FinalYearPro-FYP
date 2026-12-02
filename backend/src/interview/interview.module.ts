import { Module } from '@nestjs/common';

import { InterviewController } from './interview.controller.js';
import { InterviewService } from './interview.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  controllers: [InterviewController],
  providers: [InterviewService, PrismaService],
})
export class InterviewModule {}