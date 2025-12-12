import { Component, signal, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent {
  private authService = inject(AuthService);
  private apiService = inject(ApiService);

  currentUser = this.authService.currentUser;
  userName = computed(() => {
    const user = this.currentUser();
    return user ? `${user.nombre} ${user.apellido}` : '';
  });
  userRole = computed(() => this.currentUser()?.role || '');

  totalUsuarios = signal(0);
  totalCursos = signal(0);
  cursosActivos = signal(0);
  loading = signal(true);

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading.set(true);

    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.totalUsuarios.set(users.length);
      }
    });

    this.apiService.getCourses().subscribe({
      next: (courses) => {
        this.totalCursos.set(courses.length);
        this.cursosActivos.set(courses.filter(c => c.estado === 'activo').length);
        this.loading.set(false);
      }
    });
  }

  getRoleLabel(): string {
    const role = this.userRole();
    const labels: Record<string, string> = {
      'admin': 'Administrador',
      'profesor': 'Profesor',
      'estudiante': 'Estudiante'
    };
    return labels[role] || role;
  }
}
