import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ApplicationDocument = HydratedDocument<Application>;

@Schema({ timestamps: true })
export class Application {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  resume: string;

  @Prop({
    required: true,
    enum: ['Pending', 'Shortlisted', 'Rejected'],
    default: 'Pending',
  })
  status: 'Pending' | 'Shortlisted' | 'Rejected';
}

export const ApplicationSchema =
  SchemaFactory.createForClass(Application);

ApplicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });