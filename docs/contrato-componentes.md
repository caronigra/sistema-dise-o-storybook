# Contrato público de los componentes Angular

**Versión de trabajo 1.** Este documento propone qué puede configurar una aplicación al consumir `@dgsiaf/ui`. El contrato evita que cada pantalla invente nombres o reglas distintas. UX define el comportamiento y el significado visual; desarrollo valida que los nombres y tipos encajen con Conta NG antes de publicar una versión estable.

## Compatibilidad y tema

- Angular: `^20.3.21` (20.3.21 o superior dentro de la versión mayor 20).
- Importación: `DsButtonComponent`, `DsInputComponent` y `DsCheckboxComponent` desde `@dgsiaf/ui`.
- Estilos: cargar una vez `@dgsiaf/ui/styles/tokens.css` en la aplicación.
- Tema: los tokens se seleccionan en un contenedor con `data-ds-theme="cliente-rico"` o `data-ds-theme="erecauda"`. El tema cambia los valores semánticos; la aplicación no pasa un color a cada botón.

En esta primera versión, el atributo es `data-ds-theme`. El ejemplo de Mandala usa `data-brand`; antes de integrar con Conta NG hay que acordar si desarrollo adapta ese atributo o si estandarizamos el nombre en la librería.

## Botón: `<ds-button>`

| Propiedad | Tipo y valores | Inicial | Para qué sirve |
|---|---|---:|---|
| `variant` | `primary \| secondary \| tertiary \| link \| danger` | `primary` | Define la jerarquía o intención visual. No recibe un color hexadecimal. |
| `size` | `S \| M \| L \| XL` | `M` | Define el tamaño visual. |
| `type` | `button \| submit \| reset` | `button` | Define el comportamiento nativo dentro de un formulario. |
| `disabled` | `boolean` | `false` | Deshabilita la acción real y bloquea el clic. |
| `label` | `string` | `Label` | Texto alternativo si no se proyecta contenido; también nombra el botón cuando es solo ícono. |
| `showIcon` | `boolean` | `true` | Muestra el ícono decorativo de esta versión. |
| `iconOnly` | `boolean` | `false` | Muestra solo el ícono; requiere un `label` accesible. |
| `state` | `default \| hover \| disabled` | `default` | Permite revisar estados en Storybook. En la aplicación, el hover se produce al pasar el mouse; para deshabilitar se recomienda `disabled`. |

El evento `clicked` emite el `MouseEvent` cuando se activa el botón. El contenido entre las etiquetas reemplaza el texto de `label`:

```html
<ds-button variant="primary" size="M" type="submit" (clicked)="guardar()">
  Guardar cambios
</ds-button>
```

`link` describe una apariencia. Para navegar a otra pantalla se debe usar un enlace con destino, no un botón que simule navegación.

## Campo de texto: `<ds-input>`

| Propiedad | Tipo y valores | Inicial | Para qué sirve |
|---|---|---:|---|
| `label` | `string` | `Label` | Etiqueta visible y asociada al control. |
| `variant` | `outlined \| filled` | `outlined` | Apariencia delineada o rellena. |
| `size` | `S \| M \| L \| XL` | `M` | Tamaño visual. |
| `value` | `string` | `''` | Valor editable del campo. |
| `placeholder` | `string` | `Placeholder` | Ejemplo o pista del formato esperado. |
| `content` | `placeholder \| label \| input` | `placeholder` | Presentación inicial de placeholder, etiqueta flotante o contenido. |
| `supportingText` | `string` | `Supporting text` | Ayuda breve; en error puede explicar cómo corregirlo. |
| `showSupportingText` | `boolean` | `true` | Muestra u oculta la ayuda. |
| `showCounter` | `boolean` | `false` | Muestra el contador de caracteres. |
| `maxLength` | `number` | `10` | Límite de caracteres cuando se muestra el contador. |
| `fullWidth` | `boolean` | `false` | Hace que el campo ocupe el ancho disponible. |
| `disabled` | `boolean` | `false` | Deshabilita la edición real. |
| `state` | `default \| focused \| error \| disabled` | `default` | Presentación visual. El formulario que usa el campo decide cuándo hay error y valida el dato. `focused` sirve para inspección; en la aplicación el foco real lo maneja el navegador. |

El evento `valueChange` emite el nuevo texto. Angular permite enlazar valor y evento como `[(value)]`:

```html
<ds-input
  label="CUIT"
  placeholder="Ingresá el CUIT"
  [(value)]="cuit"
  [showCounter]="true"
  [maxLength]="11"
  supportingText="Sin guiones"
></ds-input>
```

El componente todavía cubre campos de texto simples; no valida formatos ni reemplaza el formulario de Conta NG. El formulario conserva la validación, el envío y los mensajes de error.

## Casilla: `<ds-checkbox>`

| Propiedad | Tipo y valores | Inicial | Para qué sirve |
|---|---|---:|---|
| `label` | `string` | `''` | Texto visible asociado a la casilla. Opcional. |
| `ariaLabel` | `string \| null` | `null` | Nombre accesible cuando no hay texto visible. |
| `checked` | `boolean` | `false` | Indica si la opción está seleccionada. |
| `indeterminate` | `boolean` | `false` | Selección parcial; tiene prioridad visual sobre `checked`. |
| `disabled` | `boolean` | `false` | Deshabilita la interacción real. |
| `name` | `string \| null` | `null` | Nombre del campo en un formulario nativo. |
| `state` | `default \| hover \| disabled` | `default` | Permite revisar estados en Storybook. En la aplicación, el hover lo produce el mouse; para deshabilitar se recomienda `disabled`. |

El evento `checkedChange` emite el nuevo valor booleano. Al activar una casilla indeterminada, el componente pasa a seleccionada y emite `true`; recalcular el estado de un grupo es responsabilidad de la pantalla.

```html
<ds-checkbox label="Acepto los términos" [(checked)]="acepta"></ds-checkbox>
```

## Ejemplo con tema

```html
<main data-ds-theme="erecauda">
  <ds-button variant="primary">Guardar</ds-button>
  <ds-button variant="danger" (clicked)="eliminar()">Eliminar</ds-button>
  <ds-input label="CUIT" [(value)]="cuit"></ds-input>
</main>
```

## Puntos para cerrar con desarrollo

Antes de publicar la primera versión consumible, confirmar el nombre final del paquete, el alcance real del atributo de tema (`data-ds-theme` o `data-brand`), si se mantiene el estado de inspección en la API de producción y si el Input requiere `name`, `id`, tipos de dato adicionales o validación integrada. Los cambios incompatibles de nombres o valores requieren una nueva versión mayor una vez que otras aplicaciones empiecen a consumir el paquete.
