import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CheckboxState = 'default' | 'hover' | 'disabled';

let nextCheckboxId = 0;

const STATE_BY_NAME: Record<CheckboxState, string> = {
  default: 'Enabled',
  hover: 'Hover',
  disabled: 'Disabled',
};

/**
 * Checkbox del sistema de diseño SIAF (Figma, página 08. Checkbox).
 * Usa un `<input type="checkbox">` nativo: teclado, foco y lectores de pantalla funcionan sin código extra.
 * La aplicación o el formulario conserva el valor; el componente solo emite `checkedChange`.
 */
@Component({
  selector: 'ds-checkbox',
  standalone: true,
  imports: [CommonModule],
  template: `
    <label
      class="ds-checkbox"
      [attr.data-type]="typeName"
      [attr.data-state]="stateName"
      [class.ds-checkbox--with-label]="!!label"
    >
      <input
        class="ds-checkbox__control"
        type="checkbox"
        [id]="inputId"
        [attr.name]="name"
        [checked]="checked"
        [indeterminate]="indeterminate"
        [disabled]="isDisabled"
        [attr.aria-label]="label ? null : ariaLabel"
        (change)="handleChange($event)"
      />
      <span class="ds-checkbox__state-layer" aria-hidden="true">
        <span class="ds-checkbox__container">
          <span class="ds-checkbox__icon"></span>
        </span>
      </span>
      <span *ngIf="label" class="ds-checkbox__label">{{ label }}</span>
    </label>
  `,
  styleUrls: ['./ds-checkbox.css'],
})
export class DsCheckboxComponent {
  /** Texto visible asociado al control. Si no se muestra, usar `ariaLabel`. */
  @Input() label = '';
  /** Nombre accesible cuando no hay texto visible (por ejemplo, la casilla de una fila de tabla). */
  @Input() ariaLabel: string | null = null;
  /** Indica si la opción está seleccionada. */
  @Input() checked = false;
  /** Selección parcial (por ejemplo, "seleccionar todo" con solo algunos ítems marcados). Tiene prioridad visual sobre `checked`. */
  @Input() indeterminate = false;
  /** Deshabilita la interacción real. */
  @Input() disabled = false;
  /** Nombre del campo cuando se usa dentro de un formulario nativo. */
  @Input() name: string | null = null;
  /** Presentación visual para revisar estados en Storybook. En la aplicación el hover lo produce el mouse. */
  @Input() state: CheckboxState = 'default';
  /** Emite el nuevo valor de `checked` cuando la persona activa la casilla. */
  @Output() readonly checkedChange = new EventEmitter<boolean>();

  readonly inputId = `ds-checkbox-${++nextCheckboxId}`;

  get isDisabled(): boolean {
    return this.disabled || this.state === 'disabled';
  }

  get typeName(): string {
    if (this.indeterminate) return 'Indeterminate';
    return this.checked ? 'Selected' : 'Unselected';
  }

  get stateName(): string {
    return this.isDisabled ? 'Disabled' : STATE_BY_NAME[this.state];
  }

  handleChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Al activarla, una casilla indeterminada pasa a seleccionada; el navegador ya limpió `indeterminate` en el DOM.
    this.indeterminate = false;
    this.checked = input.checked;
    this.checkedChange.emit(this.checked);
  }
}
