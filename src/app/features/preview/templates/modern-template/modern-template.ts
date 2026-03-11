import { Component, input } from '@angular/core';
import { Resume } from '../../../../core/models/resume.model';

@Component({
  selector: 'app-modern-template',
  standalone: true,
  templateUrl: './modern-template.html',
  styleUrl: './modern-template.scss',
})
export class ModernTemplateComponent {
  readonly resume = input.required<Resume>();
}
