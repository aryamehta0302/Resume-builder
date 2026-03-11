import { Component, input } from '@angular/core';
import { Resume } from '../../../../core/models/resume.model';

@Component({
  selector: 'app-corporate-template',
  standalone: true,
  templateUrl: './corporate-template.html',
  styleUrl: './corporate-template.scss',
})
export class CorporateTemplateComponent {
  readonly resume = input.required<Resume>();
}
