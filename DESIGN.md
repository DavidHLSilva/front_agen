# DESIGN.md — Sistema visual de Agenda Cultural

## 1. Propósito e identidad

Esta guía define el lenguaje visual compartido por todas las vistas de `front-agenda`: inicio de sesión, paneles por rol, listas, formularios, estados vacíos, avisos y diálogos.

La interfaz debe sentirse cultural, ordenada y accesible. La referencia principal para los paneles es [image.png](image.png); la implementación actual establece su aplicación visual: navegación superior, hero azul oscuro, contenido azul grisáceo, recursos en filas, una franja dividida azul/turquesa, tres tarjetas de resumen y footer oscuro.

Prioridades, en este orden:

1. Diseño responsive desde el inicio.
2. Legibilidad, contraste y accesibilidad.
3. Mantener la identidad cromática y la composición común entre perfiles.
4. Presentar claramente el contenido y el estado de cada operación.
5. Evitar elementos decorativos que parezcan controles sin tener una acción.

## 2. Paleta visual y tokens

La paleta común se basa en azul profundo, azul grisáceo claro y turquesa. Los nuevos componentes deben reutilizar tokens semánticos; no añadir valores hexadecimales sueltos en JSX ni introducir colores ajenos a esta paleta.

| Rol visual | Token recomendado | Valor | Uso |
| :--- | :--- | :--- | :--- |
| Azul de marca | `--color-brand-primary` | `#122E3F` | Identidad, botones principales y texto destacado |
| Azul del hero y footer | `--color-brand-deep` | `#102F41` | Hero, miniaturas, tarjetas oscuras y footer |
| Azul profundo de apoyo | `--color-brand-primary-soft` | `#005273` | Estados activos y énfasis |
| Turquesa de acento | `--color-brand-accent` | `#20C9A5` | Líneas, indicadores, tarjetas destacadas y acciones secundarias |
| Turquesa claro | `--color-brand-secondary` | `#40D1F3` | Detalles gráficos puntuales, no reemplaza el acento turquesa |
| Turquesa claro hover | `--color-brand-secondary-hover` | `#3DE0F3` | Hover de detalles secundarios sobre fondos apropiados |
| Fondo de paneles | `--color-panel-background` | `#D3DFE6` | Fondo azul grisáceo de áreas de trabajo |
| Superficie | `--color-surface` | `#FFFFFF` | Formularios y superficies que requieran separación |
| Texto principal | `--color-text` | `#183240` | Títulos y contenido principal |
| Texto secundario general | `--color-text-muted` | `#647984` | Texto de apoyo genérico |
| Texto secundario de panel | `--color-panel-text-muted` | `#506773` | Descripciones sobre el fondo azul grisáceo |
| Borde | `--color-border` | `#DCE5E8` | Separadores, campos y límites sutiles |
| Éxito | `--color-success` | `#18866F` | Confirmaciones y estados correctos |
| Error | `--color-danger` | `#B33A46` | Errores y acciones destructivas |
| Foco | `--color-focus` | `#168BB0` | Foco visible por teclado |

Los valores de la tabla son la referencia visual aprobada. Mapearlos a variables CSS y al bloque `@theme` de Tailwind en `src/index.css` cuando se centralice o amplíe el sistema. Los nombres de token deben expresar intención, no el componente que los usa.

`--color-brand-primary-hover` conserva el valor `#C8D3D9` documentado para superficies claras. No usarlo como fondo de botones con texto blanco; elegir un estado oscuro que conserve el contraste.

No usar texto blanco sobre turquesa claro ni texto oscuro sobre azul profundo sin verificar contraste. El color nunca debe ser el único indicador de estado.

## 3. Estructura común de los paneles

Mantener esta secuencia visual en las páginas autenticadas, adaptando el contenido sin cambiar el lenguaje visual:

