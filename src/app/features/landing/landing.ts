import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingComponent {
  readonly auth = inject(AuthService);

  features = [
    { icon: 'edit_document', title: 'Smart Resume Builder', desc: 'Build professional resumes with our intuitive drag-and-drop builder and real-time preview.' },
    { icon: 'auto_awesome', title: 'AI-Powered Content', desc: 'Let AI write compelling summaries, bullet points, and tailor your resume to any job.' },
    { icon: 'assessment', title: 'ATS Score Analyzer', desc: 'Ensure your resume passes Applicant Tracking Systems with our AI scoring engine.' },
    { icon: 'palette', title: 'Beautiful Templates', desc: 'Choose from 4 professionally designed templates — modern, minimalist, creative, corporate.' },
    { icon: 'picture_as_pdf', title: 'PDF Export', desc: 'Download your resume as a polished PDF, ready to send to recruiters.' },
    { icon: 'dark_mode', title: 'Dark Mode', desc: 'Work comfortably day or night with automatic theme switching.' },
  ];
}
