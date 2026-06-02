import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-vet-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <!-- Navbar superior elegante -->
      <nav class="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <!-- Logo izquierda -->
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
                <span class="text-white text-sm font-bold">V</span>
              </div>
              <span class="text-lg font-semibold text-slate-800">VetCita <span class="text-slate-400">| Veterinario</span></span>
            </div>

            <!-- Nombre completo del veterinario centrado -->
            <div class="absolute left-1/2 transform -translate-x-1/2">
              <ng-container *ngIf="vetFullName">
                <span class="text-xl font-semibold text-slate-700">{{ vetFullName }}</span>
              </ng-container>
            </div>

            <!-- Botón cerrar sesión derecha -->
            <button (click)="logout()" class="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        </div>
      </nav>

      <!-- Contenido principal -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class VetLayoutComponent implements OnInit {
  vetFullName: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Obtener el nombre completo del veterinario desde localStorage
    const userData = this.authService.getStoredUser();
    if (userData) {
      if (userData.name && userData.lastName) {
        this.vetFullName = `${userData.name} ${userData.lastName}`;
      } else if (userData.name) {
        this.vetFullName = userData.name;
      } else if (userData.lastName) {
        this.vetFullName = userData.lastName;
      }
    }
    
    // Si no hay datos en localStorage, intentar desde el token
    if (!this.vetFullName) {
      const token = this.authService.getToken();
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          if (payload.firstName && payload.lastName) {
            this.vetFullName = `${payload.firstName} ${payload.lastName}`;
          } else if (payload.firstName) {
            this.vetFullName = payload.firstName;
          } else if (payload.name) {
            this.vetFullName = payload.name;
          }
        } catch (e) {
          console.error('Error decodificando token', e);
        }
      }
    }
    
    // Fallback: si no hay nombre, mostrar "Veterinario"
    if (!this.vetFullName) {
      this.vetFullName = 'Veterinario';
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}