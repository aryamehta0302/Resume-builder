import { Component, inject, signal, OnInit, OnDestroy, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

import { ResumeService } from '../../../core/services/resume.service';
import { AiService } from '../../../core/services/ai.service';
import { PdfExportService } from '../../../core/services/pdf-export.service';
import { Resume, ResumeSection, WorkExperience, Education, Project, Skill, Certification, Achievement, SocialLink } from '../../../core/models/resume.model';
import { AiButtonComponent } from '../../../shared/components/ai-button/ai-button';
import { ResumePreviewComponent } from '../../preview/resume-preview/resume-preview';

@Component({
  selector: 'app-resume-builder',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatChipsModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatDividerModule,
    DragDropModule,
    AiButtonComponent,
    ResumePreviewComponent,
  ],
  templateUrl: './resume-builder.html',
  styleUrl: './resume-builder.scss',
})
export class ResumeBuilderComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);
  readonly resumeService = inject(ResumeService);
  readonly aiService = inject(AiService);
  readonly pdfService = inject(PdfExportService);

  private readonly destroy$ = new Subject<void>();

  readonly showPreview = signal(true);
  readonly activeTab = signal(0);
  readonly aiGenerating = signal(false);

  /** Main resume form */
  form!: FormGroup;

  /** Computed resume data for preview */
  readonly resumeData = computed(() => this.resumeService.currentResume());

  ngOnInit(): void {
    this.initForm();
    this.loadResume();
    this.setupAutoSave();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Initialize the reactive form structure */
  private initForm(): void {
    this.form = this.fb.group({
      title: ['Untitled Resume'],
      personalInfo: this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: [''],
        location: [''],
        title: [''],
        summary: [''],
        website: [''],
        linkedin: [''],
        github: [''],
        portfolio: [''],
      }),
      education: this.fb.array([]),
      experience: this.fb.array([]),
      projects: this.fb.array([]),
      skills: this.fb.array([]),
      certifications: this.fb.array([]),
      socialLinks: this.fb.array([]),
      achievements: this.fb.array([]),
    });
  }

  /** Load resume from route param or create new */
  private loadResume(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const resume = this.resumeService.loadResumeById(id);
      if (resume) {
        this.populateForm(resume);
      }
    } else {
      const current = this.resumeService.currentResume();
      if (!current) {
        const resume = this.resumeService.createResume();
        this.populateForm(resume);
      } else {
        this.populateForm(current);
      }
    }
  }

  /** Populate form with resume data */
  private populateForm(resume: Resume): void {
    this.form.patchValue({
      title: resume.title,
      personalInfo: resume.personalInfo,
    });

    // Clear and rebuild form arrays
    this.clearFormArray('education');
    this.clearFormArray('experience');
    this.clearFormArray('projects');
    this.clearFormArray('skills');
    this.clearFormArray('certifications');
    this.clearFormArray('socialLinks');
    this.clearFormArray('achievements');

    resume.education.forEach((item) => this.addEducation(item));
    resume.experience.forEach((item) => this.addExperience(item));
    resume.projects.forEach((item) => this.addProject(item));
    resume.skills.forEach((item) => this.addSkill(item));
    resume.certifications.forEach((item) => this.addCertification(item));
    resume.socialLinks.forEach((item) => this.addSocialLink(item));
    resume.achievements.forEach((item) => this.addAchievement(item));
  }

  /** Auto-save on form changes */
  private setupAutoSave(): void {
    this.form.valueChanges.pipe(debounceTime(1000), takeUntil(this.destroy$)).subscribe((value) => {
      this.syncFormToResume();
    });
  }

  /** Sync current form values to resume service */
  syncFormToResume(): void {
    const formValue = this.form.getRawValue();
    this.resumeService.updateResume({
      title: formValue.title,
      personalInfo: formValue.personalInfo,
      education: formValue.education,
      experience: formValue.experience,
      projects: formValue.projects,
      skills: formValue.skills,
      certifications: formValue.certifications,
      socialLinks: formValue.socialLinks,
      achievements: formValue.achievements,
    });
  }

  /** Save resume explicitly */
  saveResume(): void {
    this.syncFormToResume();
    this.resumeService.saveResume();
    this.snackBar.open('Resume saved successfully!', 'Close', { duration: 3000 });
  }

  // ─── Form Array Helpers ───

  get educationArray(): FormArray {
    return this.form.get('education') as FormArray;
  }

  get experienceArray(): FormArray {
    return this.form.get('experience') as FormArray;
  }

  get projectsArray(): FormArray {
    return this.form.get('projects') as FormArray;
  }

  get skillsArray(): FormArray {
    return this.form.get('skills') as FormArray;
  }

  get certificationsArray(): FormArray {
    return this.form.get('certifications') as FormArray;
  }

  get socialLinksArray(): FormArray {
    return this.form.get('socialLinks') as FormArray;
  }

  get achievementsArray(): FormArray {
    return this.form.get('achievements') as FormArray;
  }

  private clearFormArray(name: string): void {
    const arr = this.form.get(name) as FormArray;
    while (arr.length) arr.removeAt(0);
  }

  // ─── Education ───

  addEducation(data?: Education): void {
    this.educationArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        institution: [data?.institution ?? '', Validators.required],
        degree: [data?.degree ?? ''],
        field: [data?.field ?? ''],
        startDate: [data?.startDate ?? ''],
        endDate: [data?.endDate ?? ''],
        current: [data?.current ?? false],
        gpa: [data?.gpa ?? ''],
        description: [data?.description ?? ''],
      }),
    );
  }

  removeEducation(index: number): void {
    this.educationArray.removeAt(index);
  }

  // ─── Experience ───

  addExperience(data?: WorkExperience): void {
    this.experienceArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        company: [data?.company ?? '', Validators.required],
        position: [data?.position ?? '', Validators.required],
        location: [data?.location ?? ''],
        startDate: [data?.startDate ?? ''],
        endDate: [data?.endDate ?? ''],
        current: [data?.current ?? false],
        description: [data?.description ?? ''],
        bulletPoints: [data?.bulletPoints ?? []],
      }),
    );
  }

  removeExperience(index: number): void {
    this.experienceArray.removeAt(index);
  }

  addBulletPoint(expIndex: number): void {
    const exp = this.experienceArray.at(expIndex);
    const points = [...(exp.get('bulletPoints')?.value ?? []), ''];
    exp.get('bulletPoints')?.setValue(points);
  }

  updateBulletPoint(expIndex: number, bpIndex: number, value: string): void {
    const exp = this.experienceArray.at(expIndex);
    const points = [...(exp.get('bulletPoints')?.value ?? [])];
    points[bpIndex] = value;
    exp.get('bulletPoints')?.setValue(points);
  }

  removeBulletPoint(expIndex: number, bpIndex: number): void {
    const exp = this.experienceArray.at(expIndex);
    const points = (exp.get('bulletPoints')?.value ?? []).filter((_: string, i: number) => i !== bpIndex);
    exp.get('bulletPoints')?.setValue(points);
  }

  // ─── Projects ───

  addProject(data?: Project): void {
    this.projectsArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        name: [data?.name ?? '', Validators.required],
        description: [data?.description ?? ''],
        technologies: [data?.technologies ?? []],
        url: [data?.url ?? ''],
        githubUrl: [data?.githubUrl ?? ''],
        highlights: [data?.highlights ?? []],
      }),
    );
  }

  removeProject(index: number): void {
    this.projectsArray.removeAt(index);
  }

  // ─── Skills ───

  addSkill(data?: Skill): void {
    this.skillsArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        name: [data?.name ?? '', Validators.required],
        level: [data?.level ?? 'intermediate'],
        category: [data?.category ?? 'General'],
      }),
    );
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
  }

  // ─── Certifications ───

  addCertification(data?: Certification): void {
    this.certificationsArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        name: [data?.name ?? '', Validators.required],
        issuer: [data?.issuer ?? ''],
        date: [data?.date ?? ''],
        expiryDate: [data?.expiryDate ?? ''],
        credentialId: [data?.credentialId ?? ''],
        url: [data?.url ?? ''],
      }),
    );
  }

  removeCertification(index: number): void {
    this.certificationsArray.removeAt(index);
  }

  // ─── Social Links ───

  addSocialLink(data?: SocialLink): void {
    this.socialLinksArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        platform: [data?.platform ?? ''],
        url: [data?.url ?? ''],
      }),
    );
  }

  removeSocialLink(index: number): void {
    this.socialLinksArray.removeAt(index);
  }

  // ─── Achievements ───

  addAchievement(data?: Achievement): void {
    this.achievementsArray.push(
      this.fb.group({
        id: [data?.id ?? uuidv4()],
        title: [data?.title ?? '', Validators.required],
        description: [data?.description ?? ''],
        date: [data?.date ?? ''],
      }),
    );
  }

  removeAchievement(index: number): void {
    this.achievementsArray.removeAt(index);
  }

  // ─── Section Reordering (Drag & Drop) ───

  onSectionDrop(event: CdkDragDrop<ResumeSection[]>): void {
    const current = this.resumeService.currentResume();
    if (!current) return;

    const sections = [...current.sections];
    moveItemInArray(sections, event.previousIndex, event.currentIndex);
    sections.forEach((s, i) => (s.order = i));
    this.resumeService.updateSections(sections);
  }

  // ─── AI Features ───

  generateSummary(): void {
    const resume = this.resumeService.currentResume();
    if (!resume) return;

    this.aiGenerating.set(true);
    this.aiService.generateSummary(resume).subscribe({
      next: (summary) => {
        this.form.get('personalInfo.summary')?.setValue(summary);
        this.syncFormToResume();
        this.aiGenerating.set(false);
        this.snackBar.open('AI summary generated!', 'Close', { duration: 3000 });
      },
      error: () => {
        this.aiGenerating.set(false);
        this.snackBar.open('Failed to generate summary', 'Close', { duration: 3000 });
      },
    });
  }

  improveBulletPoint(expIndex: number, bpIndex: number): void {
    const exp = this.experienceArray.at(expIndex);
    const bulletPoints = exp.get('bulletPoints')?.value ?? [];
    const bulletPoint = bulletPoints[bpIndex];
    if (!bulletPoint) return;

    this.aiGenerating.set(true);
    const context = `${exp.get('position')?.value} at ${exp.get('company')?.value}`;
    this.aiService.improveBulletPoint(bulletPoint, context).subscribe({
      next: (improved) => {
        this.updateBulletPoint(expIndex, bpIndex, improved);
        this.syncFormToResume();
        this.aiGenerating.set(false);
      },
      error: () => this.aiGenerating.set(false),
    });
  }

  suggestSkills(): void {
    const resume = this.resumeService.currentResume();
    if (!resume) return;

    this.aiGenerating.set(true);
    const existing = resume.skills.map((s) => s.name);
    this.aiService.suggestSkills(resume.personalInfo.title, existing).subscribe({
      next: (skills) => {
        skills.forEach((skill: string) => {
          this.addSkill({ id: uuidv4(), name: skill, level: 'intermediate', category: 'Suggested' });
        });
        this.syncFormToResume();
        this.aiGenerating.set(false);
        this.snackBar.open(`${skills.length} skills suggested!`, 'Close', { duration: 3000 });
      },
      error: () => this.aiGenerating.set(false),
    });
  }

  // ─── Export ───

  async exportPdf(): Promise<void> {
    const resume = this.resumeService.currentResume();
    const filename = resume?.title ?? 'resume';
    try {
      await this.pdfService.exportToPdf('resume-preview', filename);
      if (resume) this.resumeService.incrementDownloads(resume.id);
      this.snackBar.open('PDF exported successfully!', 'Close', { duration: 3000 });
    } catch {
      this.snackBar.open('PDF export failed. Please try again.', 'Close', { duration: 3000 });
    }
  }

  printResume(): void {
    this.pdfService.printResume('resume-preview');
  }

  togglePreview(): void {
    this.showPreview.update((v) => !v);
  }

  // ─── Utility ───

  trackByIndex(index: number): number {
    return index;
  }
}
