import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { File as MulterFile } from 'multer';
import type { Request, Response } from 'express';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { LoginDto } from '../auth/dto/login.dto';
import { Throttle } from '@nestjs/throttler';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ResumeStorageService } from '../common/resume-storage.service';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly resumeStorage: ResumeStorageService,
  ) {}

  @Post('register')
  registerUser(@Body() userData: CreateUserDto) {
    return this.userService.registerUser(userData);
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  loginUser(@Body() loginData: LoginDto) {
    return this.userService.loginUser(loginData);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  getAllUsers() {
    return this.userService.getAllUsers();
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('job_seeker')
  getMyProfile(@Req() req: Request) {
    const user = req.user as { userId: string };
    return this.userService.getMyProfile(user.userId);
  }

  @Put('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('job_seeker')
  @UseInterceptors(
    FileInterceptor('resume', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
      fileFilter: (req, file, callback) => {
        const isPdfType = file.mimetype === 'application/pdf';
        const hasPdfExtension =
          file.originalname.toLowerCase().endsWith('.pdf');
        if (!isPdfType || !hasPdfExtension) {
          callback(new BadRequestException('Only PDF resumes are allowed'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  async updateMyProfile(
    @Body() profileDto: UpdateProfileDto,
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

      return await this.userService.updateProfile(
        user.userId,
        profileDto,
        uploadedResume,
      );
    } catch (error) {
      if (uploadedResume) {
        await this.resumeStorage.removeAfterFailure(uploadedResume);
      }
      throw error;
    }
  }

  @Get('profile/resume')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('job_seeker')
  async getMyResume(@Req() req: Request, @Res() res: Response) {
    const user = req.user as { userId: string };
    const publicId = await this.userService.getResumeFilename(user.userId);
    if (!publicId) {
      throw new BadRequestException('No profile resume is available');
    }
    const resume = await this.resumeStorage.download(publicId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(resume);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  getUserById(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

}
