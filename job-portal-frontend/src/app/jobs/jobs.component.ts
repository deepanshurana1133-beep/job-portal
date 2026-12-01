import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { apiErrorMessage } from '../api-error-message';

interface JobListing {
  _id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary: string;
  jobType: string;
  skills?: string[];
  experienceLevel?: string;
}

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './jobs.component.html',
  styleUrl: './jobs.component.css'
})
export class JobsComponent implements OnInit {

  jobs: JobListing[] = [];
  searchTerm = '';
  selectedJobType = '';
  selectedExperienceLevel = '';
  minimumSalary = '';
  errorMessage = '';
  loading = true;

  readonly jobTypes = ['Full-time', 'Part-time', 'Internship', 'Remote'];
  readonly experienceLevels = ['Entry-level', 'Mid', 'Senior'];
  readonly salaryRanges = [
    { label: 'Any salary', value: '' },
    { label: '₹5 LPA and above', value: '500000' },
    { label: '₹10 LPA and above', value: '1000000' },
    { label: '₹15 LPA and above', value: '1500000' },
    { label: '₹20 LPA and above', value: '2000000' }
  ];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getJobs();
  }

  getJobs(): void {
    this.http
      .get<JobListing[]>(`${environment.apiUrl}/jobs`)
      .subscribe({
        next: (response) => {
          this.jobs = response;
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to load jobs.');
          this.loading = false;
        }
      });
  }

  get filteredJobs(): JobListing[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    const minimumSalary = Number(this.minimumSalary);

    return this.jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        ...(job.skills ?? [])
      ].join(' ').toLocaleLowerCase();
      const matchesSearch = !query || searchableText.includes(query);
      const matchesJobType = !this.selectedJobType
        || this.matchesJobType(job, this.selectedJobType);
      const matchesExperience = !this.selectedExperienceLevel
        || this.getExperienceLevel(job) === this.selectedExperienceLevel;
      const matchesSalary = !minimumSalary
        || this.getSalaryAmount(job.salary) >= minimumSalary;

      return matchesSearch && matchesJobType && matchesExperience && matchesSalary;
    });
  }

  get hasActiveFilters(): boolean {
    return Boolean(
      this.searchTerm.trim()
      || this.selectedJobType
      || this.selectedExperienceLevel
      || this.minimumSalary
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedJobType = '';
    this.selectedExperienceLevel = '';
    this.minimumSalary = '';
  }

  private matchesJobType(job: JobListing, selectedType: string): boolean {
    const jobType = job.jobType.trim().toLocaleLowerCase().replace(/[\s-]+/g, '');
    const selected = selectedType.toLocaleLowerCase().replace(/[\s-]+/g, '');

    if (selected === 'remote') {
      return jobType === 'remote' || job.location.toLocaleLowerCase().includes('remote');
    }

    return jobType === selected;
  }

  private getExperienceLevel(job: JobListing): string {
    const declaredLevel = job.experienceLevel?.trim().toLocaleLowerCase();
    if (declaredLevel === 'entry-level' || declaredLevel === 'entry level') {
      return 'Entry-level';
    }
    if (declaredLevel === 'mid' || declaredLevel === 'mid-level' || declaredLevel === 'mid level') {
      return 'Mid';
    }
    if (declaredLevel === 'senior') {
      return 'Senior';
    }

    const experience = [
      job.title,
      job.jobType,
      job.description
    ].join(' ').toLocaleLowerCase();

    if (/\b(senior|sr\.?|lead|principal|staff|5\+?\s*(?:years?|yrs?))\b/.test(experience)) {
      return 'Senior';
    }
    if (/\b(entry[- ]level|junior|jr\.?|intern(?:ship)?|graduate|fresher|0[-– ]?1\s*(?:years?|yrs?))\b/.test(experience)) {
      return 'Entry-level';
    }
    if (/\b(mid[- ]level|intermediate|[2-4]\+?\s*(?:years?|yrs?)|2[-– ]?4\s*(?:years?|yrs?))\b/.test(experience)) {
      return 'Mid';
    }

    return '';
  }

  private getSalaryAmount(salary: string): number {
    const normalizedSalary = salary.toLocaleLowerCase();
    const amounts = normalizedSalary.match(/\d+(?:,\d{3})*(?:\.\d+)?/g);

    if (!amounts?.length) {
      return 0;
    }

    const highestAmount = Math.max(...amounts.map(amount => Number(amount.replace(/,/g, ''))));
    if (/\b(lpa|lakhs?|lacs?)\b/.test(normalizedSalary)) {
      return highestAmount * 100000;
    }
    if (/\b(k|thousand)\b/.test(normalizedSalary)) {
      return highestAmount * 1000;
    }

    return highestAmount;
  }

  viewJob(jobId: string): void {
    this.router.navigate(['/jobs', jobId]);
  }

  viewMyApplications(): void {
    this.router.navigate(['/my-applications']);
  }
}