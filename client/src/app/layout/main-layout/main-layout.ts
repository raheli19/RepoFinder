import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { BookmarkService } from '../../core/services/bookmark.service';
import { SearchStateService } from '../../core/services/search-state.service';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Navbar],
  providers: [BookmarkService, SearchStateService],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout implements OnInit {
  private readonly bookmarkService = inject(BookmarkService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.bookmarkService.loadBookmarks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.snackBar.open(
            'Unable to load bookmarks.',
            'Close',
            { duration: 4000 }
          );
        }
      });
  }
}