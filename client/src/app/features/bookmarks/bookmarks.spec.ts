import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { vi } from 'vitest';

import { Bookmarks } from './bookmarks';
import { BookmarkService } from '../../core/services/bookmark.service';
import { Repository } from '../../core/models/repository.model';

describe('Bookmarks', () => {
  let fixture: ComponentFixture<Bookmarks>;
  let bookmarkService: BookmarkService;
  let httpMock: HttpTestingController;
  let element: HTMLElement;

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

  const secondRepository: Repository = {
    ...mockRepository,
    id: 2,
    name: 'react',
    ownerName: 'facebook',
    htmlUrl: 'https://github.com/facebook/react'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bookmarks],
      providers: [
        BookmarkService,
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: { open: vi.fn() } }
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    bookmarkService = TestBed.inject(BookmarkService);

    fixture = TestBed.createComponent(Bookmarks);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Simulate bookmarks loaded by the main layout.
  function loadBookmarks(repositories: Repository[]): void {
    bookmarkService.loadBookmarks().subscribe();

    httpMock.expectOne('/api/bookmarks').flush(repositories);

    fixture.detectChanges();
  }

  it('should create the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the page title', () => {
    expect(element.querySelector('h1')?.textContent)
      .toContain('My Bookmarks');
  });

  it('should display an empty state when no bookmarks exist', () => {
    expect(element.textContent).toContain('No bookmarks yet');
    expect(element.querySelector('.empty-state')).toBeTruthy();
    expect(element.querySelector('.bookmarks-grid')).toBeNull();
    expect(element.querySelector('.bookmark-count')).toBeNull();
  });

  it('should provide a link to the search page', () => {
    const link = element.querySelector<HTMLAnchorElement>(
      '.explore-button'
    )!;

    expect(link.getAttribute('href')).toBe('/search');
    expect(link.textContent).toContain('Explore repositories');
  });

  it('should display all saved repositories', () => {
    loadBookmarks([mockRepository, secondRepository]);

    const cards = element.querySelectorAll('app-repository-card');

    expect(cards.length).toBe(2);
    expect(element.textContent).toContain('angular');
    expect(element.textContent).toContain('react');
    expect(element.querySelector('.empty-state')).toBeNull();
  });

  it('should display the singular bookmark count', () => {
    loadBookmarks([mockRepository]);

    const count = element.querySelector('.bookmark-count');

    expect(count?.textContent?.trim()).toBe('1 repository');
  });

  it('should display the plural bookmark count', () => {
    loadBookmarks([mockRepository, secondRepository]);

    const count = element.querySelector('.bookmark-count');

    expect(count?.textContent?.trim()).toBe('2 repositories');
  });

  it('should update the gallery when a bookmark is removed', () => {
    loadBookmarks([mockRepository, secondRepository]);

    const button = element.querySelector<HTMLButtonElement>(
      '.bookmark-button'
    )!;

    button.click();

    httpMock.expectOne('/api/bookmarks/1').flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    fixture.detectChanges();

    const cards = element.querySelectorAll('app-repository-card');

    expect(cards.length).toBe(1);
    expect(element.textContent).toContain('react');
    expect(element.querySelector('.bookmark-count')?.textContent?.trim())
      .toBe('1 repository');
  });

  it('should return to the empty state after removing the last bookmark', () => {
    loadBookmarks([mockRepository]);

    const button = element.querySelector<HTMLButtonElement>(
      '.bookmark-button'
    )!;

    button.click();

    httpMock.expectOne('/api/bookmarks/1').flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    fixture.detectChanges();

    expect(element.querySelector('.empty-state')).toBeTruthy();
    expect(element.querySelector('.bookmarks-grid')).toBeNull();
    expect(element.querySelector('.bookmark-count')).toBeNull();
  });
});