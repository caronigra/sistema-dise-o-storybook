# Biblioteca Angular del Sistema de Diseño SIAF

Esta carpeta contiene los componentes que consume el código de las aplicaciones. Storybook importa los mismos componentes y muestra ejemplos; no es un segundo catálogo visual.

## Estado

Es una primera versión de trabajo. Conta NG informó Angular 20.3.21 y que el paquete interno se publica en GitLab; la librería declara compatibilidad con `^20.3.21`. El nombre `@dgsiaf/ui`, la versión y algunos puntos del contrato siguen como propuesta hasta que desarrollo revise los nombres y comportamientos antes de la primera publicación.

## Componentes expuestos

- `DsButtonComponent` (`<ds-button>`): variantes, tamaños, estados, etiqueta, ícono y evento `clicked`.
- `DsInputComponent` (`<ds-input>`): variantes, tamaños, estados, contenido, ayuda, contador y evento `valueChange`.
- `DsCheckboxComponent` (`<ds-checkbox>`): tipos Sin seleccionar/Seleccionado/Indeterminado, estados Enabled/Hover/Disabled, texto opcional y evento `checkedChange`.

Los componentes son standalone. Las aplicaciones Angular los importan desde `@dgsiaf/ui`; no necesitan Bootstrap. Los estilos se compilan junto con cada componente. Para activar los tokens de color, tipografía y otras propiedades, la aplicación también debe cargar `@dgsiaf/ui/styles/tokens.css`. En el repositorio, la propuesta del contrato está en `docs/contrato-componentes.md` y los pasos de publicación en `docs/publicar-paquete-gitlab.md`.

## Construir

Desde la raíz del repositorio:

```bash
npm run build-library
```

El paquete compilado queda en `dist/ds-ui`. La publicación prevista es en el Package Registry de GitLab; antes de activarla hay que confirmar el nombre y la versión, y contar con un runner activo.
