import { Component, input, OnInit, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-search-bar',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss'
})
export class SearchBar implements OnInit {
  readonly isLoading = input(false);

  readonly searchSubmitted = output<string>();
  readonly searchCleared = output<void>();
  readonly initialQuery = input('');

  protected readonly searchControl = new FormControl('', {
    nonNullable: true
  });

  ngOnInit(): void {
    this.searchControl.setValue(this.initialQuery());
  }

  protected onSubmit(): void {
    const query = this.searchControl.value.trim();

    if (!query || this.isLoading()) {
      return;
    }

    this.searchSubmitted.emit(query);
  }

  protected clearSearch(): void {
    this.searchControl.reset();
    this.searchCleared.emit();
  }
}