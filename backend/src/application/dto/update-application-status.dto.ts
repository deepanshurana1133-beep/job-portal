import { IsIn } from 'class-validator';

export class UpdateApplicationStatusDto {
  @IsIn(['Shortlisted', 'Rejected'])
  status: 'Shortlisted' | 'Rejected';
}
