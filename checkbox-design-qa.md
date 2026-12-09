# Revisión de Checkbox — 9 de diciembre de 2026

final result: passed con diferencias menores (ver Hallazgos)

## Referencia y alcance

Figma: QiyZVheWsrCupfVa8woxdI, página 08. Checkbox; conjunto 58666:643 con 9 variantes (Type = Unselected / Selected / Indeterminate × State = Enabled / Hover / Disabled): 58666:719, 58666:762, 58666:740, 59167:4, 59167:16, 59167:33, 59167:13, 59167:28, 59167:45. Se implementó `<ds-checkbox>` standalone en `projects/ds-ui/src/lib`, con historia, galería de 9 combinaciones y página Docs.

## Superficies de fidelidad

- Medidas: área 48 px (4 px de margen + capa de estado de 40 px circular + casilla de 18 px), borde 2 px, radio 2 px, ícono de 24 px centrado. En el navegador: área 48, capa 40, casilla 18.
- Colores, todos con tokens de `design-tokens.css`: borde default `color/checkbox/border/default` (#393939); hover sin selección `color/checkbox/border/hover` (#3F75CE); seleccionado e indeterminado `color/checkbox/background/checked` (#3061AF); hover seleccionado `color/checkbox/icon/hover` (#3F75CE) con capa `color/checkbox/background/hover` (#CFDCF6); deshabilitado seleccionado `color/checkbox/background/disabled` (#D5D5D5); ícono `color/checkbox/icon/default` (#FFFFFF). Los valores se compararon con `get_variable_defs` del nodo 58666:643. Sin valores hardcodeados.
- Temas: los tokens `checkbox/*` existen para cliente-rico y erecauda; no se probó visualmente el tema erecauda.
- Assets: `check_small` y `check_indeterminate_small` de Google Material Symbols (outlined, peso 400, Apache 2.0), usados como máscara. Ver Hallazgos.
- Comparación: galería local de 9 combinaciones contra la captura de Figma del conjunto, lado a lado. Misma grilla 3 × 3, mismos colores y formas por estado. No es comparación píxel a píxel.

## Hallazgos

[P2 decidido] **Borde deshabilitado sin selección.** El nodo 59167:15 de Figma usa la variable genérica `color/border/disabled` (#B1B1B1), mientras que el token del componente `color/checkbox/border/disabled` vale #ACACAC. Se decidió usar el token del componente (`--ds-token-color-checkbox-border-disabled`): el borde deshabilitado se ve un poco más oscuro que lo dibujado. Para que coincidan, el nodo de Figma debería pasar a usar la variable del checkbox.

[P3 decidido] **Hover seleccionado.** El relleno en Figma usa `color/button/icon/primary/hover`; se usa `color/checkbox/icon/hover`, que vale lo mismo en cliente-rico (#3F75CE) y erecauda (verde 400). Sin diferencia visual; el nodo de Figma debería apuntar a la variable del checkbox.

[P2 a confirmar] **Íconos.** Los SVG originales de Figma no se pudieron descargar: el proxy de la sesión bloquea el host de assets de Figma (403). Se usaron los íconos equivalentes de Material Symbols, de los que Figma toma el nombre. Conviene reemplazar `check-small.svg` y `check-indeterminate-small.svg` por los exportados desde Figma si difieren.

[P3] **Texto y foco.** El set de Figma solo dibuja la casilla: no define texto ni foco por teclado. El texto es opcional, usa el token `color/checkbox/text/default` y 14/20 (a confirmar); el foco reutiliza el anillo de ds-button. Ambos son agregados de la implementación.

[P3] **Galerías existentes.** En esta compilación, las historias "todas las variantes" de Botones e Input muestran un solo componente, no la galería (se verificó en la versión de la rama `main`). No se tocaron. La galería de Checkbox se renderiza con `template` y `moduleMetadata` para evitarlo.

## Verificación funcional

- `npm run build-library` y `npm run build-storybook` exitosos; solo advertencias de tamaño de bundles.
- Galería: 9 casillas con tipo y estado correctos.
- Clic: pasa de Unselected a Selected y `checkedChange` se dispara. Teclado: Tab + Espacio alterna.
- Indeterminado: `input.indeterminate` es true en el DOM (se anuncia como estado mixto).
- Deshabilitado: el input nativo está deshabilitado.
- Sin texto visible: `ariaLabel` nombra el control.

## Límites

La lógica de grupo ("seleccionar todo") pertenece a la pantalla. No se probó lector de pantalla real ni el ancho móvil. Esta revisión local no confirma la publicación de Netlify.
