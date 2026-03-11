import { Component, input, inject, signal } from '@angular/core';
import { Resume, ResumeTemplate } from '../../../core/models/resume.model';
import { ResumeService } from '../../../core/services/resume.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ModernTemplateComponent } from '../templates/modern-template/modern-template';
import { MinimalistTemplateComponent } from '../templates/minimalist-template/minimalist-template';
import { CreativeTemplateComponent } from '../templates/creative-template/creative-template';
import { CorporateTemplateComponent } from '../templates/corporate-template/corporate-template';

@Component({
  selector: 'app-resume-preview',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    ModernTemplateComponent,
    MinimalistTemplateComponent,
    CreativeTemplateComponent,
    CorporateTemplateComponent,
  ],
  templateUrl: './resume-preview.html',
  styleUrl: './resume-preview.scss',
})
export class ResumePreviewComponent {
  readonly resume = input<Resume | null>(null);
  private readonly resumeService = inject(ResumeService);

  readonly templates: { value: ResumeTemplate; label: string; icon: string }[] = [
    { value: 'modern', label: 'Modern', icon: 'dashboard' },
    { value: 'minimalist', label: 'Minimalist', icon: 'article' },
    { value: 'creative', label: 'Creative', icon: 'palette' },
    { value: 'corporate', label: 'Corporate', icon: 'business' },
  ];

  changeTemplate(template: ResumeTemplate): void {
    this.resumeService.setTemplate(template);
  }
}
