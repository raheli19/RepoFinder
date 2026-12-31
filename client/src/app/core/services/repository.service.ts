import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { SearchResponse } from '../models/repository.model';

@Injectable({
  providedIn: 'root'
})
export class RepositoryService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/repositories';

  searchRepositories(
    query: string,
    page: number = 1,
    perPage: number = 12
  ): Observable<SearchResponse> {
    const params = new HttpParams()
      .set('q', query.trim())
      .set('page', page)
      .set('perPage', perPage);

    return this.http.get<SearchResponse>(
      `${this.apiUrl}/search`,
      { params }
    );
  }
}