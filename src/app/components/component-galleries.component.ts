import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ButtonSize, ButtonState, ButtonVariant, CheckboxState, DsButtonComponent, DsCheckboxComponent, DsInputComponent, InputContent, InputSize, InputState, InputVariant } from '@dgsiaf/ui';

@Component({
  selector: 'ds-button-gallery',
  standalone: true,
  imports: [CommonModule, DsButtonComponent],
  template: `
    <div class="ds-button-gallery">
      <div class="ds-button-gallery__item" *ngFor="let item of items">
        <p class="ds-button-gallery__caption">{{ variantLabel(item.variant) }} · {{ item.size }} · {{ stateLabel(item.state) }}</p>
        <ds-button [variant]="item.variant" [size]="item.size" [state]="item.state" [disabled]="item.state === 'disabled'" [iconOnly]="iconOnly" [label]="iconOnly ? 'Acción de ejemplo' : 'Label'"></ds-button>
      </div>
    </div>
  `,
  styleUrls: ['../../../ds-button.css'],
})
export class ButtonGalleryComponent {
  @Input() iconOnly = false;
  readonly variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'link', 'danger'];
  readonly sizes: ButtonSize[] = ['S', 'M', 'L', 'XL'];
  readonly states: ButtonState[] = ['default', 'hover', 'disabled'];

  get items(): Array<{ variant: ButtonVariant; size: ButtonSize; state: ButtonState }> {
    return this.variants.flatMap(variant => this.sizes.flatMap(size => this.states.map(state => ({ variant, size, state }))));
  }

  variantLabel(variant: ButtonVariant): string {
    return ({ primary: 'Primario', secondary: 'Secundario', tertiary: 'Terciario', link: 'Link', danger: 'Peligro' })[variant];
  }

  stateLabel(state: ButtonState): string {
    return ({ default: 'Default', hover: 'Hover', disabled: 'Disabled' })[state];
  }
}

@Component({
  selector: 'ds-input-gallery',
  standalone: true,
  imports: [CommonModule, DsInputComponent],
  template: `
    <div class="ds-input-gallery">
      <div class="ds-input-gallery__item" *ngFor="let example of examples">
        <p class="ds-input-gallery__caption">{{ sizeLabel(example.size) }} · {{ variantLabel(example.variant) }} · {{ stateLabel(example.state) }} · {{ contentLabel(example.content) }}</p>
        <ds-input
          [size]="example.size"
          [variant]="example.variant"
          [state]="example.state"
          [content]="example.content"
          label="Label"
          placeholder="Placeholder"
          [value]="example.content === 'input' ? 'Input' : ''"
          [showSupportingText]="false"
        ></ds-input>
      </div>
    </div>
  `,
  styleUrls: ['../../../ds-input.css'],
})
export class InputGalleryComponent {
  readonly examples: Array<{ size: InputSize; variant: InputVariant; state: InputState; content: InputContent }> = [];

  constructor() {
    for (const size of ['S', 'M', 'L', 'XL'] as InputSize[]) {
      for (const variant of ['outlined', 'filled'] as InputVariant[]) {
        for (const state of ['default', 'focused', 'error', 'disabled'] as InputState[]) {
          for (const content of ['placeholder', 'label', 'input'] as InputContent[]) {
            this.examples.push({ size, variant, state, content });
          }
        }
      }
    }
  }

  sizeLabel(size: InputSize): string { return size; }
  variantLabel(variant: InputVariant): string { return variant === 'filled' ? 'Relleno' : 'Delineado'; }
  stateLabel(state: InputState): string { return ({ default: 'Default', focused: 'Enfocado', error: 'Error', disabled: 'Deshabilitado' })[state]; }
  contentLabel(content: InputContent): string { return ({ placeholder: 'Placeholder', label: 'Label', input: 'Input' })[content]; }
}

type CheckboxType = 'unselected' | 'selected' | 'indeterminate';

@Component({
  selector: 'ds-checkbox-gallery',
  standalone: true,
  imports: [CommonModule, DsCheckboxComponent],
  template: `
    <div class="ds-checkbox-gallery">
      <div class="ds-checkbox-gallery__item" *ngFor="let item of items">
        <p class="ds-checkbox-gallery__caption">{{ typeLabel(item.type) }} · {{ stateLabel(item.state) }}</p>
        <ds-checkbox
          [checked]="item.type === 'selected'"
          [indeterminate]="item.type === 'indeterminate'"
          [state]="item.state"
          [label]="withLabel ? 'Label' : ''"
          [ariaLabel]="'Casilla de ejemplo: ' + typeLabel(item.type) + ', ' + stateLabel(item.state)"
        ></ds-checkbox>
      </div>
    </div>
  `,
  styles: [`
    .ds-checkbox-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 24px 32px; max-width: 720px; padding: 16px 0; font-family: var(--font-family-base); }
    .ds-checkbox-gallery__item { min-width: 0; }
    .ds-checkbox-gallery__caption { margin: 0 0 8px; font-size: 12px; line-height: 18px; color: #464646; }
  `],
})
export class CheckboxGalleryComponent {
  @Input() withLabel = false;
  readonly types: CheckboxType[] = ['unselected', 'selected', 'indeterminate'];
  readonly states: CheckboxState[] = ['default', 'hover', 'disabled'];

  get items(): Array<{ type: CheckboxType; state: CheckboxState }> {
    return this.states.flatMap(state => this.types.map(type => ({ type, state })));
  }

  typeLabel(type: CheckboxType): string { return ({ unselected: 'Sin seleccionar', selected: 'Seleccionado', indeterminate: 'Indeterminado' })[type]; }
  stateLabel(state: CheckboxState): string { return ({ default: 'Enabled', hover: 'Hover', disabled: 'Disabled' })[state]; }
}
