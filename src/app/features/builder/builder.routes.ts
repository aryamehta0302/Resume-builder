import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const BUILDER_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./resume-builder/resume-builder').then((m) => m.ResumeBuilderComponent),
  },
  {
    path: ':id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./resume-builder/resume-builder').then((m) => m.ResumeBuilderComponent),
  },
];
