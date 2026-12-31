import { TestBed } from '@angular/core/testing';

import { SearchStateService } from './search-state.service';
import { Repository } from '../models/repository.model';

describe('SearchStateService', () => {
  let service: SearchStateService;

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
      providers: [SearchStateService]
    });

    service = TestBed.inject(SearchStateService);
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should start without a saved search', () => {
    expect(service.lastSearch()).toBeNull();
  });

  it('should save search results and pagination', () => {
    service.saveSearch('angular', [mockRepository], 1500, 3);

    expect(service.lastSearch()).toEqual({
      query: 'angular',
      repositories: [mockRepository],
      totalCount: 1500,
      currentPage: 3
    });
  });

  it('should replace the previous search with a new search', () => {
    service.saveSearch('angular', [mockRepository], 1500, 3);
    service.saveSearch('react', [], 0, 1);

    expect(service.lastSearch()).toEqual({
      query: 'react',
      repositories: [],
      totalCount: 0,
      currentPage: 1
    });
  });

  it('should preserve a search with no results', () => {
    service.saveSearch('unknown-repository', [], 0, 1);

    expect(service.lastSearch()).toEqual({
      query: 'unknown-repository',
      repositories: [],
      totalCount: 0,
      currentPage: 1
    });
  });

  it('should clear the saved search', () => {
    service.saveSearch('angular', [mockRepository], 1500, 3);

    service.clearSearch();

    expect(service.lastSearch()).toBeNull();
  });
});