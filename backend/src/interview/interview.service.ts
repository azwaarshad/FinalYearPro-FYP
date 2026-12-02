import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import axios from 'axios';

import { PrismaService } from '../prisma/prisma.service.js';
import { UserRole } from '../../generated/prisma/client.js';

@Injectable()
export class InterviewService {
  constructor(private readonly prisma: PrismaService) {}
  
  private readonly ollamaUrl = 'http://localhost:11434/api/generate';
  private readonly ollamaModel = 'qwen2.5:3b';

  private async getStudentProfile(userId: number) {
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        userId,
        user: {
          role: UserRole.STUDENT,
          isActive: true,
          approvalStatus: 'APPROVED',
        },
      },
    });

    if (!student) {
      throw new ForbiddenException('Student profile not found.');
    }

    return student;
  }

  async createInterview(
  userId: number,
  jobRole: string,
  interviewType: string,
  difficulty: string,
  totalQuestions: number,
) {
  const student = await this.getStudentProfile(userId);

  if (
    !jobRole?.trim() ||
    !interviewType?.trim() ||
    !difficulty?.trim()
  ) {
    throw new BadRequestException(
      'Job role, interview type and difficulty are required.',
    );
  }

  if (
    !Number.isInteger(totalQuestions) ||
    totalQuestions < 1 ||
    totalQuestions > 20
  ) {
    throw new BadRequestException(
      'Total questions must be between 1 and 20.',
    );
  }

  const questions = await this.generateInterviewQuestions(
    jobRole,
    interviewType,
    difficulty,
    totalQuestions,
  );

  return this.prisma.mockInterview.create({
    data: {
      studentProfileId: student.id,
      jobRole: jobRole.trim(),
      interviewType: interviewType.trim(),
      difficulty: difficulty.trim(),
      totalQuestions,
      questions: {
        create: questions.map((question: string) => ({
          question,
        })),
      },
    },
    include: {
      questions: true,
    },
  });
}

  async getStudentInterviews(userId: number) {
    const student = await this.getStudentProfile(userId);

    return this.prisma.mockInterview.findMany({
      where: {
        studentProfileId: student.id,
      },
      include: {
        questions: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getInterviewById(userId: number, interviewId: number) {
    const student = await this.getStudentProfile(userId);

    const interview = await this.prisma.mockInterview.findFirst({
      where: {
        id: interviewId,
        studentProfileId: student.id,
      },
      include: {
        questions: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!interview) {
      throw new NotFoundException('Interview not found.');
    }

    return interview;
  }

  async generateInterviewQuestions(
  jobRole: string,
  interviewType: string,
  difficulty: string,
  totalQuestions: number,
) {
  const prompt = `
You are an experienced professional interviewer.

Generate exactly ${totalQuestions} interview questions for the following interview:

Job Role: ${jobRole}
Interview Type: ${interviewType}
Difficulty: ${difficulty}

Requirements:
1. Questions must be relevant to the selected job role.
2. Questions must match the selected difficulty.
3. Avoid duplicate questions.
4. Return only valid JSON.
5. Do not include markdown or explanations.

Use this exact JSON format:

{
  "questions": [
    "First interview question",
    "Second interview question"
  ]
}
`;

  try {
    const response = await axios.post(this.ollamaUrl, {
      model: this.ollamaModel,
      prompt,
      stream: false,
      format: 'json',
      options: {
        temperature: 0.7,
      },
    });

    const result = JSON.parse(response.data.response);

    if (
      !Array.isArray(result.questions) ||
      result.questions.length !== totalQuestions ||
      !result.questions.every(
        (question: unknown) =>
          typeof question === 'string' && question.trim().length > 0,
      )
    ) {
      throw new Error('AI returned an invalid question list.');
    }

    return result.questions;
  } catch (error) {
    console.error('AI question generation failed:', error);

    throw new BadRequestException(
      'Unable to generate interview questions. Please try again.',
    );
  }
}
async submitAnswer(
  userId: number,
  interviewId: number,
  questionId: number,
  answer: string,
) {
  if (!answer?.trim()) {
    throw new BadRequestException('Answer cannot be empty.');
  }

  const interview = await this.getInterviewById(userId, interviewId);

  if (interview.status !== 'IN_PROGRESS') {
    throw new BadRequestException('This interview is no longer active.');
  }

  const question = await this.prisma.interviewQuestion.findFirst({
    where: {
      id: questionId,
      interviewId: interview.id,
    },
  });

  if (!question) {
    throw new NotFoundException('Interview question not found.');
  }

  return this.prisma.interviewQuestion.update({
    where: {
      id: question.id,
    },
    data: {
      answer: answer.trim(),
    },
  });
}
async evaluateAnswer(
  userId: number,
  interviewId: number,
  questionId: number,
) {
  const interview = await this.getInterviewById(userId, interviewId);

  if (interview.status !== 'IN_PROGRESS') {
    throw new BadRequestException('This interview is no longer active.');
  }

  const question = await this.prisma.interviewQuestion.findFirst({
    where: {
      id: questionId,
      interviewId: interview.id,
    },
  });

  if (!question) {
    throw new NotFoundException('Interview question not found.');
  }

  if (!question.answer?.trim()) {
    throw new BadRequestException(
      'Please submit an answer before requesting evaluation.',
    );
  }

  const prompt = `
You are an experienced technical interview evaluator.

Evaluate the following interview answer.

Job Role: ${interview.jobRole}
Interview Type: ${interview.interviewType}
Difficulty: ${interview.difficulty}

Question:
${question.question}

Student Answer:
${question.answer}

Evaluate the answer objectively.

Return ONLY valid JSON using this structure:

{
  "score": 0,
  "relevance": "Explanation of relevance",
  "technicalAccuracy": "Explanation of technical accuracy",
  "strengths": "What the student did well",
  "weaknesses": "What needs improvement",
  "improvedAnswer": "Suggested improved answer"
}

Rules:
- Score must be between 0 and 10.
- Do not give full marks for incomplete answers.
- Do not invent facts.
- Consider the selected difficulty.
- Use constructive and professional feedback.
`;

  try {
    const response = await axios.post(this.ollamaUrl, {
      model: this.ollamaModel,
      prompt,
      stream: false,
      format: 'json',
      options: {
        temperature: 0.3,
      },
    });

    const result = JSON.parse(response.data.response);

    if (
      typeof result.score !== 'number' ||
      !Number.isFinite(result.score) ||
      result.score < 0 ||
      result.score > 10 ||
      ![
        result.relevance,
        result.technicalAccuracy,
        result.strengths,
        result.weaknesses,
        result.improvedAnswer,
      ].every(
        (value) => typeof value === 'string' && value.trim().length > 0,
      )
    ) {
      throw new Error('AI returned an invalid evaluation.');
    }

    return this.prisma.interviewQuestion.update({
      where: {
        id: question.id,
      },
      data: {
        score: result.score,
        evaluation: JSON.stringify(result),
        improvementTips: result.improvedAnswer,
      },
    });
  } catch (error) {
    console.error('AI answer evaluation failed:', error);

    throw new BadRequestException(
      'Unable to evaluate the answer. Please try again.',
    );
  }
}
async completeInterview(userId: number, interviewId: number) {
  const interview = await this.getInterviewById(userId, interviewId);

  if (interview.status !== 'IN_PROGRESS') {
    throw new BadRequestException('Interview is already completed.');
  }

  if (interview.questions.length !== interview.totalQuestions) {
    throw new BadRequestException('Interview questions are incomplete.');
  }

  const unanswered = interview.questions.filter(
    (question) => !question.answer?.trim(),
  );

  if (unanswered.length > 0) {
    throw new BadRequestException(
      'Please answer all interview questions before completing.',
    );
  }

  const unevaluated = interview.questions.filter(
    (question) => question.score === null,
  );

  if (unevaluated.length > 0) {
    throw new BadRequestException(
      'Please evaluate all answers before completing the interview.',
    );
  }

  const totalScore =
    interview.questions.reduce(
      (sum, question) => sum + (question.score ?? 0),
      0,
    ) / interview.questions.length;

  const prompt = `
You are a professional interview performance analyst.

Analyze this completed mock interview.

Job Role: ${interview.jobRole}
Interview Type: ${interview.interviewType}
Difficulty: ${interview.difficulty}

Interview Results:
${interview.questions
  .map(
    (question, index) => `
Question ${index + 1}: ${question.question}
Student Answer: ${question.answer}
Score: ${question.score}/10
Evaluation: ${question.evaluation}
`,
  )
  .join('\n')}

Overall Average Score: ${totalScore.toFixed(2)}/10

Return ONLY valid JSON:

{
  "overallFeedback": "Detailed overall performance analysis",
  "strengths": "Main strengths demonstrated",
  "weaknesses": "Areas requiring improvement",
  "recommendations": "Actionable preparation recommendations"
}
`;

  try {
    const response = await axios.post(this.ollamaUrl, {
      model: this.ollamaModel,
      prompt,
      stream: false,
      format: 'json',
      options: {
        temperature: 0.3,
      },
    });

    const result = JSON.parse(response.data.response);

    if (
      !['overallFeedback', 'strengths', 'weaknesses', 'recommendations'].every(
        (key) =>
          typeof result[key] === 'string' && result[key].trim().length > 0,
      )
    ) {
      throw new Error('AI returned an invalid performance report.');
    }

    return this.prisma.mockInterview.update({
      where: {
        id: interview.id,
      },
      data: {
        status: 'COMPLETED',
        totalScore: Number(totalScore.toFixed(2)),
        overallFeedback: JSON.stringify(result),
        completedAt: new Date(),
      },
      include: {
        questions: true,
      },
    });
  } catch (error) {
    console.error('Interview completion failed:', error);

    throw new BadRequestException(
      'Unable to generate the interview report. Please try again.',
    );
  }
}
}