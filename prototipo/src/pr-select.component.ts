import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

let nextId = 0;

/**
 * Select de una sola opción, local del prototipo.
 * Replica "20. Select" del sistema de diseño (Figma QiyZVheWsrCupfVa8woxdI) y sigue el
 * patrón ARIA "select-only combobox". No existe todavía en la librería ds-ui.
 */
@Component({
  selector: 'pr-select',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sel" [class.sel--open]="open" [class.sel--error]="error" [class.sel--filled]="!!value">
      <button type="button" class="sel__field" role="combobox"
        [id]="uid" [attr.aria-expanded]="open" aria-haspopup="listbox" [attr.aria-controls]="uid + '-list'"
        [attr.aria-labelledby]="uid + '-label'" [attr.aria-describedby]="describedBy || null"
        [attr.aria-required]="required" [attr.aria-invalid]="error"
        [attr.aria-activedescendant]="open ? uid + '-opt-' + active : null"
        (click)="toggle()" (keydown)="onKey($event)" (blur)="onBlur()">
        <span class="sel__label" [id]="uid + '-label'">{{ label }}</span>
        <span class="sel__value">{{ value }}</span>
        <svg class="sel__caret" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 10l5 5 5-5z"/></svg>
      </button>
      <ul class="sel__panel" role="listbox" [id]="uid + '-list'" [attr.aria-labelledby]="uid + '-label'" *ngIf="open" (mousedown)="$event.preventDefault()">
        <li *ngFor="let o of options; let i = index" role="option" [id]="uid + '-opt-' + i" class="sel__opt"
          [class.sel__opt--active]="i === active" [class.sel__opt--selected]="o === value" [attr.aria-selected]="o === value"
          (click)="choose(o)" (mousemove)="active = i">{{ o }}</li>
      </ul>
    </div>
  `,
})
export class PrSelectComponent {
  @Input() label = '';
  @Input() options: string[] = [];
  @Input() value = '';
  @Input() error = false;
  @Input() required = true;
  @Input() describedBy = '';
  @Output() readonly valueChange = new EventEmitter<string>();

  readonly uid = 'pr-select-' + nextId++;
  open = false;
  active = 0;
  private typed = '';
  private typedAt = 0;
  private host = inject(ElementRef<HTMLElement>);

  toggle(): void { this.open ? this.close() : this.show(); }

  private show(): void {
    this.open = true;
    const i = this.options.indexOf(this.value);
    this.active = i >= 0 ? i : 0;
    setTimeout(() => this.scrollToActive());
  }

  private close(): void { this.open = false; }

  choose(o: string): void {
    this.value = o;
    this.valueChange.emit(o);
    this.close();
  }

  onBlur(): void { this.close(); }

  @HostListener('document:click', ['$event'])
  outside(e: Event): void {
    if (this.open && !this.host.nativeElement.contains(e.target)) { this.close(); }
  }

  onKey(e: KeyboardEvent): void {
    const last = this.options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this.open) { this.show(); } else { this.active = Math.min(this.active + 1, last); this.scrollToActive(); }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this.open) { this.show(); } else { this.active = Math.max(this.active - 1, 0); this.scrollToActive(); }
        break;
      case 'Home': if (this.open) { e.preventDefault(); this.active = 0; this.scrollToActive(); } break;
      case 'End': if (this.open) { e.preventDefault(); this.active = last; this.scrollToActive(); } break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (this.open) { this.choose(this.options[this.active]); } else { this.show(); }
        break;
      case 'Escape': if (this.open) { e.preventDefault(); e.stopPropagation(); this.close(); } break;
      case 'Tab': if (this.open) { this.choose(this.options[this.active]); } break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          this.typed = (now - this.typedAt > 700 ? '' : this.typed) + e.key.toLowerCase();
          this.typedAt = now;
          const i = this.options.findIndex(o => o.toLowerCase().startsWith(this.typed));
          if (i >= 0) { if (!this.open) { this.show(); } this.active = i; this.scrollToActive(); }
        }
    }
  }

  private scrollToActive(): void {
    const el = (this.host.nativeElement as HTMLElement).querySelector('#' + this.uid + '-opt-' + this.active);
    el?.scrollIntoView({ block: 'nearest' });
  }
}
