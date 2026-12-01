import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { environment } from '../../environments/environment';
import { JobsComponent } from './jobs.component';

describe('JobsComponent', () => {
  let component: JobsComponent;
  let fixture: ComponentFixture<JobsComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobsComponent, HttpClientTestingModule, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobsComponent);
    httpTestingController = TestBed.inject(HttpTestingController);
    component = fixture.componentInstance;
    fixture.detectChanges();
    httpTestingController
      .expectOne(`${environment.apiUrl}/jobs`)
      .flush([]);
  });

  afterEach(() => httpTestingController.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters jobs by title, company, and skills without changing the source list', () => {
    component.jobs = [
      {
        _id: '1',
        title: 'Angular Developer',
        company: 'Northstar',
        location: 'Remote',
        salary: '₹8 - ₹12 LPA',
        jobType: 'Full Time',
        skills: ['TypeScript'],
        description: 'Build web applications.'
      },
      {
        _id: '2',
        title: 'Product Designer',
        company: 'Bright Labs',
        location: 'Pune',
        salary: '₹6 LPA',
        jobType: 'Full Time',
        skills: ['Figma'],
        description: 'Design user experiences.'
      }
    ];

    component.searchTerm = 'TYPESCRIPT';

    expect(component.filteredJobs.map(job => job._id)).toEqual(['1']);
    expect(component.jobs.length).toBe(2);
  });

  it('applies job type, inferred experience, and minimum salary filters together', () => {
    component.jobs = [
      {
        _id: '1',
        title: 'Senior Software Engineer',
        company: 'Northstar',
        location: 'Remote',
        salary: '₹12 - ₹18 LPA',
        jobType: 'Full Time',
        skills: ['TypeScript'],
        description: 'Lead a team with 5+ years of experience.'
      },
      {
        _id: '2',
        title: 'Junior Developer',
        company: 'Bright Labs',
        location: 'Pune',
        salary: '₹8 LPA',
        jobType: 'Full-time',
        skills: ['JavaScript'],
        description: 'Entry-level opportunity.'
      }
    ];
    component.selectedJobType = 'Remote';
    component.selectedExperienceLevel = 'Senior';
    component.minimumSalary = '1000000';

    expect(component.filteredJobs.map(job => job._id)).toEqual(['1']);

    component.clearFilters();

    expect(component.filteredJobs.length).toBe(2);
    expect(component.hasActiveFilters).toBe(false);
  });
});
