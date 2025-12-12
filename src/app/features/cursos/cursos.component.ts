import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Course, CourseStatus, CourseLevel, User } from '../../core/models';

@Component({
  selector: 'app-cursos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './cursos.component.html',
  styleUrl: './cursos.component.css'
})
export class CursosComponent implements OnInit {
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);

  cursos = signal<Course[]>([]);
  filteredCursos = signal<Course[]>([]);
  profesores = signal<User[]>([]);
  searchTerm = signal('');
  filterEstado = signal<string>('');
  filterNivel = signal<string>('');
  loading = signal(true);

  currentUser = this.authService.currentUser;
  currentUserRole = computed(() => this.currentUser()?.role || '');

  // Formulario
  mostrarFormulario = signal(false);
  cursoEditando = signal<Course | null>(null);
  cursoForm: FormGroup;

  constructor() {
    this.cursoForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      codigo: ['', Validators.required],
      profesorId: ['', Validators.required],
      creditos: [3, [Validators.required, Validators.min(1), Validators.max(6)]],
      nivel: ['', Validators.required],
      estado: ['activo', Validators.required],
      capacidadMaxima: [30, [Validators.required, Validators.min(10)]]
    });
  }

  ngOnInit(): void {
    this.loadData();
    this.loadProfesores();
  }

  loadData(): void {
    const user = this.currentUser();
    if (!user) return;

    this.apiService.getCoursesByRole(user.id, user.role).subscribe({
      next: (data) => {
        this.cursos.set(data);
        this.applyFilters();
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error:', err);
        this.loading.set(false);
      }
    });
  }

  loadProfesores(): void {
    if (this.canEdit()) {
      this.apiService.getUsers().subscribe({
        next: (data) => {
          this.profesores.set(data.filter(u => u.role === 'profesor'));
        }
      });
    }
  }

  applyFilters(): void {
    let filtered = [...this.cursos()];

    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(c =>
        c.nombre.toLowerCase().includes(search) ||
        c.codigo.toLowerCase().includes(search) ||
        c.profesorNombre.toLowerCase().includes(search)
      );
    }

    const estado = this.filterEstado();
    if (estado) {
      filtered = filtered.filter(c => c.estado === estado);
    }

    const nivel = this.filterNivel();
    if (nivel) {
      filtered = filtered.filter(c => c.nivel === nivel);
    }

    this.filteredCursos.set(filtered);
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.applyFilters();
  }

  onEstadoChange(value: string): void {
    this.filterEstado.set(value);
    this.applyFilters();
  }

  onNivelChange(value: string): void {
    this.filterNivel.set(value);
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.filterEstado.set('');
    this.filterNivel.set('');
    this.applyFilters();
  }

  canEdit(): boolean {
    const role = this.currentUserRole();
    return role === 'admin' || role === 'profesor';
  }

  abrirFormularioNuevo(): void {
    this.cursoEditando.set(null);
    this.cursoForm.reset({
      creditos: 3,
      estado: 'activo',
      capacidadMaxima: 30
    });
    this.mostrarFormulario.set(true);
  }

  editarCurso(curso: Course): void {
    this.cursoEditando.set(curso);
    this.cursoForm.patchValue({
      nombre: curso.nombre,
      descripcion: curso.descripcion,
      codigo: curso.codigo,
      profesorId: curso.profesorId,
      creditos: curso.creditos,
      nivel: curso.nivel,
      estado: curso.estado,
      capacidadMaxima: curso.capacidadMaxima
    });
    this.mostrarFormulario.set(true);
  }

  guardarCurso(): void {
    if (this.cursoForm.invalid) {
      this.cursoForm.markAllAsTouched();
      return;
    }

    const formData = this.cursoForm.value;
    const profesor = this.profesores().find(p => p.id === formData.profesorId);

    if (this.cursoEditando()) {
      const updateData = {
        ...formData,
        profesorNombre: profesor ? `${profesor.nombre} ${profesor.apellido}` : '',
        estudiantesInscritos: this.cursoEditando()!.estudiantesInscritos
      };

      this.apiService.updateCourse(this.cursoEditando()!.id, updateData).subscribe({
        next: (cursoActualizado) => {
          const index = this.cursos().findIndex(c => c.id === cursoActualizado.id);
          const updated = [...this.cursos()];
          updated[index] = cursoActualizado;
          this.cursos.set(updated);
          this.applyFilters();
          this.cerrarFormulario();
          alert('Curso actualizado');
        },
        error: () => alert('Error al actualizar')
      });
    } else {
      const nuevoCurso = {
        ...formData,
        profesorNombre: profesor ? `${profesor.nombre} ${profesor.apellido}` : '',
        fechaInicio: new Date().toISOString(),
        fechaFin: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        estudiantesInscritos: 0
      };

      this.apiService.createCourse(nuevoCurso).subscribe({
        next: (curso) => {
          this.cursos.set([...this.cursos(), curso]);
          this.applyFilters();
          this.cerrarFormulario();
          alert('Curso creado');
        },
        error: () => alert('Error al crear')
      });
    }
  }

  eliminarCurso(curso: Course): void {
    if (!confirm(`¿Eliminar "${curso.nombre}"?`)) return;

    this.apiService.deleteCourse(curso.id).subscribe({
      next: () => {
        this.cursos.set(this.cursos().filter(c => c.id !== curso.id));
        this.applyFilters();
        alert('Curso eliminado');
      },
      error: () => alert('Error al eliminar')
    });
  }

  cambiarEstadoCurso(curso: Course, nuevoEstado: CourseStatus): void {
    if (!this.canEdit()) return;

    this.apiService.updateCourse(curso.id, { estado: nuevoEstado }).subscribe({
      next: () => {
        curso.estado = nuevoEstado;
        this.cursos.set([...this.cursos()]);
        alert(`Estado: ${nuevoEstado}`);
      },
      error: () => alert('Error')
    });
  }

  cerrarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.cursoEditando.set(null);
    this.cursoForm.reset();
  }

  getEstadoBadgeClass(estado: CourseStatus): string {
    const classes: Record<CourseStatus, string> = {
      'activo': 'bg-success',
      'inactivo': 'bg-secondary',
      'finalizado': 'bg-info'
    };
    return classes[estado] || 'bg-secondary';
  }

  getNivelClass(nivel: CourseLevel): string {
    const classes: Record<CourseLevel, string> = {
      'básico': 'text-success',
      'intermedio': 'text-warning',
      'avanzado': 'text-danger'
    };
    return classes[nivel] || 'text-secondary';
  }
}
