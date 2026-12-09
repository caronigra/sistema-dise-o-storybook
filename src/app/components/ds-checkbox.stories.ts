import { moduleMetadata } from '@storybook/angular';
import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { CheckboxGalleryComponent, CheckboxStatesComponent } from './component-galleries.component';
import { DsCheckboxComponent } from '@dgsiaf/ui';

const meta: Meta<DsCheckboxComponent> = {
  title: 'Componentes/Checkbox',
  component: DsCheckboxComponent,
  parameters: {
    docs: {
      description: {
        component: 'Casilla de selección basada en el set Checkbox de Figma DGSIAF (página 08). Permite elegir una o varias opciones, o activar y desactivar una opción individual. Probala con el mouse y con Tab + Espacio.',
      },
      source: {
        code: `<ds-checkbox
  label="Acepto los términos"
  [checked]="acepta"
  (checkedChange)="acepta = $event"
></ds-checkbox>`,
      },
    },
  },
  args: {
    label: 'Label', ariaLabel: null, checked: false, indeterminate: false, disabled: false, state: 'default',
    checkedChange: fn(),
  },
  argTypes: {
    label: { name: 'Texto', description: 'Texto visible asociado a la casilla. Si se deja vacío, indicá ariaLabel.', control: 'text' },
    ariaLabel: { name: 'Nombre accesible', description: 'Nombre para lectores de pantalla cuando no hay texto visible.', control: 'text' },
    checked: { name: 'Seleccionado', control: 'boolean' },
    indeterminate: { name: 'Indeterminado', description: 'Selección parcial, por ejemplo "seleccionar todo" con algunos ítems marcados.', control: 'boolean' },
    disabled: { name: 'Deshabilitado', description: 'Bloquea la interacción real.', control: 'boolean' },
    state: { name: 'Estado visual', description: 'Para revisar Hover o Disabled en Storybook; en la aplicación el hover lo produce el mouse.', control: 'select', options: ['default', 'hover', 'disabled'] },
    checkedChange: { name: 'Al cambiar la selección', description: 'Emite el nuevo valor (true o false) cuando la persona activa la casilla.', control: false },
  },
};

export default meta;
type Story = StoryObj<DsCheckboxComponent>;

export const Playground: Story = { name: 'Probar componente' };
export const Seleccionado: Story = { args: { checked: true } };
export const Indeterminado: Story = { args: { indeterminate: true } };
export const SinTexto: Story = { name: 'Sin texto visible', args: { label: '', ariaLabel: 'Seleccionar fila' } };
export const Hover: Story = { args: { state: 'hover', checked: true } };
export const Deshabilitado: Story = { args: { disabled: true, state: 'disabled', checked: true } };

export const TodasLasVariantes = {
  name: 'Todas las variantes',
  decorators: [moduleMetadata({ imports: [CheckboxGalleryComponent] })],
  render: () => ({ template: '<ds-checkbox-gallery></ds-checkbox-gallery>' }),
  parameters: { controls: { disable: true }, docs: { source: { code: '<ds-checkbox [checked]="checked" [indeterminate]="indeterminate" [state]="state" ariaLabel="Seleccionar"></ds-checkbox>' } } },
};

export const Estados = {
  name: 'Estados de la guía',
  decorators: [moduleMetadata({ imports: [CheckboxStatesComponent] })],
  render: () => ({ template: '<ds-checkbox-states></ds-checkbox-states>' }),
  parameters: { controls: { disable: true }, docs: { source: { code: '<ds-checkbox [checked]="true" ariaLabel="Seleccionado"></ds-checkbox>' } } },
};
