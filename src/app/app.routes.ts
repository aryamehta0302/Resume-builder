import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/landing').then((m) => m.LandingComponent),
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then(
        (m) => m.DASHBOARD_ROUTES
      ),
  },
  {
    path: 'builder',
    loadChildren: () =>
      import('./features/builder/builder.routes').then(
        (m) => m.BUILDER_ROUTES
      ),
  },
  {
    path: 'ai-tools',
    loadChildren: () =>
      import('./features/ai-tools/ai-tools.routes').then(
        (m) => m.AI_TOOLS_ROUTES
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