1. **Barra superior:** fondo azul grisáceo, marca a la izquierda, navegación centrada y rol/usuario/cierre de sesión a la derecha.
2. **Hero de ancho completo:** fondo azul profundo, etiqueta breve en turquesa, título y descripción a la izquierda, ilustración geométrica decorativa a la derecha.
3. **Área de trabajo:** fondo azul grisáceo, contenedor centrado y adaptable, encabezado de sección con acentos cortos turquesa y contenido principal.
4. **Recursos o estado vacío:** filas con miniatura azul profundo y detalle de contenido sobre el fondo claro.
5. **Franja destacada:** dos bloques a todo lo ancho; mensaje sobre azul profundo y resumen/identidad sobre turquesa.
6. **Tarjetas de resumen:** tres tarjetas alineadas; primera y tercera azul profundo, tarjeta central turquesa.
7. **Footer:** azul profundo, centrado, compacto y con la marca.

Conservar la jerarquía, los colores y el orden visual en admin y user. Se permite cambiar títulos, contenido, iconos y número de elementos según el rol; no crear un diseño independiente para cada perfil.

### Barra superior

- Marca con icono compacto y nombre “Agenda Cultural”.
- Navegación con enlaces de texto; mostrar el destino activo con una línea turquesa.
- Mostrar el rol mediante una insignia discreta y permitir cerrar sesión desde una acción reconocible.
- En móvil, ocultar los enlaces secundarios si no caben y conservar marca y cierre de sesión.
- No presentar texto, iconos o estados como botón si no tienen una acción implementada.

### Hero

- Usar el azul profundo `#102F41` en todo el ancho.
- Título blanco, grande y de máximo dos o tres líneas en móvil.
- Etiqueta superior en mayúsculas, pequeña, con tracking moderado y marcador turquesa.
- Descripción de apoyo en azul grisáceo claro.
- La ilustración debe ser decorativa, no competir con el título y ocultarse o atenuarse en móvil.
- Personalizar el texto para el rol: administración para `admin`, agenda y comunidad para `user`.

### Área de trabajo y filas de recursos

- Limitar el ancho del contenido en escritorio y usar padding lateral adaptable.
- Títulos de sección en azul profundo; etiquetas auxiliares en turquesa y mayúsculas.
- Para listados, priorizar filas con miniatura/área visual azul profundo, título, descripción, estado y metadatos.
- Mantener separadores sutiles y alineación constante entre filas.
- En admin, las áreas iniciales representan usuarios y categorías.
- En user, el área inicial representa eventos. Si no existen registros, mostrar el estado vacío en el mismo patrón de fila, con texto explícito y sin datos ficticios.
- No mostrar paginación, búsqueda, filtros ni acciones de CRUD hasta que tengan comportamiento real.

### Franja destacada, resumen y footer

- Franja destacada a ancho completo: mensaje contextual sobre azul profundo y bloque complementario turquesa.
- Usar la franja para explicar el valor del área actual, no como botón si no navega ni ejecuta una acción.
- Las tres tarjetas inferiores resumen áreas o información pertinente al rol; la tarjeta del centro recibe el acento turquesa.
- Tarjetas de resumen son informativas mientras no exista funcionalidad de navegación.
- Footer azul profundo con marca y texto secundario centrado.

## 4. Variantes de página

### Inicio de sesión

- Mantener la identidad de marca y la paleta, con una composición propia de autenticación.
- En escritorio, se permite una columna de presentación azul profundo y un panel claro de formulario.
- En móvil, ocultar la presentación amplia y mostrar una tarjeta de formulario centrada y legible.
- Etiquetas siempre visibles; placeholders solo complementan las etiquetas.
- Errores junto al formulario, estados de envío perceptibles y foco visible.

### Panel administrador

- Reutilizar la estructura común de panel.
- Distinguir el rol con el texto “Administrador” y contenido de usuarios/categorías.
- Mantener estados vacíos o de preparación veraces; no simular estadísticas ni registros.

### Panel usuario

- Reutilizar la misma estructura y distinguir el rol con el texto “Usuario”.
- Presentar los eventos como área principal.
- Cuando no haya registros, indicar claramente que la agenda está vacía y explicar qué aparecerá allí.

## 5. Tipografía, espaciado y formas

