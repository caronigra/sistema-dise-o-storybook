import { AfterViewInit, Directive, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';

/** Mete el foco en el modal, lo mantiene adentro y lo devuelve al cerrar. */
@Directive({ selector: '[appDialogFocus]', standalone: true })
export class DialogFocusDirective implements AfterViewInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private static opener: HTMLElement | null = null;

  constructor() {
    const a = document.activeElement as HTMLElement | null;
    if (a && a !== document.body && !a.closest('.dialog')) DialogFocusDirective.opener = a;
  }

  ngAfterViewInit(): void {
    this.el.tabIndex = -1;
    this.el.focus();
  }

  @HostListener('keydown', ['$event'])
  atrapar(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;
    const items = Array.from(
      this.el.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')
    ).filter(i => !i.hasAttribute('disabled') && i.getClientRects().length > 0);
    if (!items.length) { event.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === this.el)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
  }

  ngOnDestroy(): void {
    setTimeout(() => {
      const o = DialogFocusDirective.opener;
      if (!document.querySelector('.dialog') && o?.isConnected) o.focus();
    });
  }
}
