import { DialogFocusDirective } from './dialog-focus.directive';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DsButtonComponent, DsCheckboxComponent, DsInputComponent } from '@dgsiaf/ui';
import { PrGroup, PrSelectComponent } from './pr-select.component';
import { PrDatepickerComponent } from './pr-datepicker.component';

type Screen = 'home' | 'datos' | 'pago' | 'comprobante';
type Modal = null | 'concepto' | 'salir' | 'info' | 'provincia' | 'vep' | 'qr' | 'entidades' | 'pendiente';
interface Periodo { mes: string; anio: string; numero: string; fecha: string }

const VACIO = { cuit: '', obligado: '', telefono: '', correo: '', receptora: '', ordenante: '' };

@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [DialogFocusDirective, CommonModule, DsButtonComponent, DsInputComponent, DsCheckboxComponent, PrSelectComponent, PrDatepickerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly screen = signal<Screen>('home');
  readonly modal = signal<Modal>(null);
  readonly tabEntidad = signal<'bancarias' | 'nobancarias'>('bancarias');
  readonly bancarias = [
    '11 - De la Nación Argentina', '14 - De la Provincia de Buenos Aires', '15 - Industrial and Commercial Bank of China (Argentina) S.A.U.',
    '20 - De la Provincia de Córdoba S.A.', '27 - Supervielle S.A.', '29 - De la Ciudad de Buenos Aires', '34 - Patagonia S.A.',
    '45 - De San Juan S.A.', '65 - Municipal de Rosario', '83 - Del Chubut S.A.', '86 - De la Provincia de Santa Cruz S.A.',
    '97 - De la Provincia del Neuquén S.A.', '150 - HSBC Bank Argentina S.A.', '247 - Roela S.A.', '254 - Mariva S.A.',
    '268 - Provincia de Tierra del Fuego', '277 - Saenz S.A.', '281 - Meridian S.A.', '285 - Macro S.A.', '305 - Julio S.A.',
    '309 - Rioja S.A.U.', '315 - De Formosa S.A.', '321 - De Santiago del Estero S.A.', '322 - Industrial S.A.',
    '330 - Nuevo Banco de Santa Fe S.A.', '341 - Masventas S.A.', '386 - Nuevo Banco de Entre Ríos S.A.', '426 - BICA S.A.', '431 - Coinag S.A.'
  ];
  readonly noBancarias = [
    'Rapi Pago', 'Bapropagos - Provincia NET', 'Pago Fácil', 'Sol Pago', 'RIPSA S.A.', 'Bolsa de Comercio de Mendoza',
    'Administradora San Juan SA - Santa Cruz Servicios', 'Administradora San Juan SA - San Juan Servicios',
    'Administradora San Juan SA - Entre Ríos Servicios', 'Administradora San Juan SA - Santa Fe Servicios'
  ];
  abrirEntidades(): void { this.tabEntidad.set('bancarias'); this.modal.set('entidades'); }
  teclaTab(e: KeyboardEvent): void {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') { return; }
    e.preventDefault();
    const next = this.tabEntidad() === 'bancarias' ? 'nobancarias' : 'bancarias';
    this.tabEntidad.set(next);
    setTimeout(() => document.getElementById('tab-' + next)?.focus());
  }
  // Listado según Figma (eRECAUDA, nodo 6245:13164). Figma solo muestra 8 entidades y el desplegable de
  // "Entidad Receptora"; se usa el mismo listado para "Entidad Ordenante".
  readonly organismos = [
    '101 - Fundación Miguel Lillo', '113 - Teatro Nacional Cervantes',
    '114 - Instituto Nacional de Asociativismo y Economía Social', '200 - Registro Nacional de las Personas (RENAPER)',
    '205 - Agencia de Administración de Bienes del Estado', '207 - Ente Nacional de Comunicaciones',
    '305 - Jefatura de Gabinete de Ministros', '310 - Ministerio de Salud',
  ];

  // Conceptos según Figma (eRECAUDA, nodo 12619:315). Se muestran en mayúsculas como en Figma.
  readonly conceptos: PrGroup[] = [
    { label: 'BORDEREAUXS', items: ['ALTERNATIVA TEATRAL', 'BORDEREAUX BOLETERÍA TNC EFECTIVO', 'BORDEREAUX COMODATO', 'BORDEREAUX BPORCENTAJE'] },
    { label: 'INGRESOS VARIOS', items: ['BAR', 'BOUTIQUE', 'USO DE ESPACIO'] },
    { label: 'MULTAS Y PENALIDADES', items: ['MULTAS CONTRATACIÓN DIRECTA', 'MULTAS LICITACIÓN PRIVADA', 'MULTAS LICITACIÓN PÚBLICA'] },
  ];
  readonly monedas = ['ARS'];
  readonly paises = ['Argentina'];
  readonly provincias = ['Buenos Aires', 'Ciudad Autónoma de Buenos Aires'];
  readonly localidades = ['Ciudad Autónoma de Buenos Aires', 'La Plata'];
  conceptoSel = '';
  conceptoGrupo = '';
  moneda = 'ARS'; pais = 'Argentina'; provincia = 'Buenos Aires'; localidad = 'Ciudad Autónoma de Buenos Aires';
  archivoError = '';

  form = { ...VACIO };
  importe = '';
  concepto = false;
  archivos: string[] = [];
  periodos: Periodo[] = [];
  medio: 'qr' | 'boleta' = 'qr';
  noRobot = false;
  intento = false;
  aviso = '';
  fechaVto = '20/03/2027';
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
    this.conceptoSel = ''; this.conceptoGrupo = '';
    this.archivos = [];
    this.periodos = [];
    this.noRobot = false;
    this.medio = 'qr';
    this.version++;
    this.go(destino);
  }

  documentoValido(valor: string): boolean { return /^(\d{7,8}|\d{11})$/.test(valor); }
  correoValido(): boolean { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.form.correo); }
  // Nombre ficticio: en el prototipo no hay consulta real, se muestra para cualquier valor cargado.
  nombre(valor: string): string { return valor.trim() ? 'María López' : ''; }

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
      // Lleva a la persona al inicio del formulario para que complete desde el primer campo.
      const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' });
      setTimeout(() => document.getElementById('aviso-datos')?.focus({ preventScroll: true }), 0);
      return;
    }
    this.go('pago');
  }

  abrirConcepto(): void {
    this.intento = false;
    this.version++;
    this.archivoError = '';
    if (!this.concepto) {
      this.importe = '';
      this.conceptoSel = ''; this.conceptoGrupo = '';
      this.archivos = [];
      this.periodos = [];
    }
    this.modal.set('concepto');
  }

  importeValido(): boolean { return /^[1-9]\d*$/.test(this.importe); }
  importeTexto(): string { return '$' + Number(this.importe || 0).toLocaleString('es-AR'); }

  confirmarConcepto(): void {
    this.intento = true;
    if (!this.conceptoSel || !this.importeValido()) {
      setTimeout(() => document.querySelector<HTMLElement>('.dialog [aria-invalid="true"]')?.focus());
      return;
    }
    this.concepto = true;
    this.aviso = '';
    this.intento = false;
    this.modal.set(null);
  }

  // Solo se guarda el nombre: en el prototipo no se sube nada.
  agregarArchivos(files: FileList | null): void {
    this.archivoError = '';
    Array.from(files ?? []).forEach(f => {
      if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) { this.archivoError = `“${f.name}” no es un PDF.`; }
      else if (f.size > 10 * 1024 * 1024) { this.archivoError = `“${f.name}” supera los 10 MB.`; }
      else { this.archivos = [...this.archivos, f.name]; }
    });
  }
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

  valorDe(event: Event): string { return (event.target as HTMLSelectElement).value; }
}
