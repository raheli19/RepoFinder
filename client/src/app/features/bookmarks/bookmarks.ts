import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { BookmarkService } from '../../core/services/bookmark.service';
import { RepositoryCard } from '../../shared/components/repository-card/repository-card';

@Component({
  selector: 'app-bookmarks',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    RepositoryCard
  ],
  templateUrl: './bookmarks.html',
  styleUrl: './bookmarks.scss'
})
export class Bookmarks {
  private readonly bookmarkService = inject(BookmarkService);

  protected readonly bookmarks = this.bookmarkService.bookmarks;

  protected readonly bookmarkCount = this.bookmarkService.bookmarkCount;
}