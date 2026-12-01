import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ApplicationController } from './application.controller';
import { ApplicationService } from './application.service';
import { EmailModule } from '../email/email.module';
import {
  Application,
  ApplicationSchema,
} from './schemas/application.schema';
import { Job, JobSchema } from '../job/schemas/job.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { ResumeStorageService } from '../common/resume-storage.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Application.name,
        schema: ApplicationSchema,
      },
      {
        name: Job.name,
        schema: JobSchema,
      },
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
    EmailModule,
  ],
  controllers: [ApplicationController],
  providers: [ApplicationService, ResumeStorageService],
})
export class ApplicationModule {}
