
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';
import { AuthModule } from './auth/auth.module.js';
import { AdminModule } from './admin/admin.module.js';
import { StudentModule } from './student/student.module.js';
import { MentorModule } from './mentor/mentor.module.js';
import { FeedbackModule } from './feedback/feedback.module.js';
import { InterviewModule } from './interview/interview.module.js';
import { IndustryModule } from './industry/industry.module.js';

@Module({
  imports: [
    AuthModule,
    AdminModule,
    StudentModule,
    MentorModule,
    FeedbackModule,
    InterviewModule,
    IndustryModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
