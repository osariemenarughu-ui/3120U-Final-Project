import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from './auth';

@Component({
  imports: [FormsModule, RouterLink],
  templateUrl: './auth-form.html',
})
export class AuthForm {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly registering = this.route.snapshot.data['registering'] === true;
  protected readonly registered = this.route.snapshot.queryParamMap.get('registered') === '1';
  protected username = '';
  protected password = '';
  protected email = '';
  protected displayName = '';
  protected error = '';
  protected pending = false;

  protected submit(form: NgForm) {
    if (form.invalid || this.pending) return;

    this.pending = true;
    this.error = '';

    const request = this.registering
      ? this.auth.register(this.username, this.password, this.email, this.displayName)
      : this.auth.login(this.username, this.password);

    request.subscribe({
      next: () => {
        if (this.registering) {
          void this.router.navigate(['/login'], { queryParams: { registered: '1' } });
        } else {
          void this.router.navigate(['/']);
        }
      },
      error: (response) => {
        this.pending = false;
        this.error = response.error?.message ?? 'Could not connect to TrackIt. Try again.';
      },
    });
  }
}
