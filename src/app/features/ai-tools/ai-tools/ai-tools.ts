import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AiService } from '../../../core/services/ai.service';
import { ResumeService } from '../../../core/services/resume.service';
import { AtsScoreResult, JobMatchResult } from '../../../core/models/ai.model';
import { AiButtonComponent } from '../../../shared/components/ai-button/ai-button';

@Component({
  selector: 'app-ai-tools',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatSnackBarModule,
    AiButtonComponent,
  ],
  templateUrl: './ai-tools.html',
  styleUrl: './ai-tools.scss',
})
export class AiToolsComponent {
  private readonly snackBar = inject(MatSnackBar);
  readonly aiService = inject(AiService);
  readonly resumeService = inject(ResumeService);

  readonly atsResult = signal<AtsScoreResult | null>(null);
  readonly jobMatchResult = signal<JobMatchResult | null>(null);
  readonly coverLetter = signal('');
  readonly isGenerating = signal(false);

  // Form data
  jobDescription = '';
  companyName = '';
  coverLetterTone: 'professional' | 'casual' | 'creative' = 'professional';

  /** Get the active resume or prompt to select one */
  get hasResume(): boolean {
    return !!this.resumeService.currentResume();
  }

  /** Run ATS Score Analysis */
  analyzeAts(): void {
    const resume = this.resumeService.currentResume();
    if (!resume) {
      this.snackBar.open('Please select a resume first', 'Close', { duration: 3000 });
      return;
    }

    this.isGenerating.set(true);
    this.aiService.analyzeAtsScore(resume, this.jobDescription).subscribe({
      next: (result) => {
        this.atsResult.set(result);
        this.isGenerating.set(false);
      },
      error: () => {
        this.isGenerating.set(false);
        this.snackBar.open('Analysis failed', 'Close', { duration: 3000 });
      },
    });
  }

  /** Calculate Job Match Score */
  analyzeJobMatch(): void {
    const resume = this.resumeService.currentResume();
    if (!resume || !this.jobDescription) {
      this.snackBar.open('Please select a resume and enter a job description', 'Close', { duration: 3000 });
      return;
    }

    this.isGenerating.set(true);
    this.aiService.calculateJobMatch(resume, this.jobDescription).subscribe({
      next: (result) => {
        this.jobMatchResult.set(result);
        this.isGenerating.set(false);
      },
      error: () => {
        this.isGenerating.set(false);
        this.snackBar.open('Analysis failed', 'Close', { duration: 3000 });
      },
    });
  }

  /** Generate AI Cover Letter */
  generateCoverLetter(): void {
    const resume = this.resumeService.currentResume();
    if (!resume) {
      this.snackBar.open('Please select a resume first', 'Close', { duration: 3000 });
      return;
    }

    this.isGenerating.set(true);
    const resumeData = `${resume.personalInfo.title} with experience in ${resume.skills.map((s) => s.name).join(', ')}`;

    this.aiService
      .generateCoverLetter({
        resumeData,
        jobDescription: this.jobDescription || 'General application',
        companyName: this.companyName || 'the company',
        tone: this.coverLetterTone,
      })
      .subscribe({
        next: (letter) => {
          this.coverLetter.set(letter);
          this.isGenerating.set(false);
        },
        error: () => {
          this.isGenerating.set(false);
          this.snackBar.open('Generation failed', 'Close', { duration: 3000 });
        },
      });
  }

  /** Get color for ATS score */
  getScoreColor(score: number): string {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.snackBar.open('Copied to clipboard!', 'Close', { duration: 2000 });
    });
  }
}
