import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  FileInterceptor,
} from '@nestjs/platform-express';
import type { File as MulterFile } from 'multer';

import type { Request, Response } from 'express';
import { ApplicationService } from './application.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApplyForJobDto } from './dto/apply-for-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { ResumeStorageService } from '../common/resume-storage.service';
@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationController {
  constructor(
    private readonly applicationService: ApplicationService,
    private readonly resumeStorage: ResumeStorageService,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('job_seeker')
  @UseInterceptors(
    FileInterceptor('resume', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
      fileFilter: (req, file, callback) => {
        const isPdfType = file.mimetype === 'application/pdf';
        const hasPdfExtension = file.originalname.toLowerCase().endsWith('.pdf');
        if (!isPdfType || !hasPdfExtension) {
          callback(new BadRequestException('Only PDF resumes are allowed'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  async applyForJob(
    @Body() applyDto: ApplyForJobDto,
    @UploadedFile() file: MulterFile | undefined,
    @Req() req: Request,
  ) {
    const user = req.user as { userId: string };
    let uploadedResume: string | undefined;
    try {
      if (file) {
        if (file.buffer.subarray(0, 5).toString() !== '%PDF-') {
          throw new BadRequestException('Uploaded file is not a valid PDF');
        }
        uploadedResume = await this.resumeStorage.upload(file.buffer);
      }

      return await this.applicationService.applyForJob(
        applyDto.jobId,
        user.userId,
        uploadedResume,
      );
    } catch (error) {
      if (uploadedResume) {
        await this.resumeStorage.removeAfterFailure(uploadedResume);
      }
      throw error;
    }
  }

  @Get('my')
  @UseGuards(RolesGuard)
  @Roles('job_seeker')
  getMyApplications(@Req() req: Request) {
    const user = req.user as {
      userId: string;
      email: string;
      role: string;
    };

    return this.applicationService.getMyApplications(
      user.userId,
    );
  }
  @Get('recruiter')
@UseGuards(RolesGuard)
@Roles('recruiter')
getRecruiterApplications(@Req() req: Request) {
  const user = req.user as {
    userId: string;
    email: string;
    role: string;
  };

  return this.applicationService.getRecruiterApplications(
    user.userId,
  );
}
@Get(':id/resume')
@UseGuards(RolesGuard)
@Roles('recruiter')
async viewResume(
  @Param('id') id: string,
  @Req() req: Request,
  @Res() res: Response,
) {
  const user = req.user as {
    userId: string;
    email: string;
    role: string;
  };

  const resume = await this.applicationService.viewResume(
    id,
    user.userId,
    user.role,
  );
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.send(resume);
}
  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('job_seeker')
getApplicationById(
  @Param('id') id: string,
  @Req() req: Request,
) {
  const user = req.user as {
    userId: string;
    email: string;
    role: string;
  };

  return this.applicationService.getApplicationById(
    id,
    user.userId,
  );
}

  @Patch(':id/status')
@UseGuards(RolesGuard)
@Roles('recruiter')
updateStatus(
  @Param('id') id: string,
  @Body() updateStatusDto: UpdateApplicationStatusDto,
  @Req() req: Request,
) {
  const user = req.user as {
    userId: string;
    email: string;
    role: string;
  };

  return this.applicationService.updateStatus(
    id,
    updateStatusDto.status,
    user.userId,
    user.role,
  );
}
}
