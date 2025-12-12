import { Component, OnInit, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm!: FormGroup;
  loading = signal(false);
  error = signal('');
  returnUrl = '/dashboard';
  showPassword = signal(false);

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.error.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    this.apiService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.authService.setToken(response.token);
        this.router.navigate([this.returnUrl]);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
        console.error('Error en login:', err);
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }

  fillTestCredentials(role: 'admin' | 'profesor' | 'estudiante'): void {
    console.log('adasd')
    const credentials = {
      admin: { email: 'admin@edu.com', password: 'admin123' },
      profesor: { email: 'profesor@edu.com', password: 'profe123' },
      estudiante: { email: 'estudiante@edu.com', password: 'est123' }
    };

    this.loginForm.patchValue(credentials[role]);
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }
}
