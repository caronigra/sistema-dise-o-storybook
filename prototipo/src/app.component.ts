import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DialogFocusDirective } from './dialog-focus.directive';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DsButtonComponent, DsCheckboxComponent, DsInputComponent } from '@dgsiaf/ui';

type Screen = 'home' | 'datos' | 'pago' | 'comprobante';
type Modal = null | 'concepto' | 'salir' | 'info' | 'via' | 'provincia' | 'pendiente';
interface Periodo { mes: string; anio: string; numero: string; fecha: string }

const EJEMPLO = {
  cuit: '20000000000', obligado: '20000000000', telefono: '11 0000 0000',
  correo: 'persona@ejemplo.com', receptora: '999 - Organismo de ejemplo', ordenante: '999 - Organismo de ejemplo',
};
const VACIO = { cuit: '', obligado: '', telefono: '', correo: '', receptora: '', ordenante: '' };

@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [DialogFocusDirective, CommonModule, DsButtonComponent, DsInputComponent, DsCheckboxComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly screen = signal<Screen>('home');
  readonly modal = signal<Modal>(null);
  readonly organismos = ['999 - Organismo de ejemplo', '998 - Otro organismo de ejemplo'];

  form = { ...VACIO };
  importe = '';
  concepto = false;
  archivos: string[] = [];
  periodos: Periodo[] = [];
  medio: 'qr' | 'boleta' = 'qr';
  noRobot = false;
  intento = false;
  aviso = '';
  // Se incrementa para recrear los ds-input cuando los valores cambian desde el código.
  version = 0;

  cerrar(): void {
    this.modal.set(null);
    this.aviso = '';
  }

  go(screen: Screen): void {
    this.screen.set(screen);
    this.modal.set(null);
    this.intento = false;
    this.aviso = '';
    window.scrollTo(0, 0);
  }

  reset(destino: Screen): void {
    this.form = { ...VACIO };
    this.importe = '';
    this.concepto = false;
    this.archivos = [];
    this.periodos = [];
    this.noRobot = false;
    this.medio = 'qr';
    this.version++;
    this.go(destino);
  }

  completarEjemplo(): void {
    this.form = { ...EJEMPLO };
    this.version++;
  }

  documentoValido(valor: string): boolean { return /^(\d{7,8}|\d{11})$/.test(valor); }
  correoValido(): boolean { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.form.correo); }
  nombre(valor: string): string { return this.documentoValido(valor) ? 'Persona de Ejemplo' : ''; }

  estado(valido: boolean, valor: string): 'default' | 'error' {
    return !valido && (this.intento || valor.length > 0) ? 'error' : 'default';
  }

  datosCompletos(): boolean {
    const f = this.form;
    return this.documentoValido(f.cuit) && this.documentoValido(f.obligado) && !!f.telefono.trim()
      && this.correoValido() && !!f.receptora && !!f.ordenante && this.concepto;
  }

  continuar(): void {
    this.intento = true;
    if (!this.datosCompletos()) {
      this.aviso = 'Revisá los campos obligatorios y agregá un concepto.';
      return;
    }
    this.go('pago');
  }

  abrirConcepto(): void {
    this.intento = false;
    this.version++;
    if (!this.concepto) {
      this.importe = '';
      this.archivos = [];
      this.periodos = [];
    }
    this.modal.set('concepto');
  }

  importeValido(): boolean { return /^[1-9]\d*$/.test(this.importe); }
  importeTexto(): string { return '$' + Number(this.importe || 0).toLocaleString('es-AR'); }

  confirmarConcepto(): void {
    this.intento = true;
    if (!this.importeValido()) return;
    this.concepto = true;
    this.aviso = '';
    this.intento = false;
    this.modal.set(null);
  }

  agregarArchivo(): void { this.archivos = [...this.archivos, `documento-de-ejemplo-${this.archivos.length + 1}.pdf`]; }
  quitarArchivo(i: number): void { this.archivos = this.archivos.filter((_, n) => n !== i); }

  agregarPeriodo(): void {
    const mes = String((this.periodos.length % 12) + 1).padStart(2, '0');
    this.periodos = [...this.periodos, { mes, anio: '2026', numero: '12345', fecha: `06/${mes}/2026` }];
  }
  quitarPeriodo(i: number): void { this.periodos = this.periodos.filter((_, n) => n !== i); }

  finalizar(): void {
    if (!this.noRobot) {
      this.aviso = 'Marcá la verificación simulada para continuar.';
      return;
    }
    this.go('comprobante');
  }

  private readonly sanitizer = inject(DomSanitizer);
  private svg(html: string): SafeHtml { return this.sanitizer.bypassSecurityTrustHtml(html); }
  via = 'banco';
  readonly vias: { id: string; icono: SafeHtml; titulo: string; sub: string }[] = [
    { id: 'banco', icono: this.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/></svg>'), titulo: 'Con mi banco', sub: 'Home banking' },
    { id: 'celular', icono: this.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>'), titulo: 'Con mi celular', sub: 'Billetera electrónica' },
    { id: 'entidad', icono: this.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M10 20v-6h4v6"/></svg>'), titulo: 'En persona', sub: 'Entidad habilitada' }
  ];
  readonly detalle: Record<string, { id: string; titulo: string; comprobante: string; clave: string; encabezado: string; pasos: string[]; billeteras?: string[] }> = {
    banco: { id: 'banco', titulo: 'Con mi banco', comprobante: 'VEP', clave: 'Necesitás clave fiscal', encabezado: 'Generá un Volante Electrónico de Pago',
      pasos: ['Ingresá con clave fiscal y generá el VEP.', 'Copiá el código o tenelo a mano.', 'Entrá al home banking de Banelco, Link o Interbanking.', 'Pagalo desde la sección de pagos.'] },
    celular: { id: 'celular', titulo: 'Con mi celular', comprobante: 'Código QR', clave: 'Sirve con o sin clave fiscal', encabezado: 'Generá un comprobante con código QR',
      pasos: ['Elegí "Código QR" al generar el comprobante.', 'Abrí la app de tu billetera.', 'Escaneá el código desde la app, no con la cámara del teléfono.', 'Confirmá el pago.'],
      billeteras: ['Mercado Pago', 'Cuenta DNI', 'PVS', 'Belo', 'AL2', 'ePagos', 'Fiwind', 'Sidom Pay (solo QR)'] },
    entidad: { id: 'entidad', titulo: 'En persona', comprobante: 'Boleta de pago', clave: 'Sirve con o sin clave fiscal', encabezado: 'Generá una Boleta de Pago',
      pasos: ['Elegí "Boleta de pago" al generar el comprobante.', 'Imprimila.', 'Pagala en una entidad habilitada, o en línea en Provincia NET.'] }
  };

  viaActual() { return this.detalle[this.via]; }

  valorDe(event: Event): string { return (event.target as HTMLSelectElement).value; }
}
