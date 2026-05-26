import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { NotificationService } from '@core/notification/notification.service';

// Sign-in screen. On success, navigates to ?returnUrl (or '/').
// Form re-enables via finalize() so a failed login can be retried.

@Component({
  selector: 'app-login-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './login.page.html'
})
export class LoginPage {
  private readonly fb     = inject(FormBuilder);
  private readonly auth   = inject(AuthService);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly form = this.fb.nonNullable.group({
    email:    ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    password: ['', [Validators.required, Validators.maxLength(256)]]
  });

  protected readonly isSubmitting = signal(false);

  // -------------------------------------------------------------------------
  // Submit
  // -------------------------------------------------------------------------

  protected submit(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    // `finalize` runs on BOTH success and error so the button never stays
    // permanently disabled — even if navigation throws after a successful
    // login, the user can still try again.
    this.auth.login(this.form.getRawValue())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.notify.success('Signed in successfully');
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
          this.router.navigateByUrl(returnUrl);
        },
        error: () => {
          // Error message is shown by the global error interceptor.
        }
      });
  }

  // -------------------------------------------------------------------------
  // Demo credentials — convenience for QA / first-run.
  // -------------------------------------------------------------------------

  protected useDemoAccount(email: string): void {
    this.form.patchValue({ email, password: 'P@ssw0rd!' });
  }
}
