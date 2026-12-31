import {
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  OnInit,
  ElementRef,
  viewChild,
  afterNextRender,
  Injector
} from '@angular/core';
import { SearchStateService } from '../../core/services/search-state.service';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';

import { RepositoryService } from '../../core/services/repository.service';
import { Repository } from '../../core/models/repository.model';
import { SearchBar } from '../../shared/components/search-bar/search-bar';
import { RepositoryCard } from '../../shared/components/repository-card/repository-card';

@Component({
  selector: 'app-search',
  imports: [
    SearchBar,
    RepositoryCard,
    MatIconModule,
    MatProgressSpinnerModule,
    DecimalPipe
  ],
  templateUrl: './search.html',
  styleUrl: './search.scss'
})
export class Search implements OnInit {
  private readonly repositoryService = inject(RepositoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly searchStateService = inject(SearchStateService);
  private readonly resultsAnchor = viewChild.required<ElementRef<HTMLElement>>('resultsAnchor');

  protected readonly repositories = signal<Repository[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly searchQuery = signal('');

  protected readonly currentPage = signal(1);
  protected readonly pageSize = 12;
  // GitHub Search API allows access to the first 1,000 results.
  protected readonly maxResults = 1000;

  protected readonly totalPages = computed(() =>
    Math.ceil(Math.min(this.totalCount(), this.maxResults) / this.pageSize)
  );

  ngOnInit(): void {
    const savedSearch = this.searchStateService.lastSearch();

    if (savedSearch) {
      this.searchQuery.set(savedSearch.query);
      this.repositories.set(savedSearch.repositories);
      this.totalCount.set(savedSearch.totalCount);
      this.currentPage.set(savedSearch.currentPage);
    }
  }
  protected searchRepositories(
    query: string,
    page: number = 1,
    scrollToResults = false
  ): void {
    if (!query.trim() || this.isLoading()) {
      return;
    }

    this.searchQuery.set(query.trim());
    this.currentPage.set(page);
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.repositories.set([]);
    this.totalCount.set(0);

    this.repositoryService
      .searchRepositories(query, page, this.pageSize)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: response => {
          this.repositories.set(response.items);
          this.totalCount.set(response.totalCount);
          // Scroll after Angular has rendered the new results.
          if (scrollToResults) {
            afterNextRender(() => {
              this.resultsAnchor().nativeElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
              });
            }, { injector: this.injector });
          }

          // Preserve the search state when navigating between pages.
          this.searchStateService.saveSearch(
            this.searchQuery(),
            response.items,
            response.totalCount,
            this.currentPage()
          );
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(this.getErrorMessage(error.status));
        }
      });
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    this.repositories.set([]);
    this.totalCount.set(0);
    this.currentPage.set(1);
    this.errorMessage.set('');

    this.searchStateService.clearSearch();
  }

  private getErrorMessage(status: number): string {
    switch (status) {
      case 400:
        return 'Please enter a valid search query.';
      case 401:
        return 'Your session has expired. Please sign in again.';
      case 422:
        return 'Unable to process this search. Please check your query or try again later.';
      case 429:
        return 'GitHub rate limit reached. Please try again later.';
      case 502:
      case 504:
        return 'GitHub is temporarily unavailable.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }

  protected changePage(page: number): void {
    if (
      page < 1 ||
      page > this.totalPages() ||
      page === this.currentPage() ||
      this.isLoading()
    ) {
      return;
    }

    this.searchRepositories(this.searchQuery(), page, true);
  }
}