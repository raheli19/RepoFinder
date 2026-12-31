import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { Search } from './search';
import { SearchStateService } from '../../core/services/search-state.service';
import { BookmarkService } from '../../core/services/bookmark.service';
import { Repository } from '../../core/models/repository.model';

describe('Search', () => {
  let fixture: ComponentFixture<Search>;
  let httpMock: HttpTestingController;
  let searchState: SearchStateService;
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Search],
      providers: [
        SearchStateService,
        BookmarkService,
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    searchState = TestBed.inject(SearchStateService);

    fixture = TestBed.createComponent(Search);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Simulate a user submitting the search form.
  function submitSearch(query: string): void {
    const input = element.querySelector('input')!;
    const form = element.querySelector('form')!;

    input.value = query;
    input.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );

    fixture.detectChanges();
  }

  // Simulate a successful search response.
  function respondToSearch(
    repositories: Repository[],
    totalCount: number
  ): void {
    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    request.flush({
      totalCount,
      incompleteResults: false,
      items: repositories
    });

    fixture.detectChanges();
  }

  it('should create the component', () => {
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the initial search state', () => {
    fixture.detectChanges();

    expect(element.textContent).toContain('Start exploring');
  });

  it('should display a loading indicator during a search', () => {
    fixture.detectChanges();

    submitSearch('angular');

    expect(element.querySelector('mat-spinner')).toBeTruthy();

    respondToSearch([mockRepository], 1);

    expect(element.querySelector('mat-spinner')).toBeNull();
  });

  it('should display repository cards after a successful search', () => {
    fixture.detectChanges();

    submitSearch('angular');
    respondToSearch([mockRepository], 1);

    const cards = element.querySelectorAll('app-repository-card');

    expect(cards.length).toBe(1);
    expect(element.textContent).toContain('angular');
  });

  it('should display an empty state when no results are found', () => {
    fixture.detectChanges();

    submitSearch('unknown-repository');
    respondToSearch([], 0);

    expect(element.textContent).toContain('No repositories found');
  });

  it('should display an error when GitHub is unavailable', () => {
    fixture.detectChanges();

    submitSearch('angular');

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    request.flush(
      { title: 'External service unavailable' },
      { status: 502, statusText: 'Bad Gateway' }
    );

    fixture.detectChanges();

    expect(element.textContent).toContain(
      'GitHub is temporarily unavailable.'
    );
  });

  it('should display the rate limit error message', () => {
    fixture.detectChanges();

    submitSearch('angular');

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    request.flush(
      { title: 'Rate limit exceeded' },
      { status: 429, statusText: 'Too Many Requests' }
    );

    fixture.detectChanges();

    expect(element.textContent).toContain(
      'GitHub rate limit reached'
    );
  });

  it('should hide pagination when results fit on one page', () => {
    fixture.detectChanges();

    submitSearch('angular');
    respondToSearch([mockRepository], 12);

    expect(element.querySelector('.pagination')).toBeNull();
  });

  it('should display pagination when multiple pages exist', () => {
    fixture.detectChanges();

    submitSearch('angular');
    respondToSearch([mockRepository], 100);

    expect(element.querySelector('.pagination')).toBeTruthy();
  });

  it('should limit pagination to 84 pages', () => {
    fixture.detectChanges();

    submitSearch('angular');
    respondToSearch([mockRepository], 1500000);

    const pagination = element.querySelector('.pagination')!;

    expect(pagination.textContent).toContain('84');
    expect(pagination.textContent).not.toContain('85');
  });

  it('should request the next page when Next is clicked', () => {
    fixture.detectChanges();

    submitSearch('angular');
    respondToSearch([mockRepository], 100);

    // The test environment does not implement browser scrolling.
    const anchor = element.querySelector<HTMLElement>(
      '.results-anchor'
    )!;

    anchor.scrollIntoView = vi.fn();

    const nextButton = element.querySelector<HTMLButtonElement>(
      '[aria-label="Next page"]'
    )!;

    nextButton.click();

    const request = httpMock.expectOne(
      req => req.url === '/api/repositories/search'
    );

    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('q')).toBe('angular');

    request.flush({
      totalCount: 100,
      incompleteResults: false,
      items: [mockRepository]
    });

    fixture.detectChanges();

    expect(anchor.scrollIntoView).toHaveBeenCalled();
    expect(searchState.lastSearch()?.currentPage).toBe(2);
  });

  it('should restore the previous search and current page', () => {
    searchState.saveSearch('angular', [mockRepository], 100, 3);

    fixture.detectChanges();

    expect(element.textContent).toContain('angular');

    const activePage = element.querySelector(
      '.pagination-button.active'
    );

    expect(activePage?.textContent?.trim()).toBe('3');

    httpMock.expectNone(
      req => req.url === '/api/repositories/search'
    );
  });
});