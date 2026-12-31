import {
  Component,
  computed,
  inject,
  input,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, Observable } from 'rxjs';

import { Repository } from '../../../core/models/repository.model';
import { BookmarkService } from '../../../core/services/bookmark.service';

@Component({
  selector: 'app-repository-card',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './repository-card.html',
  styleUrl: './repository-card.scss'
})
export class RepositoryCard {
  private readonly bookmarkService = inject(BookmarkService);
  private readonly snackBar = inject(MatSnackBar);

  readonly repository = input.required<Repository>();

  protected readonly isUpdating = signal(false);

  protected readonly isBookmarked = computed(() =>
    this.bookmarkService.isBookmarked(this.repository().id)
  );

  protected readonly formattedStars = computed(() =>
    new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(this.repository().stars)
  );

  protected readonly languageColor = computed(() => {
    const language = this.repository().language;

    return language
      ? LANGUAGE_COLORS[language] ?? '#94a3b8'
      : '#94a3b8';
  });

  protected toggleBookmark(): void {
    if (this.isUpdating()) {
      return;
    }

    const repositoryId = this.repository().id;
    const wasBookmarked = this.isBookmarked();

    this.isUpdating.set(true);

    const request$: Observable<Repository | void> = wasBookmarked
      ? this.bookmarkService.removeBookmark(repositoryId)
      : this.bookmarkService.addBookmark(repositoryId);

    request$
      .pipe(finalize(() => this.isUpdating.set(false)))
      .subscribe({
        next: () => {
          const message = wasBookmarked
            ? 'Repository removed from bookmarks.'
            : 'Repository added to bookmarks.';

          this.snackBar.open(message, 'Close', {
            duration: 2500
          });
        },
        error: (error: HttpErrorResponse) => {
          const message = error.status === 404 && !wasBookmarked
            ? 'Search result expired. Please search again.'
            : 'Unable to update bookmarks. Please try again.';

          this.snackBar.open(message, 'Close', {
            duration: 3500
          });
        }
      });
  }
}

const LANGUAGE_COLORS: Record<string, string> = {
  'TypeScript': '#3178c6',
  'JavaScript': '#f1e05a',
  'Python': '#3572a5',
  'C#': '#178600',
  'C++': '#f34b7d',
  'C': '#555555',
  'Java': '#b07219',
  'HTML': '#e34c26',
  'CSS': '#663399',
  'SCSS': '#c6538c',
  'PHP': '#4f5d95',
  'Ruby': '#701516',
  'Go': '#00add8',
  'Rust': '#dea584',
  'Swift': '#f05138',
  'Kotlin': '#a97bff',
  'Vue': '#41b883',
  'Dart': '#00b4ab',
  'Shell': '#89e051'
};