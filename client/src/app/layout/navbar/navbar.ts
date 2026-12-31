import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { finalize } from 'rxjs';
import { BookmarkService } from '../../core/services/bookmark.service';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly bookmarkService = inject(BookmarkService);

  protected readonly username = computed(
    () => this.authService.getUsername() ?? 'User'
  );

  protected readonly userInitial = computed(
    () => this.username().charAt(0).toUpperCase()
  );

  protected readonly bookmarkCount = this.bookmarkService.bookmarkCount;

  protected readonly isLoggingOut = signal(false);

  protected logout(): void {
    if (this.isLoggingOut()) {
      return;
    }

    this.isLoggingOut.set(true);

    this.authService.logout()
      .pipe(
        finalize(() => {
          this.isLoggingOut.set(false);
          this.router.navigate(['/login'], { replaceUrl: true });
        })
      )
      .subscribe({
        error: () => {
          console.warn('Unable to confirm server-side logout.');
        }
      });
  }
}