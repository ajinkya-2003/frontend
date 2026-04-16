import { Routes } from '@angular/router';
import { AuthSetup } from './pages/auth-setup/auth-setup';
import { MappingReview } from './pages/mapping-review/mapping-review';
import { CodePreview } from './pages/code-preview/code-preview';

export const routes: Routes = [
  { path: '',        redirectTo: '/setup', pathMatch: 'full' },
  { path: 'setup',   component: AuthSetup },
  { path: 'mapping', component: MappingReview },
  { path: 'codegen', component: CodePreview },
];
