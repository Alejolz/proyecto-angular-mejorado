import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandLogoComponent } from './brand-logo.component';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, BrandLogoComponent],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css', './home-page.sections.css', './home-page.bridge.css'],
})
export class HomePageComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (
        !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.1 },
      );
      this.host.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight)
          element.classList.add('reveal-ready');
        observer.observe(element);
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
