
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';

import {
  UserRole,
  ApprovalStatus,
} from '../../generated/prisma/client.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // SIGNUP
  async signup(dto: SignupDto) {
    const email = dto.email.toLowerCase().trim();

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const role = dto.role as UserRole;

    const isStudent = role === UserRole.STUDENT;
    const isMentor = role === UserRole.MENTOR;

    const approvalStatus = isStudent
      ? ApprovalStatus.APPROVED
      : ApprovalStatus.PENDING;

    try {
      const user = await this.prisma.user.create({
        data: {
          fullName: dto.fullName.trim(),
          email,
          passwordHash: hashedPassword,
          role,

          approvalStatus,

          isActive: isStudent,

          ...(isStudent && {
            studentProfile: {
              create: {
                university: dto.university,
                department: dto.department,
                semester: dto.semester,
              },
            },
          }),

          ...(isMentor && {
            mentorProfile: {
              create: {
                designation: dto.designation,
                department: dto.department,
              },
            },
          }),

          ...(!isStudent && !isMentor && {
            industryProfile: {
              create: {
                companyName: dto.companyName,
                industryType: dto.industryType,
                website: dto.website,
                description: dto.description,
              },
            },
          }),
        },

        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          approvalStatus: true,
          isActive: true,
        },
      });

      // Only approved students receive an access token at signup.
      let accessToken: string | null = null;

      if (isStudent) {
        accessToken = await this.jwtService.signAsync({
          sub: user.id,
          email: user.email,
          role: user.role,
        });
      }

      return {
        message: isStudent
          ? 'Student account created successfully'
          : 'Registration submitted. Awaiting admin approval.',

        accessToken,
        user,
      };

    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  // LOGIN
  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    if (user.approvalStatus === ApprovalStatus.PENDING) {
      throw new UnauthorizedException(
        'Your account is awaiting admin approval.',
      );
    }

    if (user.approvalStatus === ApprovalStatus.REJECTED) {
      throw new UnauthorizedException(
        'Your account registration has been rejected. Please contact the administrator.',
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account is inactive. Please contact the administrator.',
      );
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      message: 'Login successful',
      accessToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }
}
