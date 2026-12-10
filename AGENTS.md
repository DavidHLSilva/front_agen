# Guía de implementación de la agenda cultural

## 1. Alcance

Este documento define las reglas obligatorias para construir el frontend `front-agenda/`, una interfaz React que consume la API REST de Laravel para gestionar usuarios, categorías, colonias y eventos culturales.

Fuentes de verdad:

- API y estructuras de respuesta: `api_agenda/docs/API.md`.
- Diseño visual: `front-agenda/DESIGN.md`.
- Referencia gráfica de los perfiles: `front-agenda/image.png`.
- Variables de entorno del frontend: `front-agenda/.env`.

## 2. Stack y configuración

- React con Vite.
- Tailwind CSS 4 mediante `@tailwindcss/vite`.
- JavaScript; no incorporar TypeScript sin una instrucción posterior.
- Configurar la URL base como `VITE_API_URL` dentro de `.env`, incluyendo el prefijo `/api`.
- Ejemplo para desarrollo local: `VITE_API_URL=http://127.0.0.1:8000/api`.
- No conservar URLs fijas dentro de componentes o servicios. Leer siempre la variable `VITE_API_URL`.
- Mantener la plantilla mínima únicamente hasta iniciar la implementación; reemplazar los ejemplos de Vite y sus estilos genéricos.

## 3. Autenticación y RBAC

Todos los endpoints privados requieren un token válido en el encabezado `Authorization: Bearer <token>`.

Los roles se almacenan en `user.tipo`:

| Rol | Permisos |
| --- | --- |
| `admin` | CRUD de usuarios y CRUD de categorías |
| `user` | CRUD de eventos |

Implementar las siguientes reglas:

- Mostrar el formulario de inicio de sesión con los campos `correo` y `contrasenia`.
- Consumir `POST /auth/login` y conservar el token recibido de forma segura para la sesión del navegador.
- Obtener el usuario activo con `GET /auth/me` cuando sea necesario restaurar una sesión.
- Consultar `POST /auth/refresh` para renovar el token antes de que expire y eliminar la sesión anterior según la respuesta de la API.
- Consultar `POST /auth/logout` y limpiar los datos locales al cerrar sesión.
- Bloquear rutas según `tipo` y manejar explícitamente respuestas `401` y `403`.
- Ocultar o deshabilitar acciones que el rol activo no pueda ejecutar.
- No intentar mostrar datos privados antes de confirmar la sesión.

## 4. Vistas requeridas

1. **Inicio de sesión**
   - Campos accesibles de correo y contraseña.
   - Validación local básica y errores devueltos por la API.
   - Estado de carga durante el envío.
   - Redirección a la vista correspondiente según `tipo`.

2. **Perfil administrador**
   - Vista inicial basada en usuarios y categorías.
   - Permitir listar, buscar, crear, editar y eliminar usuarios y categorías.
   - Una eliminación de usuario representa desactivación lógica; conservar `activo: false`.
   - Confirmar eliminaciones antes de enviarlas.

3. **Perfil usuario**
   - Vista inicial basada en eventos.
   - Permitir listar, buscar, filtrar, crear, editar y eliminar eventos.
   - Cargar categorías y colonias necesarias para los formularios mediante los endpoints disponibles.
   - Mostrar imágenes, fechas, ubicación, costo y categorías en formato legible.

4. **Diseño visual**
   - Respetar la composición y jerarquía de [image.png](image.png) en las vistas iniciales.
   - Adaptar esa composición a pantallas pequeñas sin reducirla ni forzar desplazamiento horizontal.
   - Aplicar las reglas completas de [DESIGN.md](DESIGN.md).

## 5. Contrato con la API

- Enviar `Accept: application/json` en todas las solicitudes.
- Enviar `Authorization: Bearer <token>` en endpoints privados.
- Usar los nombres de campos exactos documentados:
  - Usuario: `nombre`, `apellido`, `correo`, `contrasenia`, `tipo`.
  - Categoría: `categoria`.
  - Evento: `titulo`, `subtitulo`, `descripcion`, `fecha_inicio`, `fecha_fin`, `recinto`, `id_colonia`, `costo`, `latitud`, `longitud`, `categorias`.
