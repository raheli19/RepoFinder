import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  const authServiceMock = {
    getToken: vi.fn(),
    clearSession: vi.fn()
  };

  const routerMock = {
    navigate: vi.fn()
  };

  beforeEach(() => {
    vi.resetAllMocks();

    authServiceMock.getToken.mockReturnValue('test-token');
    routerMock.navigate.mockResolvedValue(true);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach the JWT to API requests', () => {
    http.get('/api/bookmarks').subscribe();

    const request = httpMock.expectOne('/api/bookmarks');

    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer test-token');

    request.flush([]);
  });

  it('should not attach a token when the user is not authenticated', () => {
    authServiceMock.getToken.mockReturnValue(null);

    http.get('/api/bookmarks').subscribe();

    const request = httpMock.expectOne('/api/bookmarks');

    expect(request.request.headers.has('Authorization')).toBe(false);

    request.flush([]);
  });

  it('should not attach the JWT to external requests', () => {
    http.get('https://api.github.com').subscribe();

    const request = httpMock.expectOne('https://api.github.com');

    expect(request.request.headers.has('Authorization')).toBe(false);

    request.flush({});
  });

  it('should not attach the JWT to login requests', () => {
    http.post('/api/auth/login', {}).subscribe();

    const request = httpMock.expectOne('/api/auth/login');

    expect(request.request.headers.has('Authorization')).toBe(false);

    request.flush({});
  });

  it('should clear the session and redirect after a 401 response', () => {
    const handleError = vi.fn();

    http.get('/api/bookmarks').subscribe({
      error: handleError
    });

    httpMock.expectOne('/api/bookmarks').flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    expect(authServiceMock.clearSession).toHaveBeenCalledTimes(1);

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/login'],
      {
        replaceUrl: true,
        state: { sessionExpired: true }
      }
    );

    expect(handleError).toHaveBeenCalledWith(
      expect.objectContaining({ status: 401 })
    );
  });

  it('should not redirect when login credentials are invalid', () => {
    http.post('/api/auth/login', {}).subscribe({
      error: vi.fn()
    });

    httpMock.expectOne('/api/auth/login').flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    expect(authServiceMock.clearSession).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should preserve the session when the server returns an error', () => {
    http.get('/api/bookmarks').subscribe({
      error: vi.fn()
    });

    httpMock.expectOne('/api/bookmarks').flush(null, {
      status: 500,
      statusText: 'Internal Server Error'
    });

    expect(authServiceMock.clearSession).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should not clear a newer session after an old request fails', () => {
    http.get('/api/bookmarks').subscribe({
      error: vi.fn()
    });

    const request = httpMock.expectOne('/api/bookmarks');

    // Simulate a new login before the previous request completes.
    authServiceMock.getToken.mockReturnValue('new-token');

    request.flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    expect(authServiceMock.clearSession).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});