import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { RecruiterJobsComponent } from './recruiter-jobs.component';

describe('RecruiterJobsComponent', () => {
  let component: RecruiterJobsComponent;
  let fixture: ComponentFixture<RecruiterJobsComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    localStorage.setItem('accessToken', 'test-token');
    await TestBed.configureTestingModule({
      imports: [RecruiterJobsComponent, HttpClientTestingModule, RouterTestingModule]
    })
    .compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RecruiterJobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpTestingController
      .expectOne(`${environment.apiUrl}/jobs/recruiter`)
      .flush([{
        _id: 'job-id',
        title: 'Engineer',
        company: 'Example Co',
        location: 'Remote',
        salary: '$100k',
        description: 'Build software',
        requirements: 'Five years of experience',
        skills: ['TypeScript']
      }]);
    httpTestingController
      .expectOne(`${environment.apiUrl}/applications/recruiter`)
      .flush([{
        _id: 'application-id',
        jobId: { _id: 'job-id' },
        userId: { name: 'Taylor Applicant', email: 'taylor@example.com' },
        status: 'Pending'
      }]);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('accessToken');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows each applicant under their job and updates their status', () => {
    expect(component.jobs[0].applications.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Taylor Applicant');

    component.updateStatus(component.jobs[0].applications[0], 'Shortlisted');
    const request = httpTestingController.expectOne(
      `${environment.apiUrl}/applications/application-id/status`
    );
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'Shortlisted' });
    request.flush({ status: 'Shortlisted', emailSent: true });

    expect(component.jobs[0].applications[0].status).toBe('Shortlisted');
    expect(component.successMessage).toContain('notified by email');
  });
});
