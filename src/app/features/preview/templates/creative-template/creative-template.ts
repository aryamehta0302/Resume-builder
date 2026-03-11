import { Component, input } from '@angular/core';
import { Resume } from '../../../../core/models/resume.model';

@Component({
  selector: 'app-creative-template',
  standalone: true,
  templateUrl: './creative-template.html',
  styleUrl: './creative-template.scss',
})
export class CreativeTemplateComponent {
  readonly resume = input.required<Resume>();
}
