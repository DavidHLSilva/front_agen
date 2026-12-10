# DESIGN.md — Guía de diseño

## 1. Identidad visual y enfoque

La interfaz debe ser clara, rápida y fácil de leer para una agenda de eventos culturales que consume una API REST desarrollada en Laravel.

Prioridades visuales:

1. Diseño responsive.
2. Contraste y legibilidad.
3. Consulta rápida de información.
4. Acciones claras y consistentes.
5. Adaptación uniforme de usuarios, categorías y eventos.

La imagen de referencia [image.png](image.png) define la composición general para las vistas iniciales de los perfiles `admin` y `user`. El contenido debe seguir su jerarquía visual, sin convertir la imagen en una maqueta rígida.

## 2. Responsive de máxima prioridad

- Diseñar mobile-first.
- Validar cada vista en 320 px, 768 px, 1024 px y 1440 px.
- No permitir desplazamiento horizontal involuntario.
- Usar una columna en móvil y aumentar el número de columnas solo con ancho suficiente.
- Convertir tablas densas en tarjetas o vistas adaptables.
- Colapsar navegación y secciones secundarias en móvil.
- Mantener formularios, filtros y acciones principales utilizables con toque y teclado.
- Los modales deben ocupar casi todo el ancho en móvil y respetar espacio seguro.
- Las imágenes deben redimensionarse sin distorsión mediante `object-cover` o una relación estable.
- Evitar tamaños fijos para contenedores principales; usar contenedores con ancho máximo y padding adaptable.

El responsive no es una fase posterior: los criterios de este apartado deben aplicarse desde el primer componente.

## 3. Estructura de las vistas

- Fondo claro y neutro.
- Encabezado compacto con nombre del módulo y acciones principales.
- Navegación lateral o superior según el espacio disponible.
- Contenido principal en tarjetas con bordes suaves y separación consistente.
- Tablas en escritorio y tarjetas apiladas en móvil.
- Formularios agrupados por secciones con etiquetas visibles.
- Estado vacío centrado y con una acción clara.
- Estados de carga mediante skeleton o indicadores discretos.
- Mensajes de error cerca del campo o acción afectada.

## 4. Tokens semánticos

Los componentes deben usar tokens semánticos mediante variables CSS o `@theme` de Tailwind 4. No usar valores hexadecimales sueltos dentro de componentes.

Definir al menos los siguientes tokens en `src/index.css`:

| Rol | Token | Valor |
| :--- | :--- | :--- |
| Primario | `--color-brand-primary` | `#122E3F` |
| Primario hover | `--color-brand-primary-hover` | `#C8D3D9` |
| Primario suave | `--color-brand-primary-soft` | `#005273` |
| Secundario | `--color-brand-secondary` | `#40D1F3` |
| Secundario hover | `--color-brand-secondary-hover` | `#3DE0F3` |

Complementar con tokens semánticos para:

- `surface`, `surface-muted`, `background` y `border`.
- `text`, `text-muted`, `text-inverse` y `placeholder`.
- `success`, `warning`, `danger` y `info`, incluyendo variantes suaves.
- Estado de foco y overlay para modales.

Ejemplo de intención de uso:

| Uso | Clase |
| :--- | :--- |
| Navegación activa | `bg-brand-primary text-white` |
| Acción primaria | `bg-brand-primary text-white hover:bg-brand-primary-soft` |
| Acción secundaria | `border-brand-secondary text-brand-primary hover:bg-brand-secondary` |
| Fondo seleccionado | `bg-brand-primary-soft/10` |

Antes de usar un color nuevo, comprobar contraste suficiente. No deben existir colores oscuros sobre fondos oscuros ni texto blanco sobre colores claros.

## 5. Tipografía y espaciado

- Usar una fuente sans-serif legible disponible en el sistema.
- Jerarquía mínima:
  - Título de página: `text-2xl` o `text-3xl`.
  - Título de sección: `text-lg` o `text-xl`.
  - Texto principal: `text-base`.
  - Texto secundario: `text-sm`.
- Mantener una altura de línea cómoda.
- Usar una escala consistente para espaciado: 4, 8, 12, 16, 24, 32 y 48 px.
- Mantener padding lateral adaptable: pequeño en móvil y mayor en escritorio.
- Evitar líneas de texto excesivamente largas en lectura principal.

## 6. Componentes

### Botones

- Estados: normal, hover, foco, activo, deshabilitado y carga.
- Acción primaria para confirmar o guardar.
- Acción secundaria para cancelar o acciones adicionales.
- Acción peligrosa en color semántico `danger`.
- Deshabilitar y comunicar visualmente cuando una acción esté en curso.
- Objetivo táctil mínimo de 44 × 44 px.

### Formularios

- Etiqueta visible para cada campo.
- Placeholder como apoyo, nunca como sustituto de etiqueta.
- Validación junto al campo.
- Una columna en móvil y expansión responsiva en tablet/escritorio.
- Deshabilitar el envío repetido durante la operación.

### Tablas y tarjetas

- Encabezados claros y columnas alineadas.
- Acciones visibles, accesibles y sin depender solo de hover.
- Mostrar nombres, estados y datos principales antes de metadatos secundarios.
- En móvil, evitar columnas que no aporten valor inmediato.

### Modales y confirmaciones

- Fondo opaco neutro con cierre por teclado.
- Cabecera, cuerpo y pie claramente separados.
- Siempre ofrecer acción de cancelar o cierre.
- Confirmación obligatoria antes de eliminar.

## 7. Accesibilidad

- Contraste suficiente para texto, iconos y estados interactivos.
- Foco visible en enlaces, botones, campos y controles personalizados.
- Navegación completa mediante teclado.
- Uso de etiquetas semánticas y textos alternativos adecuados.
- Mensajes de error asociados al campo correspondiente.
- Estados de carga y éxito anunciables sin sustituir la información visible.
- No comunicar el estado únicamente mediante color.

## 8. Criterios de aceptación visual

Una vista se considera diseñada y implementada correctamente cuando:

- Respeta los tokens y la jerarquía de esta guía.
- Funciona desde 320 px hasta escritorio sin desplazamiento horizontal involuntario.
- Mantiene sus acciones principales utilizables en móvil.
- Presenta estados de carga, vacío y error.
- Conecta correctamente con la estructura real de la API.
- Conserva contraste, foco y navegación accesibles.