
import {
  Controller,
  Get,
  Put,
  Post,
  Patch,
  Delete,
  Body,
  Req,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Res,
  StreamableFile,
  NotFoundException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, createReadStream, unlinkSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Response } from 'express';

import { Request } from 'express';

import { StudentService } from './student.service.js';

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

@Controller('student')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STUDENT)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  // ==========================================
  // STUDENT PROFILE
  // ==========================================

  @Get('profile')
  getProfile(@Req() request: AuthenticatedRequest) {
    return this.studentService.getProfile(request.user.id);
  }

  @Put('profile')
  updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: any,
  ) {
    return this.studentService.updateProfile(
      request.user.id,
      body,
    );
  }

  // ==========================================
  // CURRENT SKILLS
  // ==========================================

  // Get all current skills
  @Get('skills')
  getSkills(@Req() request: AuthenticatedRequest) {
    return this.studentService.getSkills(request.user.id);
  }

  // Add a new skill
  @Post('skills')
  addSkill(
    @Req() request: AuthenticatedRequest,
    @Body() body: any,
  ) {
    return this.studentService.addSkill(
      request.user.id,
      body,
    );
  }

  // Update skill proficiency
  @Patch('skills/:id')
  updateSkill(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body('level') level: string,
  ) {
    return this.studentService.updateSkill(
      request.user.id,
      id,
      level,
    );
  }

  // Delete a skill
  @Delete('skills/:id')
  deleteSkill(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.deleteSkill(
      request.user.id,
      id,
    );
  }

  // ==========================================
  // LEARNING GOALS
  // ==========================================

  // Get all learning goals
  @Get('learning-goals')
  getLearningGoals(@Req() request: AuthenticatedRequest) {
    return this.studentService.getLearningGoals(request.user.id);
  }

  // Add a learning goal
  @Post('learning-goals')
  addLearningGoal(
    @Req() request: AuthenticatedRequest,
    @Body('name') name: string,
  ) {
    return this.studentService.addLearningGoal(
      request.user.id,
      name,
    );
  }

  // Delete a learning goal
  @Delete('learning-goals/:id')
  deleteLearningGoal(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.deleteLearningGoal(
      request.user.id,
      id,
    );
  }

  // ================================
  // CAREER MILESTONES
  // ================================

  @Get('career-milestones')
  getCareerMilestones(@Req() request: AuthenticatedRequest) {
    return this.studentService.getCareerMilestones(request.user.id);
  }

  @Post('career-milestones')
  addCareerMilestone(
    @Req() request: AuthenticatedRequest,
    @Body() body: any,
  ) {
    return this.studentService.addCareerMilestone(request.user.id, body);
  }

  @Patch('career-milestones/:id/toggle')
  toggleCareerMilestone(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.toggleCareerMilestone(request.user.id, id);
  }

  @Delete('career-milestones/:id')
  deleteCareerMilestone(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.deleteCareerMilestone(request.user.id, id);
  }

  // ================================
  // CAREER LEARNING TASKS
  // ================================

  @Get('career-tasks')
  getCareerTasks(@Req() request: AuthenticatedRequest) {
    return this.studentService.getCareerTasks(request.user.id);
  }

  @Post('career-tasks')
  addCareerTask(
    @Req() request: AuthenticatedRequest,
    @Body() body: any,
  ) {
    return this.studentService.addCareerTask(request.user.id, body);
  }

  @Patch('career-tasks/:id/toggle')
  toggleCareerTask(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.toggleCareerTask(request.user.id, id);
  }

  @Delete('career-tasks/:id')
  deleteCareerTask(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.deleteCareerTask(request.user.id, id);
  }


  // ================================
  // STUDENT PROJECTS
  // ================================

  @Get('projects')
  getProjects(@Req() request: AuthenticatedRequest) {
    return this.studentService.getProjects(request.user.id);
  }

  @Post('projects')
  addProject(
    @Req() request: AuthenticatedRequest,
    @Body() body: any,
  ) {
    return this.studentService.addProject(request.user.id, body);
  }

  @Put('projects/:id')
  updateProject(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: any,
  ) {
    return this.studentService.updateProject(
      request.user.id,
      id,
      body,
    );
  }

  @Delete('projects/:id')
  deleteProject(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.studentService.deleteProject(request.user.id, id);
  }

    // ==========================================
  // INDUSTRY PROJECT OPPORTUNITIES
  // ==========================================

  // Browse published projects posted by approved industry accounts.
  @Get('industry-projects')
  getIndustryProjects(@Req() request: AuthenticatedRequest) {
    return this.studentService.getIndustryProjects(request.user.id);
  }

  // View the current student's own interest/submission records.
  // Keep this route before any future parameter-based industry-project routes.
  @Get('industry-projects/my-participation')
  getMyIndustryProjectParticipation(
    @Req() request: AuthenticatedRequest,
  ) {
    return this.studentService.getMyIndustryProjectParticipation(
      request.user.id,
    );
  }

  // Express interest in a published industry project.
  @Post('industry-projects/:id/interest')
  expressInterestInIndustryProject(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { message?: string },
  ) {
    return this.studentService.expressInterestInIndustryProject(
      request.user.id,
      id,
      body?.message,
    );
  }

  // ==============================
  // STUDENT INTERNSHIPS
  // ==============================

  @Get('internships')
  getInternships(@Req() req: any) {
    return this.studentService.getInternships(req.user.id);
  }

  @Post('internships')
  addInternship(@Req() req: any, @Body() body: any) {
    return this.studentService.addInternship(req.user.id, body);
  }

  @Put('internships/:id')
  updateInternship(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.studentService.updateInternship(
      req.user.id,
      Number(id),
      body,
    );
  }

  @Delete('internships/:id')
  deleteInternship(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.studentService.deleteInternship(
      req.user.id,
      Number(id),
    );
  }

    // ==============================
  // STUDENT RESUME
  // ==============================

  @Get('resume')
  getResume(@Req() req: any) {
    return this.studentService.getResume(req.user.id);
  }

  @Put('resume')
  saveResume(@Req() req: any, @Body() body: any) {
    return this.studentService.saveResume(req.user.id, body);
  }


  // ==============================
  // RESUME FILE UPLOAD
  // ==============================

  @Post('resume/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads', 'resumes'),
        filename: (req, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (req, file, callback) => {
        const extension = extname(file.originalname).toLowerCase();

        const allowedTypes: Record<string, string> = {
          '.pdf': 'application/pdf',
          '.doc': 'application/msword',
          '.docx':
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        };

        if (
          !allowedTypes[extension] ||
          allowedTypes[extension] !== file.mimetype
        ) {
          return callback(
            new BadRequestException('Only PDF, DOC and DOCX files are allowed.'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadResumeFile(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Please select a valid resume file.');
    }

    return this.studentService.saveResumeFile(req.user.id, file);
  }

  // ==============================
  // RESUME FILE DOWNLOAD
  // ==============================

  @Get('resume/download')
  async downloadResumeFile(
    @Req() req: AuthenticatedRequest,
  ) {
    const file = await this.studentService.getResumeFile(req.user.id);

    if (!existsSync(file.resumeFilePath!)) {
      throw new NotFoundException('Resume file not found on the server.');
    }

    const safeName = encodeURIComponent(file.resumeFileName || 'resume');

    return new StreamableFile(createReadStream(file.resumeFilePath!), {
      type: file.resumeFileType || 'application/octet-stream',
      disposition: `attachment; filename*=UTF-8''${safeName}`,
    });
  }

  // ==============================
  // RESUME FILE DELETE
  // ==============================

  @Delete('resume/file')
  async deleteResumeFile(
    @Req() req: AuthenticatedRequest,
  ) {
    const file = await this.studentService.getResumeFile(req.user.id);

    if (existsSync(file.resumeFilePath!)) {
      unlinkSync(file.resumeFilePath!);
    }

    return this.studentService.clearResumeFile(req.user.id);
  }


  // ==========================================
  // GENERATE RESUME PDF
  // ==========================================

  @Get('resume/generate-pdf')
  async generateResumePdf(
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    const data = await this.studentService.getResumePdfData(
      req.user.id,
    );

    const PDFDocument = (await import('pdfkit')).default;

    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: 50,
        bottom: 50,
        left: 55,
        right: 55,
      },
      bufferPages: true,
    });

    const fileName = `${data.personalDetails.fullName
      .replace(/[^a-zA-Z0-9]/g, '_')}_Resume.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`,
    );

    doc.pipe(res);

    const pageWidth = 485;

    const addSection = (heading: string) => {
      if (doc.y > 700) {
        doc.addPage();
      }

      doc.moveDown(0.7);
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#17365D')
        .text(heading.toUpperCase());

      doc
        .moveDown(0.2)
        .strokeColor('#D5DEE9')
        .lineWidth(1)
        .moveTo(55, doc.y)
        .lineTo(55 + pageWidth, doc.y)
        .stroke();

      doc.moveDown(0.4);
      doc.fillColor('#333333');
    };

    const addText = (value: unknown, options: any = {}) => {
      if (value === null || value === undefined || String(value).trim() === '') {
        return;
      }

      if (doc.y > 730) {
        doc.addPage();
      }

      doc
        .font('Helvetica')
        .fontSize(9.5)
        .fillColor('#333333')
        .text(String(value), {
          width: pageWidth,
          lineGap: 3,
          ...options,
        });

      doc.moveDown(0.25);
    };

    const person = data.personalDetails;

    // NAME AND CONTACT DETAILS
    doc
      .font('Helvetica-Bold')
      .fontSize(23)
      .fillColor('#17365D')
      .text(person.fullName, { align: 'center' });

    if (person.headline) {
      doc
        .moveDown(0.25)
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#52657D')
        .text(person.headline, { align: 'center' });
    }

    doc.moveDown(0.5);

    const contact = [
      person.email,
      person.phone,
      person.location,
    ].filter(Boolean);

    if (contact.length > 0) {
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#555555')
        .text(contact.join('  |  '), {
          align: 'center',
        });
    }

    const links = [
      person.linkedIn,
      person.github,
      person.portfolio,
    ].filter(Boolean);

    if (links.length > 0) {
      doc
        .moveDown(0.3)
        .fontSize(8.5)
        .text(links.join('  |  '), {
          align: 'center',
          link: undefined,
        });
    }

    doc.moveDown(0.5);

    // PROFESSIONAL SUMMARY
    if (person.summary) {
      addSection('Professional Summary');
      addText(person.summary);
    }

    // SKILLS
    if (data.skills.length > 0) {
      addSection('Skills');

      const skillText = data.skills
        .map((skill) => `${skill.name} (${skill.level})`)
        .join('  •  ');

      addText(skillText);
    }

    // EDUCATION
    if (data.education.length > 0) {
      addSection('Education');

      for (const item of data.education) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#222222')
          .text(item.degree);

        addText(item.institution);

        const years = [
          item.startYear,
          item.endYear,
        ].filter(Boolean);

        if (years.length > 0) {
          addText(years.join(' - '));
        }

        addText(item.details);
      }
    }

    // EXPERIENCE
    if (data.experience.length > 0) {
      addSection('Experience');

      for (const item of data.experience) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#222222')
          .text(item.position);

        addText(item.organization);

        const dates = [
          item.startDate
            ? new Date(item.startDate).toLocaleDateString()
            : null,
          item.endDate
            ? new Date(item.endDate).toLocaleDateString()
            : 'Present',
        ].filter(Boolean);

        if (dates.length > 0) {
          addText(dates.join(' - '));
        }

        addText(item.description);
      }
    }

    // PROJECTS
    if (data.projects.length > 0) {
      addSection('Projects');

      for (const project of data.projects) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#222222')
          .text(project.title);

        addText(project.category);
        addText(project.description);

        const technologies = Array.isArray(project.technologies)
          ? project.technologies.join(', ')
          : project.technologies;

        if (technologies) {
          addText(`Technologies: ${technologies}`);
        }

        addText(project.githubLink);
        addText(project.liveLink);
      }
    }

    // CERTIFICATIONS
    if (data.certifications.length > 0) {
      addSection('Certifications');

      for (const item of data.certifications) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#222222')
          .text(item.name);

        addText(item.issuer);

        if (item.issueDate) {
          addText(
            new Date(item.issueDate).toLocaleDateString(),
          );
        }

        addText(item.credentialLink);
      }
    }

    doc.end();
  }

}
