import { Component, input } from '@angular/core';
import { Resume } from '../../../../core/models/resume.model';

@Component({
  selector: 'app-minimalist-template',
  standalone: true,
  templateUrl: './minimalist-template.html',
  styleUrl: './minimalist-template.scss',
})
export class MinimalistTemplateComponent {
  readonly resume = input.required<Resume>();
}
