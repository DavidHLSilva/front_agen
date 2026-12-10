# DESIGN.md — Guía de Estilo

## 1. Identidad Visual y Enfoque
Interfaz clara, rápida y de alta legibilidad para una **página de eventos culturales** en una página que consume una API REST desarrollada en **Laravel**. Prioriza rapidez de consulta, contraste limpio y facil lectura de información de los eventos.

---

## 2. Mapeo de Colores a Tokens y Clases de Tailwind CSS

Los agentes deben usar **tokens semánticos** (en variables CSS o `@theme` de Tailwind v4 / `theme.extend` en Tailwind v3) en lugar de valores hexadecimales sueltos dentro de los componentes React.

### Colores Primarios y Secundarios
| Rol | Token / Variable Sugerida | Valor Hex | Clase Tailwind Equivalente | Uso Principal |
| :--- | :--- | :--- | :--- | :--- |
| **Primario** | `--color-brand-primary` / `brand-primary` | `#122E3F` | `bg-brand-primary`, `text-brand-primary`, `border-brand-primary` | Botones primarios, navegación activa, confirmaciones clave |
| **Primario Hover** | `--color-brand-primary-hover` / `brand-primary-hover` | `#C8D3D9` | `hover:bg-brand-primary-hover` | Estado hover de acciones primarias |
| **Primario Suave** | `--color-brand-primary-soft` / `brand-primary-soft` | `#005273` | `bg-brand-primary-soft`, `text-brand-primary` | Fondos sutiles de selección o badges activos |
| **Secundario** | `--color-brand-secondary` / `brand-secondary` | `#40D1F3` | `bg-brand-secondary`, `text-brand-secondary`, `border-brand-secondary` | Acciones secundarias, destacados, etiquetas de apoyo |
| **Secundario Hover** | `--color-brand-secondary-hover` / `brand-secondary-hover` | `#3DE0F3` | `hover:bg-brand-secondary-hover` | Estado hover de elementos secundarios |

#### Diseño a seguir para los perfiles (admin, user)

Se debe seguir el diseño de la siguiente imagen para el contenido de los perfiles
![alt text](image.png)