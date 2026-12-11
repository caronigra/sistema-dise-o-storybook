import { DialogFocusDirective } from './dialog-focus.directive';
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DsButtonComponent, DsCheckboxComponent, DsInputComponent } from '@dgsiaf/ui';

type Screen = 'home' | 'datos' | 'pago' | 'comprobante';
type Modal = null | 'concepto' | 'salir' | 'info' | 'provincia' | 'pendiente';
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

  buscar = '';
  readonly billeteras = [
    { nombre: 'Mercado Pago', vep: true }, { nombre: 'Cuenta DNI', vep: true }, { nombre: 'PVS', vep: true },
    { nombre: 'Belo', vep: true }, { nombre: 'AL2', vep: true }, { nombre: 'ePagos', vep: true },
    { nombre: 'Fiwind', vep: true }, { nombre: 'Sidom Pay', vep: false }
  ];

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  billeterasFiltradas() {
    const q = this.normalizar(this.buscar);
    return this.billeteras.filter(b => this.normalizar(b.nombre).includes(q));
  }

  mensajeBusqueda(): string {
    if (!this.buscar.trim()) return '';
    const r = this.billeterasFiltradas();
    if (r.length === 0) return 'No encontramos esa billetera. Podés pagar desde tu banco o con una boleta.';
    if (r.length === 1) return r[0].vep ? `${r[0].nombre}: podés pagar con VEP o con código QR.` : `${r[0].nombre}: podés pagar con código QR.`;
    return `${r.length} billeteras coinciden.`;
  }

  valorDe(event: Event): string { return (event.target as HTMLSelectElement).value; }
}