- Usar `multipart/form-data` al crear o actualizar un evento con imagen.
- Usar JSON para solicitudes sin imagen.
- Enviar `remove_image: true` únicamente cuando se quiera retirar una imagen sin reemplazarla.
- Respetar la paginación, búsqueda y filtros documentados.
- Mostrar validaciones `422`, mensajes de autorización `403` y errores de autenticación `401`.
- Nunca asumir que una respuesta tiene un arreglo directo si la documentación define paginación; manejar el objeto y sus metadatos correspondientes.

## 6. Diseño responsive obligatorio

- El diseño responsive es una prioridad de máxima relevancia; no es una adaptación posterior.
- Diseñar primero para dispositivos móviles y validar después escritorio.
- Crear interfaces que funcionen sin desplazamiento horizontal en anchos comunes: móvil, tablet y escritorio.
- En móvil, convertir tablas largas en tarjetas o proporcionar controles horizontales solo cuando sean operables y explícitos.
- Convertir navegación lateral o ancha en menú accesible para pantallas pequeñas.
- Los modales, formularios e imágenes deben reducir su tamaño y reorganizar sus columnas correctamente.
- Los formularios deben usar una columna en móvil y ampliar a varias columnas solo cuando exista espacio suficiente.
- Mantener objetivos táctiles de al menos 44 × 44 px cuando corresponda.
- Evitar textos truncados esenciales y mantener acciones principales visibles.
- Validar al menos 320 px, 768 px, 1024 px y 1440 px de ancho.

## 7. Estados, experiencia y accesibilidad

- Implementar estados de carga, éxito, vacío y error en cada operación.
- Bloquear repetidos envíos mientras una acción esté en curso.
- Usar mensajes claros al crear, actualizar y eliminar información.
- Añadir confirmaciones antes de eliminaciones.
- Utilizar etiquetas reales para controles de formulario y asociación visual de errores.
- Añadir estados de foco visibles y navegación completa mediante teclado.
- Usar textos alternativos útiles en imágenes informativas y texto vacío en imágenes decorativas.
- Mantener contraste legible y mensajes comprensibles para lectores de pantalla.

## 8. Criterios de calidad

- Separar servicios API, autenticación, rutas, formularios y vistas en módulos con responsabilidades claras.
- Manejar fechas y valores mostrados de forma consistente.
- Conservar el patrón visual y de interacción definido en `DESIGN.md`.
- Ejecutar `pnpm lint` y `pnpm build` antes de entregar cada cambio funcional.
- Probar los flujos principales: login, logout, acceso por rol, CRUD, paginación y manejo de errores.

## 9. Uso de mapa

- Usar la biblioteca `react-leaflet` en los formularios de creación y edición
  de eventos para seleccionar la ubicación geográfica.
- En eventos nuevos, centrar el mapa inicialmente en el centro de la Ciudad de
  México con latitud `19.441707160588223` y longitud `-99.13229154357585`.
- En eventos existentes, centrar el mapa y posicionar el marcador con las
  coordenadas guardadas. Si el evento no tiene coordenadas, usar la ubicación
  inicial de la Ciudad de México.
- Mostrar un marcador que pueda desplazarse con el ratón o mediante
  interacción táctil. También se debe permitir seleccionar una ubicación al
  hacer clic en el mapa.
- Sincronizar la posición del marcador con los campos `latitud` y `longitud`.
  Estos campos pueden mostrarse como referencia, pero la posición del marcador
  debe ser la fuente de verdad del formulario.
- Al crear o actualizar un evento, tomar y enviar juntas las coordenadas finales
  del marcador respetando los rangos y el contrato de la API.
- El mapa y sus controles deben adaptarse al ancho del formulario, funcionar
  sin desbordamiento horizontal y conservar una navegación accesible por
  teclado. Mantener una forma alternativa de introducir coordenadas cuando el
  mapa no esté disponible.