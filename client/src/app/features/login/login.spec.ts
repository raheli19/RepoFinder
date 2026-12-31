import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { Login } from './login';
import { AuthService } from '../../core/services/auth.service';
import { LoginResponse } from '../../core/models/auth.model';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let element: HTMLElement;

  const authServiceMock = {
    login: vi.fn()
  };

  const routerMock = {
    navigate: vi.fn(),
    currentNavigation: vi.fn()
  };

  const mockResponse: LoginResponse = {
    accessToken: 'test-token',
    username: 'demo1',
    expiresAt: '2030-01-01T12:00:00Z'
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    routerMock.currentNavigation.mockReturnValue(null);
    routerMock.navigate.mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();
  });

  // Create the component with an optional expired session.
  function createComponent(sessionExpired = false): void {
    if (sessionExpired) {
      routerMock.currentNavigation.mockReturnValue({
        extras: {
          state: { sessionExpired: true }
        }
      });
    }

    fixture = TestBed.createComponent(Login);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  // Simulate user input.
  function fillForm(username: string, password: string): void {
    const usernameInput =
      element.querySelector<HTMLInputElement>('#username')!;

    const passwordInput =
      element.querySelector<HTMLInputElement>('#password')!;

    usernameInput.value = username;
    usernameInput.dispatchEvent(new Event('input'));

    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();
  }

  function submitForm(): void {
    const form = element.querySelector('form')!;

    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    fixture.detectChanges();
  }

  it('should create the component', () => {
    createComponent();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the login form', () => {
    createComponent();

    expect(element.textContent).toContain('Welcome back');
    expect(element.querySelector('#username')).toBeTruthy();
    expect(element.querySelector('#password')).toBeTruthy();
    expect(element.textContent).toContain('Sign in');
  });

  it('should prevent submission with empty credentials', () => {
    createComponent();

    submitForm();

    expect(authServiceMock.login).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Username is required.');
    expect(element.textContent).toContain('Password is required.');
  });

  it('should reject usernames longer than 50 characters', () => {
    createComponent();

    fillForm('a'.repeat(51), 'password');
    submitForm();

    expect(authServiceMock.login).not.toHaveBeenCalled();
    expect(element.textContent)
      .toContain('Username cannot exceed 50 characters.');
  });

  it('should reject passwords longer than 128 characters', () => {
    createComponent();

    fillForm('demo1', 'a'.repeat(129));
    submitForm();

    expect(authServiceMock.login).not.toHaveBeenCalled();
    expect(element.textContent)
      .toContain('Password cannot exceed 128 characters.');
  });

  it('should hide the password by default', () => {
    createComponent();

    const passwordInput =
      element.querySelector<HTMLInputElement>('#password')!;

    expect(passwordInput.type).toBe('password');
  });

  it('should toggle password visibility', () => {
    createComponent();

    const passwordInput =
      element.querySelector<HTMLInputElement>('#password')!;

    const toggleButton = element.querySelector<HTMLButtonElement>(
      '[aria-label="Show password"]'
    )!;

    toggleButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('text');

    toggleButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('password');
  });

  it('should redirect to search after a successful login', () => {
    authServiceMock.login.mockReturnValue(of(mockResponse));

    createComponent();

    fillForm('demo1', 'test-password');
    submitForm();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      username: 'demo1',
      password: 'test-password'
    });

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/search'],
      { replaceUrl: true }
    );
  });

  it('should display an error for invalid credentials', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401 }))
    );

    createComponent();

    fillForm('demo1', 'wrong-password');
    submitForm();

    expect(element.textContent)
      .toContain('Invalid username or password.');

    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should display an error when the server is unavailable', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    createComponent();

    fillForm('demo1', 'test-password');
    submitForm();

    expect(element.textContent)
      .toContain('Unable to sign in. Please try again later.');

    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should prevent duplicate login requests', () => {
    const pendingLogin = new Subject<LoginResponse>();

    authServiceMock.login.mockReturnValue(pendingLogin);

    createComponent();

    fillForm('demo1', 'test-password');

    submitForm();
    submitForm();

    expect(authServiceMock.login).toHaveBeenCalledTimes(1);

    pendingLogin.complete();
  });

  it('should hide the session expiration message by default', () => {
    createComponent();

    expect(element.querySelector('.session-message')).toBeNull();
  });

  it('should display a message when the session has expired', () => {
    createComponent(true);

    expect(element.querySelector('.session-message')).toBeTruthy();

    expect(element.textContent)
      .toContain('Your session has expired. Please sign in again.');
  });

  it('should clear the expiration message on a new login attempt', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401 }))
    );

    createComponent(true);

    fillForm('demo1', 'wrong-password');
    submitForm();

    expect(element.querySelector('.session-message')).toBeNull();

    expect(element.textContent)
      .toContain('Invalid username or password.');
  });
});