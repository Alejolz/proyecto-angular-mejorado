import { BrandLogoComponent } from './brand-logo.component';
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-website-layout',
  imports: [BrandLogoComponent, RouterLink, RouterOutlet],
  templateUrl: './website-layout.component.html',
  styleUrl: './website-layout.component.css',
})
export class WebsiteLayoutComponent {
  readonly year = new Date().getFullYear();
}
