import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { apiErrorMessage } from '../api-error-message';

type ApplicationStatus = 'Pending' | 'Shortlisted' | 'Rejected';

interface RecruiterApplicant {
  name?: string;
  email?: string;
}

interface RecruiterApplication {
  _id: string;
  jobId: { _id: string };
  userId: RecruiterApplicant | null;
  status: ApplicationStatus;
  createdAt?: string;
}

interface RecruiterJob {
  _id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  description: string;
  requirements?: string;
  jobType?: string;
  skills?: string[];
  applications: RecruiterApplication[];
}

@Component({
  selector: 'app-recruiter-jobs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recruiter-jobs.component.html',
  styleUrl: './recruiter-jobs.component.css'
})
export class RecruiterJobsComponent implements OnInit {
  jobs: RecruiterJob[] = [];
  loading = true;
  errorMessage = '';
  successMessage = '';
  updatingApplicationId: string | null = null;
  private applications: RecruiterApplication[] = [];
  private jobsLoaded = false;
  private applicationsLoaded = false;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      this.errorMessage = 'Please login first.';
      this.loading = false;
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http
      .get<Omit<RecruiterJob, 'applications'>[]>(`${environment.apiUrl}/jobs/recruiter`, { headers })
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs.map((job) => ({ ...job, applications: [] }));
          this.attachApplications();
          this.jobsLoaded = true;
          this.finishLoading();
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to load your jobs.');
          this.jobsLoaded = true;
          this.finishLoading();
        }
      });

    this.http
      .get<RecruiterApplication[]>(`${environment.apiUrl}/applications/recruiter`, { headers })
      .subscribe({
        next: (applications) => {
          this.applications = applications;
          this.attachApplications();
          this.applicationsLoaded = true;
          this.finishLoading();
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to load applicants for your jobs.');
          this.applicationsLoaded = true;
          this.finishLoading();
        }
      });
  }

  private finishLoading(): void {
    this.loading = this.jobsLoaded && this.applicationsLoaded ? false : true;
  }

  private attachApplications(): void {
    const applicationsByJob = new Map<string, RecruiterApplication[]>();
    for (const application of this.applications) {
      const jobApplications = applicationsByJob.get(application.jobId._id) ?? [];
      jobApplications.push(application);
      applicationsByJob.set(application.jobId._id, jobApplications);
    }
    this.jobs = this.jobs.map((job) => ({
      ...job,
      applications: applicationsByJob.get(job._id) ?? []
    }));
  }

  createJob(): void {
    this.router.navigate(['/create-job']);
  }

  editJob(jobId: string): void {
    this.router.navigate(['/update-job', jobId]);
  }

  backToDashboard(): void {
    this.router.navigate(['/recruiter-dashboard']);
  }

  deleteJob(jobId: string): void {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      this.errorMessage = 'Please login first.';
      return;
    }

    if (!confirm('Are you sure you want to delete this job?')) {
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http
      .delete(`${environment.apiUrl}/jobs/${jobId}`, { headers })
      .subscribe({
        next: () => {
          this.jobs = this.jobs.filter((job) => job._id !== jobId);
          this.successMessage = 'Job deleted successfully.';
          this.errorMessage = '';
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to delete the job.');
        }
      });
  }

  updateStatus(application: RecruiterApplication, status: 'Shortlisted' | 'Rejected'): void {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      this.errorMessage = 'Please login first.';
      return;
    }
    if (this.updatingApplicationId) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.updatingApplicationId = application._id;
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http
      .patch<{ emailSent: boolean }>(
        `${environment.apiUrl}/applications/${application._id}/status`,
        { status },
        { headers }
      )
      .subscribe({
        next: (response) => {
          application.status = status;
          this.successMessage = response.emailSent
            ? `Applicant ${status.toLowerCase()} and notified by email.`
            : `Applicant ${status.toLowerCase()}, but the notification email could not be sent.`;
          this.updatingApplicationId = null;
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to update the application status.');
          this.updatingApplicationId = null;
        }
      });
  }

  viewResume(applicationId: string): void {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      this.errorMessage = 'Please login first.';
      return;
    }

    this.http
      .get(`${environment.apiUrl}/applications/${applicationId}/resume`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
        responseType: 'blob'
      })
      .subscribe({
        next: (blob) => {
          const fileUrl = URL.createObjectURL(blob);
          window.open(fileUrl, '_blank', 'noopener');
          window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60_000);
        },
        error: (error) => {
          this.errorMessage = apiErrorMessage(error, 'Unable to open the applicant resume.');
        }
      });
  }
}
