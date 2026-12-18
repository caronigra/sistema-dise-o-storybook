import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

let nextId = 0;

export interface PrGroup { label: string; items: string[] }
interface Row { group?: string; gid?: string; opts: { text: string; idx: number }[] }

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Select local del prototipo. Replica "20. Select" (opciones simples) y "Tree" (opciones agrupadas)
 * del sistema de diseño (Figma QiyZVheWsrCupfVa8woxdI). No existe todavía en la librería ds-ui.
 * - Sin `searchable`: patrón ARIA "select-only combobox" (botón + listbox).
 * - Con `searchable`: combobox editable; al tipear filtra por las primeras letras o números de
 *   cualquier palabra de la opción ("31" encuentra "310 - Ministerio de Salud").
 */
@Component({
  selector: 'pr-select',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sel" [class.sel--disabled]="disabled" [class.sel--open]="open" [class.sel--error]="error" [class.sel--filled]="!!value || !!query">
      <ng-container *ngIf="!searchable; else buscador">
        <button type="button" class="sel__field" role="combobox" [disabled]="disabled"
          [id]="uid" [attr.aria-expanded]="open" aria-haspopup="listbox" [attr.aria-controls]="uid + '-list'"
          [attr.aria-labelledby]="uid + '-label ' + uid" [attr.aria-describedby]="describedBy || null"
          [attr.aria-required]="required" [attr.aria-invalid]="error"
          [attr.aria-activedescendant]="open && active >= 0 ? uid + '-opt-' + active : null"
          (click)="toggle()" (keydown)="onKey($event)" (blur)="onBlur()">
          <span class="sel__value">{{ value }}</span>
        </button>
      </ng-container>
      <ng-template #buscador>
        <input #input type="text" class="sel__field sel__input" role="combobox" autocomplete="off" spellcheck="false"
          [id]="uid" [attr.aria-expanded]="open" aria-autocomplete="list" [attr.aria-controls]="uid + '-list'"
          [attr.aria-labelledby]="uid + '-label'" [attr.aria-describedby]="describedBy || null"
          [attr.aria-required]="required" [attr.aria-invalid]="error"
          [attr.aria-activedescendant]="open && active >= 0 ? uid + '-opt-' + active : null"
          [value]="open ? query : value"
          (focus)="onFocus()" (click)="show()" (input)="onInput($any($event.target).value)" (keydown)="onKey($event)" (blur)="onBlur()">
      </ng-template>
      <span class="sel__label" [id]="uid + '-label'">{{ label }}</span>
      <svg class="sel__caret" viewBox="0 0 24 24" aria-hidden="true" focusable="false" (mousedown)="$event.preventDefault()" (click)="toggleFromCaret()"><path d="M7 10l5 5 5-5z"/></svg>

      <div class="sel__panel" *ngIf="open" (mousedown)="$event.preventDefault()">
        <ul role="listbox" [id]="uid + '-list'" [attr.aria-labelledby]="uid + '-label'" *ngIf="count > 0">
          <ng-container *ngFor="let r of rows">
            <li *ngIf="r.group" role="presentation" class="sel__group-label" [id]="r.gid">{{ r.group }}</li>
            <li *ngFor="let o of r.opts" role="option" [id]="uid + '-opt-' + o.idx" class="sel__opt" [class.sel__opt--indent]="!!r.group"
              [class.sel__opt--active]="o.idx === active" [class.sel__opt--selected]="o.text === value" [attr.aria-selected]="o.text === value"
              (click)="choose(o.text)" (mousemove)="active = o.idx">{{ o.text }}</li>
          </ng-container>
        </ul>
        <p class="sel__empty" *ngIf="count === 0">No se encontraron resultados</p>
      </div>
      <span class="sr" role="status" aria-live="polite">{{ open && searchable && query ? (count === 0 ? 'No se encontraron resultados' : count + (count === 1 ? ' resultado' : ' resultados')) : '' }}</span>
    </div>
  `,
})
export class PrSelectComponent {
  @Input() label = '';
  @Input() options: string[] = [];
  @Input() groups: PrGroup[] = [];
  @Input() value = '';
  @Input() error = false;
  @Input() required = true;
  @Input() searchable = false;
  /** Solo lectura: se ve como el select deshabilitado del sistema y no abre el panel. */
  @Input() disabled = false;
  @Input() describedBy = '';
  @Output() readonly valueChange = new EventEmitter<string>();
  @Output() readonly groupChange = new EventEmitter<string>();
  @ViewChild('input') inputEl?: ElementRef<HTMLInputElement>;

  readonly uid = 'pr-select-' + nextId++;
  open = false;
  active = -1;
  query = '';
  rows: Row[] = [];
  count = 0;
  private flat: string[] = [];
  private typed = '';
  private typedAt = 0;
  private host = inject(ElementRef<HTMLElement>);

  private build(): void {
    const q = norm(this.query.trim()).split(/\s+/).filter(Boolean);
    const match = (t: string) => {
      const words = norm(t).split(/[^a-z0-9]+/).filter(Boolean);
      return q.every(tok => words.some(w => w.startsWith(tok)));
    };
    const src: PrGroup[] = this.groups.length ? this.groups : [{ label: '', items: this.options }];
    this.rows = []; this.flat = [];
    src.forEach((g, gi) => {
      const items = g.items.filter(t => !this.searchable || !q.length || match(t));
      if (!items.length) { return; }
      this.rows.push({ group: g.label || undefined, gid: this.uid + '-g' + gi, opts: items.map(text => ({ text, idx: this.flat.push(text) - 1 })) });
    });
    this.count = this.flat.length;
  }

  show(): void {
    if (this.open) { return; }
    this.open = true; this.query = '';
    this.build();
    const i = this.flat.indexOf(this.value);
    this.active = i >= 0 ? i : 0;
    setTimeout(() => this.scrollToActive());
  }
  private close(): void { this.open = false; this.query = ''; }
  toggle(): void { this.open ? this.close() : this.show(); }
  toggleFromCaret(): void {
    if (this.searchable) { this.inputEl?.nativeElement.focus(); }
    else { (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.sel__field')?.focus(); }
    this.toggle();
  }
  onFocus(): void { /* se abre al hacer clic o al tipear */ }
  onInput(v: string): void {
    if (!this.open) { this.open = true; }
    this.query = v; this.build(); this.active = this.count ? 0 : -1;
    setTimeout(() => this.scrollToActive());
  }

  choose(o: string): void {
    this.value = o;
    const g = this.groups.find(x => x.items.includes(o));
    this.valueChange.emit(o);
    if (g) { this.groupChange.emit(g.label); }
    this.close();
  }

  onBlur(): void { this.close(); }

  @HostListener('document:click', ['$event'])
  outside(e: Event): void {
    if (this.open && !this.host.nativeElement.contains(e.target)) { this.close(); }
  }

  onKey(e: KeyboardEvent): void {
    const last = this.count - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this.open) { this.show(); } else { this.active = Math.min(this.active + 1, last); this.scrollToActive(); }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this.open) { this.show(); } else { this.active = Math.max(this.active - 1, 0); this.scrollToActive(); }
        break;
      case 'Home': if (this.open && !this.searchable) { e.preventDefault(); this.active = 0; this.scrollToActive(); } break;
      case 'End': if (this.open && !this.searchable) { e.preventDefault(); this.active = last; this.scrollToActive(); } break;
      case 'Enter':
        if (this.open && this.active >= 0) { e.preventDefault(); this.choose(this.flat[this.active]); }
        else if (!this.open) { e.preventDefault(); this.show(); }
        break;
      case ' ':
        if (!this.searchable) { e.preventDefault(); if (this.open && this.active >= 0) { this.choose(this.flat[this.active]); } else { this.show(); } }
        break;
      case 'Escape': if (this.open) { e.preventDefault(); e.stopPropagation(); this.close(); } break;
      case 'Tab': if (this.open && !this.searchable && this.active >= 0) { this.choose(this.flat[this.active]); } break;
      default:
        if (!this.searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          this.typed = (now - this.typedAt > 700 ? '' : this.typed) + e.key.toLowerCase();
          this.typedAt = now;
          if (!this.open) { this.show(); }
          const i = this.flat.findIndex(o => o.toLowerCase().startsWith(this.typed));
          if (i >= 0) { this.active = i; this.scrollToActive(); }
        }
    }
  }

  private scrollToActive(): void {
    (this.host.nativeElement as HTMLElement).querySelector('#' + this.uid + '-opt-' + this.active)?.scrollIntoView({ block: 'nearest' });
  }
}
