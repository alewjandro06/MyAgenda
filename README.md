# MyAgenda

## Descripción

Aplicación web Full Stack orientada a la organización y gestión de actividades académicas de los estudiantes.

## Objetivo

Desarrollar una aplicación web sencilla, intuitiva y adaptable que permita a los estudiantes gestionar sus responsabilidades académicas.

## Evolución del proyecto

MyAgenda evolucionó desde una aplicación frontend con almacenamiento en localStorage hacia una aplicación cliente-servidor con API REST y persistencia mediante SQLite.

## Funcionalidades

- Panel de estadísticas.
- Registro, consulta, edición y eliminación de actividades.
- Clasificación por asignatura, prioridad y fecha.
- Búsqueda y filtros.
- Control de actividades pendientes y completadas.
- Persistencia de datos en SQLite.

## Tecnologías

- Frontend: HTML5, CSS3 y JavaScript.
- Backend: Node.js y Express.
- Base de datos: SQLite.
- Comunicación: API REST y Fetch API.
- Herramientas: Cursor, Git, GitHub y REST Client.

## Arquitectura

El proyecto implementa una arquitectura cliente-servidor con separación de responsabilidades entre presentación, API y acceso a datos.

## Endpoints de la API REST

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/actividades | Listar actividades |
| GET | /api/actividades/:id | Consultar actividad |
| POST | /api/actividades | Registrar actividad |
| PUT | /api/actividades/:id | Actualizar actividad |
| DELETE | /api/actividades/:id | Eliminar actividad |
| PATCH | /api/actividades/:id/estado | Completar o reabrir |

## Instalación y ejecución

Clonar el repositorio:

```bash
git clone https://github.com/alewjandro06/MyAgenda.git
cd MyAgenda
```

Instalar dependencias:

```bash
npm ci
```

Iniciar el servidor:

```bash
npm run dev
```

Acceder a la aplicación en http://localhost:3000.

La base de datos datos.db se crea automáticamente.

## Contexto académico

Desarrollo Basado en Plataformas - Ingeniería de Software.
Universidad Técnica de Manabí.

## Próximas mejoras

- Autenticación de usuarios.
- Registro e inicio de sesión.
- Autorización mediante roles.
- Asociación de actividades a cada usuario.
