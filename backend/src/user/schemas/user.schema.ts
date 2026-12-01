import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({
    required: true,
    enum: ['job_seeker', 'recruiter'],
    default: 'job_seeker',
  })
  role: string;

  @Prop({ default: '' })
  bio: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ default: '' })
  phone: string;

  @Prop({ default: '' })
  education: string;

  @Prop({ type: String, default: null })
  resumeUrl: string | null;

  @Prop({ type: String, select: false, default: null })
  resumeFilename: string | null;
}

export const UserSchema = SchemaFactory.createForClass(User);