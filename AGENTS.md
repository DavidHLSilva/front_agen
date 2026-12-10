# Guía del agente para la página de la agenda cultural y el consumo de la API REST

## 1. Alcance

Este documento define las reglas obligatorias para construir el sitio web `front_agenda/`, una API REST para gestionar usuarios, categorías, colonias y eventos culturales.
Se debe usar la API REST, el url se visualiza en el archivo '.env' y la domcumentación se encuentra en el archivo 'api_agenda/docs/API.md' para facilitar el uso de los endpoints.

## 2. Autenticación y RBAC

Todos los endpoints privados requieren un token válido en el encabezado `Authorization: Bearer <token>`.

Hay dos roles almacenados en `users.tipo`:

| Rol | Permisos |
| --- | --- |
| `admin` | CRUD de usuarios y CRUD de categorías |
| `user` | CRUD de eventos |

## 3. Vistas requeridas

- Formulario de inicio de sesion donde se ingresa correo y contraseña
- admin: Vista inicial donde se visualiza los usuarios y categorias, con opciones de crear, editar y eliminar.
- user: Vista inicial donde se visalizan los eventos con opciones de crear, editar y eliminar.
- Respetar este diseño para las vistas iniciales de los perfiles: ![alt text](image.png).

## 4. Aspectos importantes a considerar

- La prioridad es utiliar la API REST antes mencionada y realizar las vistas/componentes de acuerdo a la respuesta de la misma API.