- Usar una sans-serif del sistema, con `Inter` como primera opción si está disponible.
- Títulos de página: entre 28 y 44 px en escritorio; reducir con `clamp()` en móvil.
- Títulos de sección: 19–22 px; títulos de tarjetas: 14–16 px.
- Texto principal: 13–16 px; metadatos y etiquetas: 9–12 px, manteniendo legibilidad.
- Usar peso semibold/bold solo para títulos, etiquetas y acciones.
- Escala de espacio recomendada: 4, 8, 12, 16, 24, 32 y 48 px.
- Usar radios pequeños, de 4–7 px, para filas, miniaturas y módulos del panel; reservar radios mayores para formularios y tarjetas de login.
- Mantener líneas de texto de longitud moderada; no centrar descripciones largas.

## 6. Componentes e interacción

### Botones y enlaces

- Acción primaria: azul profundo con texto blanco; hover oscuro de contraste equivalente.
- Acción secundaria: contorno o superficie clara con texto azul profundo.
- Acción destructiva: token de error, siempre acompañada de una etiqueta comprensible.
- Definir estados normal, hover, foco, activo, deshabilitado y carga.
- Área táctil recomendada: mínimo 44 × 44 px.
- Mantener visibles las acciones importantes; no depender solo de hover.

### Formularios

- Etiqueta asociada a cada control y placeholder complementario.
- Mostrar validación y errores junto al campo correspondiente.
- Enviar a una columna en móvil y ampliar a columnas solo con espacio suficiente.
- Deshabilitar el botón durante el envío para impedir duplicados.

### Listas y tablas

- Usar filas de recursos en escritorio y reordenarlas en bloques apilados en móvil.
- Mantener título y dato principal antes de metadatos y acciones.
- Tablas densas deben convertirse en tarjetas en móvil; el scroll horizontal se reserva para tablas cuando sea indispensable y debe ser explícito.
- Mostrar estado vacío en el área correspondiente y ofrecer acciones solo si están implementadas.

### Diálogos y avisos

- Diálogos con título, cuerpo, acción de cancelar y cierre accesible por teclado.
- Confirmar operaciones destructivas.
- Errores y éxitos deben usar color semántico más texto, no solo color.
- Los avisos deben anunciarse con semántica apropiada y conservarse visibles el tiempo suficiente.

## 7. Responsive obligatorio

El responsive es una prioridad desde el primer componente, no una adaptación posterior.

- Diseñar mobile-first y validar 320, 390, 768, 1024 y 1440 px.
- No permitir desplazamiento horizontal involuntario.
- A 700 px o menos, ocultar/cambiar la navegación superior y apilar la franja destacada.
- En móvil, hacer que los recursos ocupen una columna: miniatura arriba, contenido y estado debajo.
- Las tarjetas de resumen pueden conservar tres columnas solo si texto e interacción siguen siendo legibles; en pantallas estrechas reducir gaps y padding o apilarlas.
- El hero debe mantener título y descripción legibles; la ilustración no debe tapar contenido ni ampliar el viewport.
- Formularios, diálogos e imágenes deben ajustarse al ancho disponible.
- Evitar anchos y alturas fijas en contenedores principales; usar `min()`, `max()`, `clamp()` y grids flexibles.
- Mantener objetivos táctiles de al menos 44 × 44 px y permitir zoom del navegador.

## 8. Accesibilidad

- HTML semántico para navegación, secciones, títulos, botones y formularios.
- Foco visible en enlaces, botones y campos; navegación completa mediante teclado.
- Contraste suficiente en todos los estados.
- No comunicar estados únicamente con color, iconos o posición.
- Añadir nombres accesibles a acciones con icono.
- Marcar ilustraciones decorativas como ocultas a tecnologías asistivas; proporcionar texto alternativo a imágenes con significado.
- Respetar `prefers-reduced-motion`.
- Asociar errores de validación con sus campos y anunciarlos con `role="alert"` cuando corresponda.

## 9. Criterios de aceptación visual

Una página o componente mantiene el sistema de diseño cuando:

- Reutiliza la paleta, tipografía, navegación y jerarquía definidas aquí.
- En vistas autenticadas, conserva el patrón hero → área de trabajo → franja destacada → resumen → footer.
- Su contenido cambia según el rol sin simular datos ni acciones.
- Funciona desde 320 px hasta escritorio sin overflow horizontal.
- Presenta estados de carga, vacío, error y éxito cuando aplican.
- Mantiene contraste, foco visible, teclado y etiquetas accesibles.
