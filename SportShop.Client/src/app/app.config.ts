import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { RegisterComponent } from './components/register.component';
import { LoginComponent } from './components/login.component';
import { AppComponent } from './app.component';
import { AuthGuard } from './guards/auth.guard';

const routes = [
  { path: '', component: AppComponent, canActivate: [AuthGuard] }, // ✅ Защищаем главную
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: '' }
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient()
  ]
};