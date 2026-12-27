# MyAgenda
Aplicación web para la organización y gestión
de actividades académicas de estudiantes.

## Aplicación desplegada

https://myagenda-2fh7.onrender.com/login.html

## Funcionalidades

- Registro e inicio de sesión.
- Autenticación mediante JWT.
- Autorización por roles de usuario y administrador.
- CRUD de actividades académicas.
- Agendas personales independientes.
- Búsqueda, filtros y estadísticas.
- Gestión administrativa de usuarios.
- Persistencia mediante SQLite.
- Pruebas automatizadas con Jest y Supertest.
- Despliegue mediante Docker y Render.

## Tecnologías utilizadas

- Frontend: HTML5, CSS3 y JavaScript.
- Backend: Node.js y Express.
- Base de datos: SQLite.
- Seguridad: bcrypt y JWT.
- Pruebas: Jest y Supertest.
- Contenerización: Docker y Docker Compose.
- Despliegue: Render.
- Control de versiones: Git y GitHub.

## Instalación local

Clonar el repositorio:

```bash
git clone https://github.com/alewjandro06/MyAgenda.git
cd MyAgenda
npm ci
```

Crear un archivo .env y configurar JWT_SECRET.
Opcionalmente, configurar ADMIN_CORREO y ADMIN_PASSWORD
para crear una cuenta administrativa inicial.

Iniciar la aplicación:

```bash
npm run dev
```

Acceder a http://localhost:3000.

## Pruebas automatizadas

```bash
npm test
```

El proyecto cuenta con 20 pruebas automatizadas aprobadas,
incluyendo validaciones, autenticación, autorización
y operaciones de la API REST.

Consultar la cobertura:

```bash
npx jest --coverage
```

## Ejecución con Docker

Con Docker instalado y las variables de entorno configuradas:

```bash
docker compose up --build
```

## Despliegue

MyAgenda se publicó en Render utilizando el Dockerfile
del repositorio y variables de entorno para los secretos.

El almacenamiento SQLite en el plan gratuito de Render
es efímero y puede reiniciarse junto con el servicio.

## Contexto académico

Universidad Técnica de Manabí.

Carrera de Ingeniería de Software.

Asignatura: Desarrollo Basado en Plataformas.