import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const AI_TOOLS_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./ai-tools/ai-tools').then((m) => m.AiToolsComponent),
  },
];
