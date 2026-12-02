import { Module } from '@nestjs/common';

import { MentorController } from './mentor.controller.js';
import { MentorService } from './mentor.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  controllers: [MentorController],
  providers: [MentorService, PrismaService],
})
export class MentorModule {}