import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'search',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login').then(m => m.Login)
  },
  {
    path: 'search',
    loadComponent: () =>
      import('./features/search/search').then(m => m.Search),
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'search'
  }
];