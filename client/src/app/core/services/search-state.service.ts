import { Injectable, signal } from '@angular/core';
import { Repository } from '../models/repository.model';

interface SearchState {
  query: string;
  repositories: Repository[];
  totalCount: number;
  currentPage: number;
}

@Injectable()
export class SearchStateService {
  private readonly state = signal<SearchState | null>(null);

  readonly lastSearch = this.state.asReadonly();

  saveSearch(
    query: string,
    repositories: Repository[],
    totalCount: number,
    currentPage: number
  ): void {
    this.state.set({
      query,
      repositories,
      totalCount,
      currentPage
    });
  }

  clearSearch(): void {
    this.state.set(null);
  }
}