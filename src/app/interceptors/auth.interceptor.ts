import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  // Get the auth token from the service
  const authToken = authService.getToken();

  // Clone the request and add the authorization header if token exists
  let authReq = req;
  if (authToken) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${authToken}`)
    });
  }

  // Handle the request and catch errors
  return next(authReq).pipe(
    catchError(error => {
      // Handle 401 Unauthorized errors
      if (error.status === 401) {
        // Token might be expired or invalid
        authService.logout();
        router.navigate(['/login']);
        snackBar.open('Your session has expired. Please login again.', 'Close', {
          duration: 5000
        });
      }
      
      // Handle 403 Forbidden errors
      if (error.status === 403) {
        snackBar.open('You do not have permission to perform this action.', 'Close', {
          duration: 5000
        });
      }

      // Handle 500 Internal Server Error
      if (error.status === 500) {
        snackBar.open('Server error occurred. Please try again later.', 'Close', {
          duration: 5000
        });
      }

      // Handle network errors
      if (error.status === 0) {
        snackBar.open('Network error. Please check your connection.', 'Close', {
          duration: 5000
        });
      }

      return throwError(() => error);
    })
  );
};
