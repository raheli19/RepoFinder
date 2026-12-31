import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { BookmarkService } from './bookmark.service';
import { Repository } from '../models/repository.model';

describe('BookmarkService', () => {
  let service: BookmarkService;
  let httpMock: HttpTestingController;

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BookmarkService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(BookmarkService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should start with an empty bookmark list', () => {
    expect(service.bookmarks()).toEqual([]);
    expect(service.bookmarkCount()).toBe(0);
  });

  it('should load bookmarks from the API', () => {
    service.loadBookmarks().subscribe();

    const request = httpMock.expectOne('/api/bookmarks');

    expect(request.request.method).toBe('GET');

    request.flush([mockRepository]);

    expect(service.bookmarks()).toEqual([mockRepository]);
    expect(service.bookmarkCount()).toBe(1);
  });

  it('should add a bookmark and update the counter', () => {
    service.addBookmark(1).subscribe();

    const request = httpMock.expectOne('/api/bookmarks');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ repositoryId: 1 });

    request.flush(mockRepository);

    expect(service.bookmarks()).toEqual([mockRepository]);
    expect(service.bookmarkCount()).toBe(1);
    expect(service.isBookmarked(1)).toBe(true);
  });

  it('should not add duplicate bookmarks', () => {
    service.addBookmark(1).subscribe();
    httpMock.expectOne('/api/bookmarks').flush(mockRepository);

    service.addBookmark(1).subscribe();
    httpMock.expectOne('/api/bookmarks').flush(mockRepository);

    expect(service.bookmarks()).toEqual([mockRepository]);
    expect(service.bookmarkCount()).toBe(1);
  });

  it('should remove a bookmark and update the counter', () => {
    service.loadBookmarks().subscribe();
    httpMock.expectOne('/api/bookmarks').flush([mockRepository]);

    service.removeBookmark(1).subscribe();

    const request = httpMock.expectOne('/api/bookmarks/1');

    expect(request.request.method).toBe('DELETE');

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    expect(service.bookmarks()).toEqual([]);
    expect(service.bookmarkCount()).toBe(0);
    expect(service.isBookmarked(1)).toBe(false);
  });

  it('should return false for an unknown repository', () => {
    expect(service.isBookmarked(999)).toBe(false);
  });

  it('should preserve bookmarks when adding a bookmark fails', () => {
    service.loadBookmarks().subscribe();
    httpMock.expectOne('/api/bookmarks').flush([mockRepository]);

    service.addBookmark(2).subscribe({
      error: error => {
        expect(error.status).toBe(404);
      }
    });

    httpMock.expectOne('/api/bookmarks').flush(
      { title: 'Repository not found' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(service.bookmarks()).toEqual([mockRepository]);
    expect(service.bookmarkCount()).toBe(1);
  });

  it('should preserve bookmarks when removal fails', () => {
    service.loadBookmarks().subscribe();
    httpMock.expectOne('/api/bookmarks').flush([mockRepository]);

    service.removeBookmark(1).subscribe({
      error: error => {
        expect(error.status).toBe(500);
      }
    });

    httpMock.expectOne('/api/bookmarks/1').flush(
      { title: 'Internal server error' },
      { status: 500, statusText: 'Internal Server Error' }
    );

    expect(service.isBookmarked(1)).toBe(true);
    expect(service.bookmarkCount()).toBe(1);
  });
});