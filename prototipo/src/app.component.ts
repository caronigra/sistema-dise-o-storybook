import { DialogFocusDirective } from './dialog-focus.directive';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DsButtonComponent, DsCheckboxComponent, DsInputComponent } from '@dgsiaf/ui';
import { PrGroup, PrSelectComponent } from './pr-select.component';
import { PrDatepickerComponent } from './pr-datepicker.component';

type Screen = 'home' | 'ayuda' | 'contacto' | 'comprobantes' | 'datos' | 'pago' | 'comprobante';
type Modal = null | 'concepto' | 'salir' | 'info' | 'provincia' | 'vep' | 'qr' | 'entidades' | 'pendiente';
interface Fila { id: number; fecha: string; receptora: string; ordenante: string; concepto: string; importe: number; estado: 'Generado' | 'Pagado' | 'Confirmado' | 'Expirado'; medio: 'QR' | 'VEP' }
interface Periodo { mes: string; anio: string; numero: string; fecha: string }

const CUIT_CLAVE = '27222223331';
const VACIO = { cuit: '', obligado: '', telefono: '', correo: '', receptora: '', ordenante: '' };

@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [DialogFocusDirective, CommonModule, DsButtonComponent, DsInputComponent, DsCheckboxComponent, PrSelectComponent, PrDatepickerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly screen = signal<Screen>('home');
  // Ingreso con clave fiscal: la persona queda identificada (CUIT simulado) y empieza en "Mis comprobantes".
  readonly conClave = signal(false);
  readonly cuitClave = '27-22222333-1';
  avisoListado = true;
  // Ayuda y Contacto se pueden abrir desde cualquier pantalla; "previa" permite volver sin perder lo cargado.
  previa: Screen = 'home';
  esFlujo(): boolean { return ['datos', 'pago', 'comprobante'].includes(this.screen()); }
  enSesion(): boolean { const s = this.screen(); return s === 'comprobantes' || this.esFlujo() || ((s === 'ayuda' || s === 'contacto') && this.previa !== 'home'); }
  etiquetaPrevia(): string { return this.previa === 'home' ? 'Inicio' : this.previa === 'comprobantes' ? 'Mis Comprobantes' : 'Generar Comprobante'; }
  abrirInfo(destino: 'ayuda' | 'contacto'): void {
    if (this.screen() !== 'ayuda' && this.screen() !== 'contacto') { this.previa = this.screen(); }
    const prev = this.previa; this.go(destino); this.previa = prev;
    if (destino === 'ayuda') { this.modulo = ''; this.busqueda = ''; this.abierta = ''; }
    if (destino === 'contacto') { this.enviado = false; this.cIntento = false; }
  }
  volver(): void { const p = this.previa; this.screen.set(p); window.scrollTo(0, 0); }
  // ---- Ayuda ----
  modulos = [
    { id: 'intro', titulo: 'Introducción a eRecauda', desc: 'Qué es eRecauda y quiénes pueden usarlo' },
    { id: 'pasos', titulo: 'Primeros Pasos', desc: 'Cómo ingresar y qué datos necesitás' },
    { id: 'generar', titulo: 'Generar Comprobante de pago', desc: 'Cómo completar el formulario' },
    { id: 'pagar', titulo: 'Pagar Comprobante Generado', desc: 'Dónde y cómo pagar el comprobante' },
    { id: 'problemas', titulo: 'Solución de Problemas', desc: 'Qué hacer si algo no funciona' },
  ];
  // Las preguntas "¿Qué es…?" y "¿Para qué sirve…?" salen de Figma; el resto de las preguntas y todas las respuestas son de ejemplo.
  preguntas = [
    { m: 'intro', q: '¿Qué es eRecauda?', a: 'Es el sistema con el que los organismos de la Administración Pública Nacional reciben pagos de contribuyentes y usuarios.' },
    { m: 'intro', q: '¿Para qué sirve eRecauda?', a: 'Sirve para generar un comprobante de pago (QR o boleta) y abonarlo por los medios habilitados.' },
    { m: 'intro', q: '¿Quiénes pueden usar eRecauda?', a: 'Cualquier persona o entidad con una obligación de pago hacia un organismo adherido.' },
    { m: 'pasos', q: '¿Necesito clave fiscal para ingresar?', a: 'No. Podés ingresar sin clave, pero con clave fiscal ves el historial de tus comprobantes y podés copiarlos.' },
    { m: 'pasos', q: '¿Qué datos necesito tener a mano?', a: 'El CUIT, CUIL, CDI o DNI del contribuyente, un teléfono, un correo, el organismo receptor y el concepto a pagar.' },
    { m: 'generar', q: '¿Qué es el contribuyente y qué es el obligado?', a: 'El contribuyente es quien debe el pago; el obligado es la persona que usa el sistema para generarlo.' },
    { m: 'generar', q: '¿Puedo cargar más de un concepto?', a: 'En esta versión se carga un concepto por comprobante.' },
    { m: 'pagar', q: '¿Cómo pago un QR?', a: 'Desde la billetera electrónica de una entidad habilitada, escaneando el código QR del comprobante.' },
    { m: 'pagar', q: '¿Hasta cuándo puedo pagar?', a: 'Hasta la fecha de expiración que figura en el comprobante.' },
    { m: 'problemas', q: 'No me deja continuar, ¿qué reviso?', a: 'Revisá los campos marcados en rojo y que hayas agregado un concepto a pagar.' },
    { m: 'problemas', q: '¿Cómo consulto algo que no encuentro acá?', a: 'Escribinos desde Contacto y adjuntá el comprobante generado.' },
  ];
  modulo = ''; busqueda = ''; abierta = '';
  preguntasVisibles() {
    const t = this.busqueda.trim().toLowerCase();
    return this.preguntas.filter(x => t ? (x.q + ' ' + x.a).toLowerCase().includes(t) : x.m === this.modulo);
  }
  tituloModulo(id: string): string { return this.modulos.find(m => m.id === id)?.titulo ?? ''; }
  alternar(q: string): void { this.abierta = this.abierta === q ? '' : q; }
  // ---- Contacto ----
  c = { nombre: '', correo: '', correo2: '', telefono: '', concepto: '', numero: '', motivo: '' };
  cArchivos: string[] = []; cArchivoError = ''; cRobot = false; cIntento = false; enviado = false; versionContacto = 0;
  cCorreoOk(): boolean { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.c.correo); }
  cCorreo2Ok(): boolean { return !!this.c.correo2 && this.c.correo2.trim().toLowerCase() === this.c.correo.trim().toLowerCase(); }
  cCompleto(): boolean { return !!this.c.nombre.trim() && this.cCorreoOk() && this.cCorreo2Ok() && !!this.c.motivo.trim() && this.cRobot; }
  cEstado(ok: boolean, v: string): 'default' | 'error' { return !ok && (this.cIntento || v.length > 0) ? 'error' : 'default'; }
  cAdjuntar(files: FileList | null): void {
    this.cArchivoError = '';
    Array.from(files ?? []).forEach(f => {
      if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) { this.cArchivoError = `“${f.name}” no es un PDF.`; }
      else if (f.size > 10 * 1024 * 1024) { this.cArchivoError = `“${f.name}” supera los 10 MB.`; }
      else { this.cArchivos = [...this.cArchivos, f.name]; }
    });
  }
  enviar(): void {
    this.cIntento = true;
    if (!this.cCompleto()) { setTimeout(() => document.querySelector<HTMLElement>('#form-contacto [data-state="Error"], #form-contacto [aria-invalid="true"], #form-contacto .support--error')?.scrollIntoView({ block: 'center' })); return; }
    this.c = { nombre: '', correo: '', correo2: '', telefono: '', concepto: '', numero: '', motivo: '' };
    this.cArchivos = []; this.cRobot = false; this.cIntento = false; this.enviado = true; this.versionContacto++;
    window.scrollTo(0, 0);
    setTimeout(() => document.getElementById('aviso-enviado')?.focus());
  }
  readonly estados = ['Generado', 'Pagado', 'Confirmado', 'Expirado'] as const;
  // Datos ficticios; el listado real vendría del servicio.
  filas: Fila[] = Array.from({ length: 23 }, (_, i) => ({
    id: i + 1,
    fecha: `${String(10 + (i % 18)).padStart(2, '0')}/02/2026`,
    receptora: i % 3 === 2 ? '305 - Jefatura de Gabinete de Ministros' : '205 - Agencia de Administración de Bienes del Estado',
    ordenante: i % 4 === 3 ? '310 - Ministerio de Salud' : '205 - Agencia de Administración de Bienes del Estado',
    concepto: i % 2 ? 'TASAS Y VARIOS' : 'INGRESOS VARIOS',
    importe: 1500 + (i % 5) * 500,
    estado: this.estados[i % 4],
    medio: i % 2 ? 'VEP' : 'QR',
  }));
  fil = { receptora: '', ordenante: '', desde: '', hasta: '', inicio: '', fin: '', qr: false, vep: false };
  filtro = { ...this.fil };
  seleccion = new Set<number>();
  pagina = 0;
  porPagina = 10;
  mensajeListado = '';
  versionFiltros = 0;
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

  private num(v: string): number | null { const n = Number(v.replace(/\./g, '').replace(',', '.')); return v.trim() && !isNaN(n) ? n : null; }
  private fecha(v: string): number | null {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : null;
  }
  filasFiltradas(): Fila[] {
    const f = this.filtro, d = this.num(f.desde), h = this.num(f.hasta), i = this.fecha(f.inicio), fin = this.fecha(f.fin);
    return this.filas.filter(r => {
      const t = this.fecha(r.fecha)!;
      return (!f.receptora || r.receptora === f.receptora) && (!f.ordenante || r.ordenante === f.ordenante)
        && (d === null || r.importe >= d) && (h === null || r.importe <= h)
        && (i === null || t >= i) && (fin === null || t <= fin)
        && ((!f.qr && !f.vep) || (f.qr && r.medio === 'QR') || (f.vep && r.medio === 'VEP'));
    });
  }
  filasPagina(): Fila[] { const a = this.filasFiltradas(); return a.slice(this.pagina * this.porPagina, (this.pagina + 1) * this.porPagina); }
  totalPaginas(): number { return Math.max(1, Math.ceil(this.filasFiltradas().length / this.porPagina)); }
  rango(): string { const n = this.filasFiltradas().length; return n ? `${this.pagina * this.porPagina + 1} - ${Math.min(n, (this.pagina + 1) * this.porPagina)} de ${n}` : '0 de 0'; }
  irPagina(p: number): void { this.pagina = Math.min(Math.max(0, p), this.totalPaginas() - 1); }
  filtrar(): void { this.filtro = { ...this.fil }; this.pagina = 0; this.seleccion.clear(); this.mensajeListado = `${this.filasFiltradas().length} comprobantes encontrados.`; }
  limpiar(): void {
    this.fil = { receptora: '', ordenante: '', desde: '', hasta: '', inicio: '', fin: '', qr: false, vep: false };
    this.versionFiltros++; this.filtrar();
  }
  trackFila(_: number, r: Fila): number { return r.id; }
  tildar(id: number, v: boolean): void { v ? this.seleccion.add(id) : this.seleccion.delete(id); }
  todosPagina(): boolean { const p = this.filasPagina(); return p.length > 0 && p.every(r => this.seleccion.has(r.id)); }
  algunoPagina(): boolean { return !this.todosPagina() && this.filasPagina().some(r => this.seleccion.has(r.id)); }
  tildarTodos(v: boolean): void { this.filasPagina().forEach(r => v ? this.seleccion.add(r.id) : this.seleccion.delete(r.id)); }
  importeFila(n: number): string { return '$' + n.toLocaleString('es-AR', { minimumFractionDigits: 2 }); }
  descargarFila(r: Fila): void { this.mensajeListado = `La descarga del comprobante del ${r.fecha} no está incluida en el prototipo.`; }
  descargarSeleccion(): void { this.mensajeListado = `La descarga de ${this.seleccion.size} comprobantes no está incluida en el prototipo.`; }
  // "Copiar": empieza un comprobante nuevo con los datos del elegido.
  copiar(r: Fila): void {
    this.reset('datos');
    this.form.receptora = r.receptora; this.form.ordenante = r.ordenante;
    this.conceptoSel = r.concepto; this.conceptoGrupo = r.concepto === 'TASAS Y VARIOS' ? 'MULTAS Y PENALIDADES' : 'INGRESOS VARIOS';
    this.importe = String(r.importe); this.concepto = true;
    this.version++;
  }
  entrarConClave(): void { this.conClave.set(true); this.go('comprobantes'); this.mensajeListado = ''; }
  salir(): void { this.conClave.set(false); this.reset('home'); }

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
    if (this.conClave()) { this.form.obligado = CUIT_CLAVE; }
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
