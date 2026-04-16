import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <span class="brand">🔌 ERP Integration Bot</span>
      <div class="nav-links">
        <a routerLink="/setup"   routerLinkActive="active">1 · Setup</a>
        <a routerLink="/mapping" routerLinkActive="active">2 · Mapping</a>
        <a routerLink="/codegen" routerLinkActive="active">3 · Generate</a>
      </div>
    </nav>
    <main class="app-main">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: .75rem 2rem; background: #1e1e2e; color: #cdd6f4;
      position: sticky; top: 0; z-index: 100;
    }
    .brand { font-weight: 700; font-size: 1rem; letter-spacing: .5px; }
    .nav-links a {
      color: #a6adc8; text-decoration: none;
      margin-left: 1.5rem; font-size: .88rem; padding-bottom: 2px;
    }
    .nav-links a.active { color: #cba6f7; border-bottom: 2px solid #cba6f7; }
    .app-main { max-width: 1100px; margin: 0 auto; padding: 1.5rem 2rem; }
  `]
})
export class App {}
