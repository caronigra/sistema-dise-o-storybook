# Sistema de Diseño SIAF — Storybook Angular

Catálogo de botones, campos de texto y tokens con componentes **Angular 20 standalone**. Los componentes pertenecen al sistema de diseño SIAF y tienen estilos propios; no usan Bootstrap ni Angular Material.

## Desarrollo local

```sh
npm ci
npm run storybook
```

Storybook abre en `http://localhost:6006`. Para generar el sitio estático:

```sh
npm run build-storybook
```

La salida se guarda en `storybook-static/`. `npm run build` también verifica la app mínima de Angular.

## Componentes Angular y librería

- `projects/ds-ui/src/lib/ds-button.component.ts`: `<ds-button>` con propiedades `variant`, `size`, `type`, `state`, `label`, `showIcon`, `iconOnly` y `disabled`; emite el evento `clicked`.
- `projects/ds-ui/src/lib/ds-input.component.ts`: `<ds-input>` con variantes, estados, tamaños, textos accesibles, contador y evento `valueChange`.
- `projects/ds-ui/src/public-api.ts`: componentes y tipos que forman la API pública de la librería.
- `src/app/components/*stories.ts`: historias de Storybook, que importan los componentes desde la API de la librería.
- `projects/ds-ui/src/lib/*.css`: estilos propios basados en Figma; no dependen de Bootstrap.
- `.storybook/main.ts` y `angular.json`: configuración de Storybook para Angular y builders de Angular CLI.

La librería Angular se construye en `dist/ds-ui` con `npm run build-library`. Storybook y la librería usan los mismos componentes. La aplicación Conta NG informó que usa Angular 20.3.21 y que el paquete interno se publicará en GitLab; por eso la librería declara compatibilidad con `^20.3.21`. El nombre `@dgsiaf/ui` y la versión `0.0.1` siguen siendo provisionales hasta que desarrollo los confirme. No está publicada ni conectada a Conta NG.

La propuesta de nombres, propiedades, eventos y usos está en [docs/contrato-componentes.md](docs/contrato-componentes.md). La guía de publicación para el Package Registry de GitLab está en [docs/publicar-paquete-gitlab.md](docs/publicar-paquete-gitlab.md); requiere un runner activo antes de poder ejecutarla desde CI.

## Botones, Input y Checkbox

Los botones ofrecen las variantes Primario, Secundario, Terciario, Link y Peligro; tamaños S/M/L/XL y estados Default, Hover y Disabled. La galería incluye las 60 combinaciones de variante, tamaño y estado.

Input ofrece estilos delineado/relleno, tamaños S/M/L/XL, estados Default/Enfocado/Error/Deshabilitado, placeholder/etiqueta/contenido, texto de soporte y contador. La galería conserva las 96 combinaciones de estilo, tamaño, estado y contenido. La validación del valor queda a cargo del formulario que lo usa.

Checkbox ofrece los tipos Sin seleccionar/Seleccionado/Indeterminado y los estados Enabled/Hover/Disabled del set de Figma (9 combinaciones en la galería), con texto opcional y evento `checkedChange`. La lógica de grupo ("seleccionar todo") queda a cargo de la pantalla.

Las páginas Docs resumen las pautas del PDF **Pautas Diseño Aplicaciones SIAF (4)** y explican la correspondencia entre Figma y el comportamiento implementado. Los cambios de Figma todavía requieren sincronización y revisión; no se actualizan automáticamente.

## Tokens de Figma

Se importaron 252 variables (137 Primitivo, 40 Semantico, 75 Componente) desde el panel de variables de Figma. Componente tiene modos cliente-rico y erecauda, con 327 valores contando ambos modos.

- `design-tokens.json`: nombres, valores, transparencias, alias y modos. Es una instantánea manual, no una sincronización automática con Figma.
- `npm run build-tokens`: valida referencias y genera `design-tokens.css` antes de iniciar o construir Storybook.
- Las páginas Tokens permiten buscar por nombre, referencia o valor y comparar las dos marcas.
- Botones e inputs consumen los tokens de color aplicables y los radios primitivos 16 y 4. Los demás valores visuales siguen definidos en sus estilos.
- Los tokens de otros componentes quedan documentados, pero todavía no implican que esos componentes estén implementados.

## Publicación

Netlify publica `storybook-static/` al compilar la rama configurada. GitLab Pages usa `.gitlab-ci.yml` y necesita un runner disponible con la etiqueta `okd`; la imagen de CI es Node 22 para que sea compatible con Angular 20. La librería se distribuye aparte mediante el Package Registry de GitLab; su procedimiento está documentado, pero el job de publicación no está activado.

La conversión a Angular no publica por sí sola el cambio en GitHub, Netlify ni GitLab: hay que subir estos archivos al repositorio que corresponda.
