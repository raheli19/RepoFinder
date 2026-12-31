import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { RepositoryService } from './repository.service';
import { SearchResponse } from '../models/repository.model';

describe('RepositoryService', () => {
  let service: RepositoryService;
  let httpMock: HttpTestingController;

  const mockResponse: SearchResponse = {
    totalCount: 0,
    incompleteResults: false,
    items: []
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(RepositoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should search repositories with default pagination', () => {
    service.searchRepositories('angular').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('q')).toBe('angular');
    expect(request.request.params.get('page')).toBe('1');
    expect(request.request.params.get('perPage')).toBe('12');

    request.flush(mockResponse);
  });

  it('should use custom pagination parameters', () => {
    service.searchRepositories('react', 3, 24).subscribe();

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    expect(request.request.params.get('page')).toBe('3');
    expect(request.request.params.get('perPage')).toBe('24');

    request.flush(mockResponse);
  });

  it('should trim whitespace from the search query', () => {
    service.searchRepositories('   angular   ').subscribe();

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    expect(request.request.params.get('q')).toBe('angular');

    request.flush(mockResponse);
  });

  it('should propagate API errors', () => {
    service.searchRepositories('angular').subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: error => {
        expect(error.status).toBe(429);
      }
    });

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    request.flush(
      { title: 'Rate limit exceeded' },
      { status: 429, statusText: 'Too Many Requests' }
    );
  });
});