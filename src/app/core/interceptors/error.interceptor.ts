/**
 * Error interceptor - global HTTP error handling
 */
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 401:
          auth.logout();
          break;
        case 403:
          router.navigate(['/dashboard']);
          break;
        case 0:
          console.error('Network error: Unable to reach the server');
          break;
        default:
          console.error(`HTTP Error ${error.status}:`, error.message);
      }

      return throwError(() => error);
    }),
  );
};
