import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { BookmarkService } from '../../core/services/bookmark.service';

import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        BookmarkService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the application name', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.brand-name')?.textContent)
      .toContain('RepoFinder');
  });

  it('should display search and bookmarks navigation links', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const links = compiled.querySelectorAll('.nav-link');

    expect(links.length).toBe(2);
    expect(links[0].textContent).toContain('Search');
    expect(links[1].textContent).toContain('Bookmarks');
  });
});