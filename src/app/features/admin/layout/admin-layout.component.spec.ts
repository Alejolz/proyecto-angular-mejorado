import { BreakpointObserver } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { AdminLayoutComponent } from './admin-layout.component';

describe('AdminLayoutComponent mobile navigation', () => {
  const viewport = new BehaviorSubject({ matches: true, breakpoints: {} });
  beforeEach(() => {
    viewport.next({ matches: true, breakpoints: {} });
    TestBed.configureTestingModule({
      imports: [AdminLayoutComponent],
      providers: [
        provideRouter([]),
        { provide: BreakpointObserver, useValue: { observe: () => viewport } },
      ],
    });
  });

  it('opens a labelled dialog and restores scrolling when closed with Escape', async () => {
    const fixture = TestBed.createComponent(AdminLayoutComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.sidebar')).toBeNull();
    page.querySelector<HTMLButtonElement>('.mobile-menu-button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('[role="dialog"]')?.getAttribute('aria-modal')).toBe('true');
    expect(page.querySelector('.workspace')?.hasAttribute('inert')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    page.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('.sidebar')).toBeNull();
    expect(page.querySelector('.workspace')?.hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it('unlocks the workspace when switching to desktop and cleans up on destroy', async () => {
    const fixture = TestBed.createComponent(AdminLayoutComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.mobile-menu-button')!.click();
    await fixture.whenStable();
    viewport.next({ matches: false, breakpoints: {} });
    await fixture.whenStable();
    expect(page.querySelector('[role="dialog"]')).toBeNull();
    expect(page.querySelector('.sidebar')).not.toBeNull();
    expect(page.querySelector('.workspace')?.hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
    viewport.next({ matches: true, breakpoints: {} });
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.mobile-menu-button')!.click();
    await fixture.whenStable();
    fixture.destroy();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
