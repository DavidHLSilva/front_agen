# Agenda Cultural · Frontend

Interfaz web para gestionar una agenda de eventos culturales. Es una aplicación de una sola página (SPA) que consume la API REST de Laravel ubicada en `api_agenda/` y ofrece paneles diferenciados según el rol de cada persona usuaria.

## Propósito del proyecto

La agenda cultural centraliza la información de eventos (exposiciones, conciertos, talleres, etc.) y los catálogos que los describen. El frontend permite:

- Iniciar sesión de forma segura contra la API.
- Administrar los usuarios y las categorías del sistema (perfil `admin`).
- Publicar y mantener eventos con fechas, recinto, colonia, costo, ubicación, imagen y categorías (perfil `user`).

## Roles y permisos

El rol se obtiene del campo `user.tipo` devuelto por la API.

| Rol | Permisos | Vista inicial |
| --- | --- | --- |
| `admin` | CRUD de usuarios y CRUD de categorías | Panel con usuarios y categorías |
| `user` | CRUD de eventos | Panel con agenda de eventos |

Las rutas y acciones se restringen según el rol; las respuestas `401` y `403` se manejan de forma explícita. Eliminar un usuario es una desactivación lógica (`activo: false`).

## Estado actual

Implementado:

- Vista de inicio de sesión con validación local, errores de la API (`401`, `422`) y estado de carga.
- Sesión con `POST /auth/login`, restauración con `GET /auth/me`, renovación con `POST /auth/refresh` y cierre con `POST /auth/logout`.
- Paneles diferenciados para `admin` y `user`, alineados a la referencia gráfica `image.png`.
- CRUD de usuarios y de categorías (admin): búsqueda, paginación, validación, confirmación de eliminación lógica y manejo de sesión expirada. Un admin no puede eliminarse ni cambiar el tipo de su propia cuenta.
- CRUD de eventos (user): búsqueda, filtros, paginación, ubicación, costo, categorías e imágenes.
- Carrusel de eventos en las tres tarjetas de resumen del panel `user`, con imagen, costo, categorías y acceso externo a la sede en Google Maps.

Pendiente (según [AGENTS.md](AGENTS.md)):

- Enrutamiento por rol y separación en módulos (servicios, autenticación, vistas).

## Stack

- [React](https://react.dev) 19 con [Vite](https://vite.dev).
- [Tailwind CSS](https://tailwindcss.com) 4 mediante `@tailwindcss/vite`.
- JavaScript (sin TypeScript) y ESLint.
- Gestor de paquetes: `pnpm`.

## Requisitos

- Node.js y `pnpm`.
- La API de `api_agenda/` en ejecución, con usuarios de prueba creados.

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   pnpm install
   ```

2. Crear el archivo `.env` con la URL base de la API, incluyendo el prefijo `/api`:

   ```env
   VITE_API_URL=http://127.0.0.1:8000/api
   ```

3. Iniciar el servidor de desarrollo (por defecto en `http://localhost:5173`):

   ```bash
   pnpm dev
   ```

## Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo con HMR |
| `pnpm build` | Compilación de producción en `dist/` |
| `pnpm preview` | Vista previa de la compilación |
| `pnpm lint` | Análisis estático con ESLint |

Ejecutar `pnpm lint` y `pnpm build` antes de entregar cada cambio funcional.

## Estructura

```text
front-agenda/
├── AGENTS.md          # Reglas obligatorias de implementación
├── DESIGN.md          # Sistema visual compartido
├── image.png          # Referencia gráfica de los paneles
├── index.html
└── src/
    ├── App.jsx        # Estado de sesión y selección de vista por rol
    ├── App.css        # Estilos de login y paneles
    ├── index.css      # Tailwind, tokens y estilos base
    ├── components/
    │   ├── BrandMark.jsx
    │   ├── icons.jsx
    │   ├── Modal.jsx  # Diálogo accesible reutilizable
    │   ├── categorias/ # CRUD de categorías
    │   ├── usuarios/   # CRUD de usuarios
    │   ├── eventos/    # CRUD de eventos, filtros e imágenes
    │   └── dashboard/ # DashboardLayout, ResourceCard, QuickNote
    ├── views/         # LoginView, AdminDashboard, UserDashboard
    ├── utils/
    │   └── session.js # Sesión en sessionStorage y formato de errores
    └── services/
        ├── api.js     # Cliente HTTP base
        ├── auth.js    # Autenticación
        ├── categorias.js
        ├── catalogos.js
        ├── eventos.js
        └── usuarios.js
```

## Contrato con la API

- Todas las solicitudes envían `Accept: application/json`; las privadas añaden `Authorization: Bearer <token>`.
- Login: `POST /auth/login` con `{ correo, contrasenia }`; responde `access_token`, `token_type`, `expires_in` y `user`. Está limitado a 6 intentos por minuto.
- El token se conserva en `sessionStorage` durante la sesión del navegador.
- Los listados están paginados (`page`, `per_page`); se debe manejar el objeto con sus metadatos, no un arreglo directo.
- Los eventos con imagen se envían como `multipart/form-data`; sin imagen, como JSON. `remove_image: true` retira la imagen.
- Documentación completa: `api_agenda/docs/API.md`.

## Diseño y responsive

El diseño responsive es prioritario y se aborda mobile-first:

- Sin desplazamiento horizontal en 320, 768, 1024 y 1440 px.
- Formularios en una columna en móvil y navegación adaptada a pantallas pequeñas.
- Objetivos táctiles de al menos 44 × 44 px.
- Estados de carga, vacío, éxito y error, foco visible y etiquetas accesibles.

Las reglas visuales (paleta, tipografía, componentes) están en [DESIGN.md](DESIGN.md).

## Documentos de referencia

- [AGENTS.md](AGENTS.md): reglas de autenticación, RBAC, vistas, API, responsive y calidad.
- [DESIGN.md](DESIGN.md): sistema visual para páginas y componentes.
- `api_agenda/docs/API.md`: endpoints y estructuras de respuesta.
