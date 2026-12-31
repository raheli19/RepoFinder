import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { vi } from 'vitest';

import { RepositoryCard } from './repository-card';
import { BookmarkService } from '../../../core/services/bookmark.service';
import { Repository } from '../../../core/models/repository.model';

describe('RepositoryCard', () => {
  let fixture: ComponentFixture<RepositoryCard>;
  let httpMock: HttpTestingController;
  let bookmarkService: BookmarkService;
  let element: HTMLElement;

  const snackBarMock = {
    open: vi.fn()
  };

  const mockRepository: Repository = {
    id: 1,
    name: 'angular',
    ownerName: 'angular',
    ownerAvatarUrl: 'https://example.com/avatar.png',
    htmlUrl: 'https://github.com/angular/angular',
    description: 'Angular framework',
    language: 'TypeScript',
    stars: 100000
  };

  beforeEach(async () => {
    snackBarMock.open.mockClear();

    await TestBed.configureTestingModule({
      imports: [RepositoryCard],
      providers: [
        BookmarkService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: snackBarMock }
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    bookmarkService = TestBed.inject(BookmarkService);

    fixture = TestBed.createComponent(RepositoryCard);
    element = fixture.nativeElement;

    fixture.componentRef.setInput('repository', mockRepository);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  function getBookmarkButton(): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>(
      '.bookmark-button'
    )!;
  }

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display repository details', () => {
    expect(element.querySelector('.repository-name')?.textContent)
      .toContain('angular');

    expect(element.querySelector('.owner-name')?.textContent)
      .toContain('@angular');

    expect(element.querySelector('.repository-description')?.textContent)
      .toContain('Angular framework');

    expect(element.querySelector('.language')?.textContent)
      .toContain('TypeScript');
  });

  it('should display the owner avatar', () => {
    const avatar = element.querySelector<HTMLImageElement>(
      '.owner-avatar'
    )!;

    expect(avatar.src).toBe(mockRepository.ownerAvatarUrl);
    expect(avatar.alt).toBe('angular');
  });

  it('should format the repository star count', () => {
    expect(element.querySelector('.stars')?.textContent)
      .toContain('100K');
  });

  it('should display fallback values for missing information', () => {
    fixture.componentRef.setInput('repository', {
      ...mockRepository,
      description: '',
      language: ''
    });

    fixture.detectChanges();

    expect(element.textContent).toContain('No description available.');
    expect(element.textContent).toContain('Other');
  });

  it('should provide a secure external GitHub link', () => {
    const link = element.querySelector<HTMLAnchorElement>(
      '.github-link'
    )!;

    expect(link.href).toBe(mockRepository.htmlUrl);
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.rel).toContain('noreferrer');
  });

  it('should add a bookmark when the button is clicked', () => {
    const button = getBookmarkButton();

    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();

    const request = httpMock.expectOne('/api/bookmarks');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ repositoryId: 1 });

    request.flush(mockRepository);
    fixture.detectChanges();

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.classList.contains('bookmarked')).toBe(true);
    expect(button.querySelector('mat-icon')?.textContent?.trim())
      .toBe('bookmark');

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Repository added to bookmarks.',
      'Close',
      expect.any(Object)
    );
  });

  it('should remove an existing bookmark', () => {
    bookmarkService.loadBookmarks().subscribe();
    httpMock.expectOne('/api/bookmarks').flush([mockRepository]);

    fixture.detectChanges();

    const button = getBookmarkButton();

    button.click();

    const request = httpMock.expectOne('/api/bookmarks/1');

    expect(request.request.method).toBe('DELETE');

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    fixture.detectChanges();

    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.querySelector('mat-icon')?.textContent?.trim())
      .toBe('bookmark_border');

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Repository removed from bookmarks.',
      'Close',
      expect.any(Object)
    );
  });

  it('should disable the button while updating bookmarks', () => {
    const button = getBookmarkButton();

    button.click();
    fixture.detectChanges();

    expect(button.disabled).toBe(true);

    httpMock.expectOne('/api/bookmarks').flush(mockRepository);

    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it('should display an error when the search result has expired', () => {
    const button = getBookmarkButton();

    button.click();

    httpMock.expectOne('/api/bookmarks').flush(
      { title: 'Repository not found' },
      { status: 404, statusText: 'Not Found' }
    );

    fixture.detectChanges();

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Search result expired. Please search again.',
      'Close',
      expect.any(Object)
    );

    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('should display an error when updating bookmarks fails', () => {
    getBookmarkButton().click();

    httpMock.expectOne('/api/bookmarks').flush(
      { title: 'Internal server error' },
      { status: 500, statusText: 'Internal Server Error' }
    );

    fixture.detectChanges();

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Unable to update bookmarks. Please try again.',
      'Close',
      expect.any(Object)
    );
  });
});