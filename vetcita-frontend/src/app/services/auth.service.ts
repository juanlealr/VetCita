import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface AuthResponse {
  token: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  mustChangePassword?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  identificationType: string;
  identificationNumber: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  newPassword: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = 'http://localhost:8080/api/auth';
  private readonly USER_API_URL = 'http://localhost:8080/api/users';
  
  private tokenSubject = new BehaviorSubject<string | null>(this.getToken());
  public token$ = this.tokenSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<any>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ================================
  // LOGIN Y REGISTRO
  // ================================
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, request).pipe(
      tap((response) => {
        if (response.token) {
          this.setToken(response.token);
          const userData = {
            name: response.firstName,
            lastName: response.lastName,
            foto: response.photoUrl
          };
          localStorage.setItem('usuario', JSON.stringify(userData));
          this.currentUserSubject.next(userData);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, request);
  }

  // ================================
  // RECUPERACIÓN DE CONTRASEÑA
  // ================================
  forgotPassword(request: ForgotPasswordRequest): Observable<string> {
    return this.http.post(`${this.API_URL}/forgot-password`, request, {
      responseType: 'text'
    });
  }

  resetPassword(request: ResetPasswordRequest): Observable<string> {
    return this.http.post(`${this.API_URL}/reset-password`, request, {
      responseType: 'text'
    });
  }

  // ================================
  // CAMBIO DE CONTRASEÑA (usuarios autenticados)
  // ================================
  changePassword(request: ChangePasswordRequest): Observable<string> {
    return this.http.post(`${this.USER_API_URL}/me/change-password`, request, {
      responseType: 'text'
    });
  }

  // ================================
  // TOKEN Y ALMACENAMIENTO
  // ================================
  setToken(token: string): void {
    localStorage.setItem('auth_token', token);
    this.tokenSubject.next(token);
  }

  getToken(): string | null {
    const token = localStorage.getItem('auth_token');
    if (token === 'null' || token === 'undefined' || token === '') return null;
    return token;
  }

  getStoredUser(): any {
    const userString = localStorage.getItem('usuario');
    if (!userString) return null;
    try {
      return JSON.parse(userString);
    } catch {
      return null;
    }
  }

  updateStoredUser(updatedData: Partial<{ name: string; lastName: string; foto: string }>): void {
    const currentUser = this.getStoredUser() || {};
    const newUser = { ...currentUser, ...updatedData };
    localStorage.setItem('usuario', JSON.stringify(newUser));
    this.currentUserSubject.next(newUser);
  }

  private decodeTokenPayload(): any | null {
    const token = this.getToken();
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length < 2) return null;

    try {
      let payload = parts[1];
      payload = payload.replace(/-/g, '+').replace(/_/g, '/');
      while (payload.length % 4 !== 0) {
        payload += '=';
      }
      return JSON.parse(atob(payload));
    } catch (e) {
      console.error('Error decodificando token', e);
      return null;
    }
  }

  // ================================
  // OBTENER ROL Y USER ID DESDE TOKEN
  // ================================
  getUserRole(): string | null {
    const decodedPayload = this.decodeTokenPayload();
    if (!decodedPayload) return null;

    const role = decodedPayload.role || decodedPayload.roles?.[0];
    return typeof role === 'string' ? role : null;
  }

  getUserId(): number | null {
    const decodedPayload = this.decodeTokenPayload();
    if (!decodedPayload) return null;
    return typeof decodedPayload.userId === 'number' ? decodedPayload.userId : null;
  }

  // ================================
  // ESTADO DE AUTENTICACIÓN
  // ================================
  isAuthenticated(): boolean {
    const decoded = this.decodeTokenPayload();
    if (!decoded) return false;

    if (decoded.exp) {
      const expDate = new Date(Number(decoded.exp) * 1000);
      return expDate > new Date();
    }

    return true;
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('usuario');
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
  }
}