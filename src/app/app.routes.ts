import { Routes } from '@angular/router';
import { isAuthenticated, isGuest } from './guards/auth.guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
    canActivate: [isGuest]
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent),
    canActivate: [isGuest]
  },
  {
    path: 'search',
    loadComponent: () => import('./pages/search/search.component').then((m) => m.SearchComponent),
    canActivate: [isAuthenticated]
  },
  {
    path: 'watch/:id',
    loadComponent: () => import('./pages/watch-video/watch-video.component').then((m) => m.WatchVideoComponent),
    canActivate: [isAuthenticated]
  },
];
