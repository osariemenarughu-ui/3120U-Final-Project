import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from './auth';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly logoutError = signal('');

  protected logout() {
    this.logoutError.set('');
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/']),
      error: () => this.logoutError.set('Could not log out. Try again.'),
    });
  }
}
