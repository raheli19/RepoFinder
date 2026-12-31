import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    // Only attach the JWT to requests targeting our API.
    if (!token || !req.url.startsWith('/api/') || req.url === '/api/auth/login') {
        return next(req);
    }

    const authenticatedRequest = req.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });

    return next(authenticatedRequest).pipe(
        catchError((error: HttpErrorResponse) => {

            // Clear the current session when the API rejects its token.
            if (error.status === 401 && authService.getToken() === token) {
                authService.clearSession();

                void router.navigate(['/login'], {
                    replaceUrl: true,
                    state: { sessionExpired: true }
                });
            }

            return throwError(() => error);
        })
    );
};