import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { Repository } from '../models/repository.model';
import { AddBookmarkRequest } from '../models/bookmark.model';

@Injectable()
export class BookmarkService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/bookmarks';

  // Internal bookmark state for the current authenticated session.
  private readonly bookmarkList = signal<Repository[]>([]);

  readonly bookmarks = this.bookmarkList.asReadonly();

  readonly bookmarkCount = computed(
    () => this.bookmarkList().length
  );

  loadBookmarks(): Observable<Repository[]> {
    return this.http.get<Repository[]>(this.apiUrl).pipe(
      tap(repositories => this.bookmarkList.set(repositories))
    );
  }

  addBookmark(repositoryId: number): Observable<Repository> {
    const request: AddBookmarkRequest = { repositoryId };

    return this.http.post<Repository>(this.apiUrl, request).pipe(
      tap(repository => {
        this.bookmarkList.update(bookmarks =>
          bookmarks.some(item => item.id === repository.id)
            ? bookmarks
            : [...bookmarks, repository]
        );
      })
    );
  }

  removeBookmark(repositoryId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${repositoryId}`
    ).pipe(
      tap(() => {
        this.bookmarkList.update(bookmarks =>
          bookmarks.filter(item => item.id !== repositoryId)
        );
      })
    );
  }

  isBookmarked(repositoryId: number): boolean {
    return this.bookmarkList().some(
      repository => repository.id === repositoryId
    );
  }
}