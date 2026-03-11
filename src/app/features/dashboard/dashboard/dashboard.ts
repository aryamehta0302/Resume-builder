import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe, TitleCasePipe } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';
import { ResumeService } from '../../../core/services/resume.service';
import { Resume } from '../../../core/models/resume.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    TitleCasePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent {
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  readonly auth = inject(AuthService);
  readonly resumeService = inject(ResumeService);

  readonly viewMode = signal<'grid' | 'list'>('grid');

  /** Quick stats */
  get totalDownloads(): number {
    return this.resumeService.resumes().reduce((sum, r) => sum + r.downloads, 0);
  }

  createResume(): void {
    const resume = this.resumeService.createResume();
    this.router.navigate(['/builder', resume.id]);
  }

  editResume(resume: Resume): void {
    this.resumeService.setActiveResume(resume);
    this.router.navigate(['/builder', resume.id]);
  }

  duplicateResume(resume: Resume): void {
    const duplicate = this.resumeService.duplicateResume(resume.id);
    if (duplicate) {
      this.snackBar.open('Resume duplicated!', 'Close', { duration: 3000 });
    }
  }

  deleteResume(resume: Resume): void {
    if (confirm(`Delete "${resume.title}"? This action cannot be undone.`)) {
      this.resumeService.deleteResume(resume.id);
      this.snackBar.open('Resume deleted', 'Close', { duration: 3000 });
    }
  }

  toggleView(): void {
    this.viewMode.update((v) => (v === 'grid' ? 'list' : 'grid'));
  }

  getTemplateIcon(template: string): string {
    const icons: Record<string, string> = {
      modern: 'dashboard',
      minimalist: 'article',
      creative: 'palette',
      corporate: 'business',
    };
    return icons[template] ?? 'description';
  }

  getTemplateColor(template: string): string {
    const colors: Record<string, string> = {
      modern: '#6366f1',
      minimalist: '#10b981',
      creative: '#f59e0b',
      corporate: '#3b82f6',
    };
    return colors[template] ?? '#6366f1';
  }
}
