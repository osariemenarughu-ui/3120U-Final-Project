import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';

interface User {
  id: string;
  username: string;
  displayName: string;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly currentUser = signal<User | null | undefined>(undefined);
  readonly user = this.currentUser.asReadonly();

  constructor() {
    // Ask the server whether the browser still has a valid session after a reload.
    this.http.get<{ user: User | null }>('/api/auth/user').subscribe({
      next: ({ user }) => this.currentUser.update((current) => current === undefined ? user : current),
      error: () => this.currentUser.update((current) => current === undefined ? null : current),
    });
  }

  register(username: string, password: string, email: string, displayName: string) {
    return this.http.post('/api/auth/register', { username, password, email, displayName });
  }

  login(username: string, password: string) {
    return this.http.post<{ user: User }>('/api/auth/login', { username, password }).pipe(
      tap(({ user }) => this.currentUser.set(user)),
    );
  }

  logout() {
    return this.http.post('/api/auth/logout', {}).pipe(
      tap(() => this.currentUser.set(null)),
    );
  }
}
