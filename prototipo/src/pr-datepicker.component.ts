import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

let nextDp = 0;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

interface Celda { fecha: Date; fuera: boolean; }

/** Campo de fecha con calendario (local del prototipo: el sistema de diseño define Calendario en Figma pero no está en la librería). */
@Component({
  selector: 'pr-datepicker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dp" [class.dp--error]="!!error" [class.dp--open]="open">
      <div class="dp__field">
        <input class="dp__input" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/aaaa"
          [id]="uid" [value]="value" [attr.aria-invalid]="error ? 'true' : null" [attr.aria-describedby]="uid + '-help'"
          (input)="onInput($event)" (blur)="validar()">
        <label class="dp__label" [for]="uid">{{ label }}</label>
        <button type="button" class="dp__btn" #btn [attr.aria-label]="'Elegir ' + label.toLowerCase() + ' en el calendario'"
          aria-haspopup="dialog" [attr.aria-expanded]="open" (click)="alternar()">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zM7 12h5v5H7z"/></svg>
        </button>
        <div *ngIf="open" class="dp__panel" role="dialog" aria-modal="false" [attr.aria-label]="'Calendario, ' + mesTitulo()" (keydown)="onKey($event)">
          <div class="dp__head">
            <button type="button" class="dp__nav" aria-label="Mes anterior" (click)="mover(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg></button>
            <span class="dp__title" aria-live="polite">{{ mesTitulo() }}</span>
            <button type="button" class="dp__nav" aria-label="Mes siguiente" (click)="mover(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg></button>
          </div>
          <table class="dp__grid" role="grid" [attr.aria-label]="mesTitulo()">
            <thead><tr><th *ngFor="let d of cabecera" scope="col" [attr.abbr]="d.largo"><span aria-hidden="true">{{ d.corto }}</span><span class="sr">{{ d.largo }}</span></th></tr></thead>
            <tbody>
              <tr *ngFor="let sem of semanas(); trackBy: porIndice">
                <td *ngFor="let c of sem; trackBy: porCelda" role="gridcell" [attr.aria-selected]="igual(c.fecha, elegida()) ? 'true' : 'false'">
                  <button type="button" class="dp__day" [class.dp__day--out]="c.fuera" [class.dp__day--today]="igual(c.fecha, hoy)" [class.dp__day--sel]="igual(c.fecha, elegida())"
                    [attr.tabindex]="igual(c.fecha, foco) ? 0 : -1" [attr.data-d]="clave(c.fecha)" [attr.aria-label]="etiqueta(c.fecha)"
                    [attr.aria-current]="igual(c.fecha, hoy) ? 'date' : null" (click)="elegir(c.fecha)">{{ c.fecha.getDate() }}</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="dp__foot"><button type="button" class="dp__today" (click)="elegir(hoy)">Hoy</button></div>
        </div>
      </div>
      <p class="support" [class.support--error]="!!error" [id]="uid + '-help'">{{ error || ayuda }}</p>
    </div>
  `,
})
export class PrDatepickerComponent {
  @Input() label = 'Fecha';
  @Input() value = '';
  @Input() ayuda = '';
  @Output() valueChange = new EventEmitter<string>();

  @ViewChild('btn') btn!: ElementRef<HTMLButtonElement>;
  private host = inject(ElementRef);
  uid = 'dp-' + ++nextDp;
  open = false;
  error = '';
  hoy = this.soloFecha(new Date());
  foco = this.hoy;
  mes = new Date(this.hoy.getFullYear(), this.hoy.getMonth(), 1);
  cabecera = DIAS.map(d => ({ largo: d, corto: d.slice(0, 2).replace(/^./, c => c.toUpperCase()) }));

  private soloFecha(d: Date): Date { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  porIndice = (i: number): number => i;
  porCelda = (_: number, c: Celda): string => this.clave(c.fecha);
  clave(d: Date): string { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  igual(a: Date | null, b: Date | null): boolean { return !!a && !!b && a.getTime() === b.getTime(); }
  etiqueta(d: Date): string { return `${DIAS[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; }
  mesTitulo(): string { return `${MESES[this.mes.getMonth()]} de ${this.mes.getFullYear()}`; }

  parse(texto: string): Date | null {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null;
  }
  formato(d: Date): string { return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; }
  elegida(): Date | null { return this.parse(this.value); }

  semanas(): Celda[][] {
    const primero = new Date(this.mes.getFullYear(), this.mes.getMonth(), 1);
    const inicio = new Date(primero); inicio.setDate(1 - ((primero.getDay() + 6) % 7));
    const out: Celda[][] = [];
    for (let s = 0; s < 6; s++) {
      const fila: Celda[] = [];
      for (let i = 0; i < 7; i++) {
        const f = new Date(inicio); f.setDate(inicio.getDate() + s * 7 + i);
        fila.push({ fecha: f, fuera: f.getMonth() !== this.mes.getMonth() });
      }
      if (s === 5 && fila.every(c => c.fuera)) break;
      out.push(fila);
    }
    return out;
  }

  onInput(e: Event): void {
    const el = e.target as HTMLInputElement;
    const dig = el.value.replace(/\D/g, '').slice(0, 8);
    const v = [dig.slice(0, 2), dig.slice(2, 4), dig.slice(4)].filter(x => x).join('/');
    el.value = v; this.value = v; this.error = ''; this.valueChange.emit(v);
  }
  validar(): void {
    this.error = this.value && !this.parse(this.value) ? 'Ingresá una fecha válida con el formato dd/mm/aaaa' : '';
  }

  alternar(): void { this.open ? this.cerrar(true) : this.abrir(); }
  abrir(): void {
    const base = this.elegida() ?? this.hoy;
    this.foco = base; this.mes = new Date(base.getFullYear(), base.getMonth(), 1); this.open = true; this.error = '';
    setTimeout(() => this.enfocarDia(), 0);
  }
  cerrar(devolverFoco: boolean): void {
    this.open = false;
    if (devolverFoco) setTimeout(() => this.btn?.nativeElement.focus(), 0);
  }
  mover(meses: number): void {
    this.mes = new Date(this.mes.getFullYear(), this.mes.getMonth() + meses, 1);
    this.foco = new Date(this.mes.getFullYear(), this.mes.getMonth(), Math.min(this.foco.getDate(), 28));
  }
  elegir(f: Date): void {
    this.value = this.formato(f); this.error = ''; this.valueChange.emit(this.value); this.cerrar(true);
  }
  private enfocarDia(): void {
    (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-d="${this.clave(this.foco)}"]`)?.focus();
  }
  onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.cerrar(true); return; }
    const t = e.target as HTMLElement;
    if (!t.classList.contains('dp__day')) return;
    const f = new Date(this.foco);
    switch (e.key) {
      case 'ArrowLeft': f.setDate(f.getDate() - 1); break;
      case 'ArrowRight': f.setDate(f.getDate() + 1); break;
      case 'ArrowUp': f.setDate(f.getDate() - 7); break;
      case 'ArrowDown': f.setDate(f.getDate() + 7); break;
      case 'Home': f.setDate(f.getDate() - ((f.getDay() + 6) % 7)); break;
      case 'End': f.setDate(f.getDate() + (6 - ((f.getDay() + 6) % 7))); break;
      case 'PageUp': f.setMonth(f.getMonth() - 1); break;
      case 'PageDown': f.setMonth(f.getMonth() + 1); break;
      default: return;
    }
    e.preventDefault();
    this.foco = f; this.mes = new Date(f.getFullYear(), f.getMonth(), 1);
    setTimeout(() => this.enfocarDia(), 0);
  }
  @HostListener('keydown.escape') esc(): void { if (this.open) this.cerrar(true); }
  @HostListener('document:click', ['$event']) fuera(e: Event): void {
    if (this.open && !(this.host.nativeElement as HTMLElement).contains(e.target as Node)) this.cerrar(false);
  }
}
