import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';

import { LoginRequest, LoginResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/auth';

  // Keep authentication data in memory.
  private readonly currentUser = signal<LoginResponse | null>(null);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, request)
      .pipe(
        tap(response => this.currentUser.set(response))
      );
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/logout`, {})
      .pipe(
        finalize(() => this.clearSession())
      );
  }

  getToken(): string | null {
    return this.currentUser()?.accessToken ?? null;
  }

  getUsername(): string | null {
    return this.currentUser()?.username ?? null;
  }

  isAuthenticated(): boolean {
    const user = this.currentUser();

    if (!user) {
      return false;
    }

    return new Date(user.expiresAt).getTime() > Date.now();
  }

  clearSession(): void {
    this.currentUser.set(null);
  }
}