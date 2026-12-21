import { Routes } from '@angular/router';

import { Home } from './modules/portfolio/pages/home/home';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  { path: '', component: Home, title: 'Lucas Honório | Desenvolvedor Full Stack' },
  {
    path: 'admin/login',
    loadComponent: () => import('./modules/admin/login/login').then((m) => m.Login),
    title: 'Entrar · Admin',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./modules/admin/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Painel · Admin',
  },
  { path: '**', redirectTo: '' },
];
