export type UserRole = 'admin' | 'profesor' | 'estudiante';
export type UserStatus = 'activo' | 'inactivo';
export type CourseLevel = 'básico' | 'intermedio' | 'avanzado';
export type CourseStatus = 'activo' | 'inactivo' | 'finalizado';

export interface User {
  id: string;
  email: string;
  password?: string;
  nombre: string;
  apellido: string;
  role: UserRole;
  estado: UserStatus;
  fechaRegistro: Date;
}

export interface Course {
  id: string;
  nombre: string;
  descripcion: string;
  codigo: string;
  profesorId: string;
  profesorNombre: string;
  creditos: number;
  nivel: CourseLevel;
  estado: CourseStatus;
  fechaInicio: Date;
  fechaFin: Date;
  capacidadMaxima: number;
  estudiantesInscritos: number;
}

export interface Inscripcion {
  id: string;
  estudianteId: string;
  cursoId: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
