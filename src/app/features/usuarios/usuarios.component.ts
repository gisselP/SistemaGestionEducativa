import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { User, UserRole, UserStatus } from '../../core/models';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css'
})
export class UsuariosComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);

  usuarios = signal<User[]>([]);
  filteredUsuarios = signal<User[]>([]);
  searchTerm = signal('');
  filterRole = signal<string>('');
  loading = signal(true);
  
  // Formulario
  mostrarFormulario = signal(false);
  usuarioEditando = signal<User | null>(null);
  usuarioForm: FormGroup;

  constructor() {
    this.usuarioForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.apiService.getUsers().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.applyFilters();
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar usuarios:', err);
        this.loading.set(false);
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.usuarios()];

    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(u =>
        u.nombre.toLowerCase().includes(search) ||
        u.apellido.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
      );
    }

    const role = this.filterRole();
    if (role) {
      filtered = filtered.filter(u => u.role === role);
    }

    this.filteredUsuarios.set(filtered);
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.applyFilters();
  }

  onRoleChange(value: string): void {
    this.filterRole.set(value);
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.filterRole.set('');
    this.applyFilters();
  }

  // CREATE
  abrirFormularioNuevo(): void {
    this.usuarioEditando.set(null);
    this.usuarioForm.reset();
    this.usuarioForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.mostrarFormulario.set(true);
  }

  // UPDATE
  editarUsuario(usuario: User): void {
    this.usuarioEditando.set(usuario);
    this.usuarioForm.patchValue({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      role: usuario.role
    });
    this.usuarioForm.get('password')?.clearValidators();
    this.usuarioForm.get('password')?.setValue('');
    this.mostrarFormulario.set(true);
  }

  guardarUsuario(): void {
    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    const formData = this.usuarioForm.value;
    
    if (this.usuarioEditando()) {
      // UPDATE
      const updateData: any = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        role: formData.role
      };

      if (formData.password) {
        updateData.password = formData.password;
      }

      this.apiService.updateUser(this.usuarioEditando()!.id, updateData).subscribe({
        next: (usuarioActualizado) => {
          const index = this.usuarios().findIndex(u => u.id === usuarioActualizado.id);
          const updated = [...this.usuarios()];
          updated[index] = usuarioActualizado;
          this.usuarios.set(updated);
          this.applyFilters();
          this.cerrarFormulario();
          alert('Usuario actualizado correctamente');
        },
        error: (err) => {
          console.error('Error al actualizar:', err);
          alert('Error al actualizar usuario');
        }
      });
    } else {
      // CREATE
      const nuevoUsuario = {
        ...formData,
        estado: 'activo' as UserStatus,
        fechaRegistro: new Date().toISOString()
      };

      this.apiService.createUser(nuevoUsuario).subscribe({
        next: (usuario) => {
          this.usuarios.set([...this.usuarios(), usuario]);
          this.applyFilters();
          this.cerrarFormulario();
          alert('Usuario creado correctamente');
        },
        error: (err) => {
          console.error('Error al crear:', err);
          alert('Error al crear usuario');
        }
      });
    }
  }

  // DELETE
  eliminarUsuario(usuario: User): void {
    if (!confirm(`¿Está seguro de eliminar a ${usuario.nombre} ${usuario.apellido}?`)) {
      return;
    }

    this.apiService.deleteUser(usuario.id).subscribe({
      next: () => {
        this.usuarios.set(this.usuarios().filter(u => u.id !== usuario.id));
        this.applyFilters();
        alert('Usuario eliminado correctamente');
      },
      error: (err) => {
        console.error('Error al eliminar:', err);
        alert('Error al eliminar usuario');
      }
    });
  }

  cerrarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.usuarioEditando.set(null);
    this.usuarioForm.reset();
  }

  getRoleBadgeClass(role: UserRole): string {
    const classes: Record<UserRole, string> = {
      'admin': 'bg-danger',
      'profesor': 'bg-primary',
      'estudiante': 'bg-success'
    };
    return classes[role] || 'bg-secondary';
  }

  getEstadoBadgeClass(estado: UserStatus): string {
    const classes: Record<UserStatus, string> = {
      'activo': 'bg-success',
      'inactivo': 'bg-secondary'
    };
    return classes[estado] || 'bg-secondary';
  }
}
