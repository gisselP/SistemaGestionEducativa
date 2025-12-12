import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, forkJoin, of } from 'rxjs';
import { User, Course, LoginRequest, LoginResponse, Inscripcion } from '../models';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000';

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.get<User[]>(`${this.apiUrl}/users?email=${credentials.email}`).pipe(
      map(users => {
        const user = users.find(u => u.password === credentials.password);
        if (!user) {
          throw new Error('Credenciales inválidas');
        }

        const token = this.generateToken(user);
        return { token, user };
      })
    );
  }

  private generateToken(user: User): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      apellido: user.apellido,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24)
    }));
    const signature = btoa('secret-key');
    return `${header}.${payload}.${signature}`;
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: string, user: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${id}`);
  }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.apiUrl}/cursos`);
  }

  getCoursesByRole(userId: string, role: string): Observable<Course[]> {
    if (role === 'admin') {
      return this.getCourses();
    } else if (role === 'profesor') {
      return this.http.get<Course[]>(`${this.apiUrl}/cursos?profesorId=${userId}`);
    } else if (role === 'estudiante') {
      return this.http.get<Inscripcion[]>(`${this.apiUrl}/inscripciones?estudianteId=${userId}`).pipe(
        switchMap(inscripciones => {
          if (inscripciones.length === 0) {
            return of([]);
          }
          const cursoIds = inscripciones.map(i => i.cursoId);
          const requests = cursoIds.map(id => this.http.get<Course>(`${this.apiUrl}/cursos/${id}`));
          return forkJoin(requests);
        })
      );
    }
    return of([]);
  }

  getCourse(id: string): Observable<Course> {
    return this.http.get<Course>(`${this.apiUrl}/cursos/${id}`);
  }

  createCourse(course: Partial<Course>): Observable<Course> {
    return this.http.post<Course>(`${this.apiUrl}/cursos`, course);
  }

  updateCourse(id: string, course: Partial<Course>): Observable<Course> {
    return this.http.patch<Course>(`${this.apiUrl}/cursos/${id}`, course);
  }

  deleteCourse(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/cursos/${id}`);
  }

  getInscripciones(): Observable<Inscripcion[]> {
    return this.http.get<Inscripcion[]>(`${this.apiUrl}/inscripciones`);
  }
}
