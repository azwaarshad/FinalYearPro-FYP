
import { Module } from '@nestjs/common';

import { StudentController } from './student.controller.js';
import { StudentService } from './student.service.js';

import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  imports: [AuthModule],
  controllers: [StudentController],
  providers: [StudentService, PrismaService],
})
export class StudentModule {}
