import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Assignment } from './assignment';
import { Auth } from './auth';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly auth = inject(Auth);
  private readonly http = inject(HttpClient);
  protected readonly assignments = signal<Assignment[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  // The board uses the same assignments as the totals.
  protected readonly columns = computed(() => [
    { label: 'To Do', style: 'todo', items: this.byStatus('Not Started') },
    { label: 'In Progress', style: 'progress', items: this.byStatus('In Progress') },
    { label: 'Completed', style: 'complete', items: this.byStatus('Completed') },
  ]);

  constructor() {
    effect((onCleanup) => {
      const user = this.auth.user();
      this.assignments.set([]);
      this.error.set('');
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

  private byStatus(status: string) {
    return this.assignments().filter((assignment) => assignment.status === status);
  }
}
