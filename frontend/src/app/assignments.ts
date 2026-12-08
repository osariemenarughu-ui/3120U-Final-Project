import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from './auth';

import { Assignment } from './assignment';

@Component({
  imports: [RouterLink],
  templateUrl: './assignments.html',
})
export class Assignments {
  protected readonly auth = inject(Auth);
  private readonly http = inject(HttpClient);
  protected readonly assignments = signal<Assignment[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly deleteError = signal('');
  protected readonly deleting = signal(false);

  constructor() {
    // Wait for the session check before requesting the account's assignments.
    effect((onCleanup) => {
      this.assignments.set([]);
      this.error.set('');
      this.deleteError.set('');
      const user = this.auth.user();
      this.loading.set(Boolean(user));
      if (!user) return;

      const request = this.http.get<Assignment[]>('/api/assignments').subscribe({
        next: (items) => {
          this.assignments.set(items);
          this.loading.set(false);
        },
        error: (response) => {
          this.error.set(response.error?.message ?? 'Could not load assignments.');
          this.loading.set(false);
        },
      });
      onCleanup(() => request.unsubscribe());
    });
  }

  protected deleteAssignment(assignment: Assignment) {
    if (!this.auth.user() || this.deleting()) return;
    if (!window.confirm('Delete "' + assignment.title + '"?')) return;

    this.deleteError.set('');
    this.deleting.set(true);
    const endpoint = '/api/assignments/' + encodeURIComponent(assignment._id);
    this.http.delete<void>(endpoint).subscribe({
      next: () => {
        this.assignments.update((items) => items.filter((item) => item._id !== assignment._id));
        this.deleting.set(false);
      },
      error: (response) => {
        this.deleteError.set(response.error?.message ?? 'Could not delete the assignment.');
        this.deleting.set(false);
      },
    });
  }
}
