# Sistema de Gestión Educativa - Angular 19

Sistema web de gestión educativa desarrollado con Angular 19, JSON Server y Bootstrap 5.

## Características

- **Angular 19** con Standalone Components
- **Control Flow** nuevo (@if, @for)
- **Signals** para estado reactivo
- **JSON Server** como backend REST
- **JWT Authentication**
- **Guards** para protección de rutas
- **Bootstrap 5.3** con diseño moderno
- **TypeScript 5.6**

## Requisitos

- Node.js 18+
- npm 9+

## Instalación

```bash
npm install
```

## Ejecutar Proyecto

### Modo Desarrollo (Frontend + Backend)

```bash
npm run dev
```

Esto inicia:
- Angular en http://localhost:4200
- JSON Server en http://localhost:3000

### Solo Frontend

```bash
npm start
```

### Solo Backend

```bash
npm run api
```

## Usuarios de Prueba

| Email | Password | Rol |
|-------|----------|-----|
| admin@edu.com | admin123 | Administrador |
| profesor@edu.com | profe123 | Profesor |
| estudiante@edu.com | est123 | Estudiante |

## Estructura

```
src/
├── app/
│   ├── core/
│   │   ├── guards/      (authGuard, roleGuard)
│   │   ├── interceptors/ (jwtInterceptor)
│   │   ├── models/      (Interfaces)
│   │   └── services/    (AuthService, ApiService)
│   ├── features/
│   │   ├── auth/login/
│   │   ├── dashboard/
│   │   ├── usuarios/
│   │   └── cursos/
│   └── shared/
│       └── layout/
└── db.json (Base de datos JSON Server)
```

## Tecnologías

- Angular 19.0.5
- TypeScript 5.6.3
- Bootstrap 5.3.3
- JSON Server 1.0.0-beta.3
- RxJS 7.8.1
- jwt-decode 4.0.0

## Novedades Angular 19

- **Control Flow**: @if, @for en lugar de *ngIf, *ngFor
- **Signals**: Estado reactivo con signal()
- **Standalone**: Sin NgModules
- **Functional Guards**: CanActivateFn
- **Functional Interceptors**: HttpInterceptorFn
