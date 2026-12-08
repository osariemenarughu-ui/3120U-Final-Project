import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from './auth';

interface AssignmentFields {
  title: string;
  course: string;
  dueDate: string;
  priority: string;
  status: string;
  description: string;
}

@Component({
  imports: [FormsModule, RouterLink],
  templateUrl: './create-assignment.html',
})
export class CreateAssignment {
  protected readonly auth = inject(Auth);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly assignmentId = this.route.snapshot.paramMap.get('id');
  private readonly endpoint = this.assignmentId
    ? '/api/assignments/' + encodeURIComponent(this.assignmentId)
    : '/api/assignments';

  protected assignment: AssignmentFields = {
    title: '',
    course: '',
    dueDate: '',
    priority: 'Low',
    status: 'Not Started',
    description: '',
  };
  protected readonly ready = signal(!this.assignmentId);
  protected readonly pending = signal(false);
  protected readonly error = signal('');

  constructor() {
    effect((onCleanup) => {
      if (!this.assignmentId || !this.auth.user()) return;

      // Load the existing document before showing the editable fields.
      const request = this.http.get<AssignmentFields>(this.endpoint).subscribe({
        next: ({ title, course, dueDate, priority, status, description }) => {
          this.assignment = { title, course, dueDate, priority, status, description };
          this.ready.set(true);
        },
        error: (response) => {
          this.error.set(response.error?.message ?? 'Could not load the assignment.');
        },
      });
      onCleanup(() => request.unsubscribe());
    });
  }

  protected submit(form: NgForm) {
    if (form.invalid || this.pending() || !this.ready() || !this.auth.user()) return;

    this.pending.set(true);
    this.error.set('');

    // Both requests send the session cookie to the same-origin API.
    const request = this.assignmentId
      ? this.http.put(this.endpoint, this.assignment)
      : this.http.post(this.endpoint, this.assignment);

    request.subscribe({
      next: () => void this.router.navigate(['/assignments']),
      error: (response) => {
        this.error.set(response.error?.message ?? 'Could not save the assignment.');
        this.pending.set(false);
      },
    });
  }
}
