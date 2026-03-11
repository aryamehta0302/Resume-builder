/**
 * Authentication service
 * Handles login, signup, token management, and user state
 */
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, tap, catchError, delay } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { User, AuthResponse, LoginRequest, SignupRequest } from '../models/user.model';
import { StorageService } from './storage.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUser = signal<User | null>(null);
  private readonly loading = signal(false);

  /** Public readonly signals */
  readonly user = this.currentUser.asReadonly();
  readonly isLoading = this.loading.asReadonly();
  readonly isAuthenticated = computed(() => !!this.currentUser());

  constructor(
    private http: HttpClient,
    private router: Router,
    private storage: StorageService,
  ) {
    this.loadUserFromStorage();
  }

  /** Attempt login with email/password */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.loading.set(true);

    // Demo mode: simulate auth for development
    if (!environment.apiUrl || environment.apiUrl.includes('localhost:3000')) {
      return this.simulateAuth(credentials.email, 'User').pipe(
        tap((res) => this.handleAuthSuccess(res)),
      );
    }

    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((err) => {
        this.loading.set(false);
        throw err;
      }),
    );
  }

  /** Register a new user */
  signup(data: SignupRequest): Observable<AuthResponse> {
    this.loading.set(true);

    if (!environment.apiUrl || environment.apiUrl.includes('localhost:3000')) {
      return this.simulateAuth(data.email, data.displayName).pipe(
        tap((res) => this.handleAuthSuccess(res)),
      );
    }

    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/signup`, data).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((err) => {
        this.loading.set(false);
        throw err;
      }),
    );
  }

  /** Logout and clear session */
  logout(): void {
    this.currentUser.set(null);
    this.storage.clearTokens();
    this.storage.saveUser(null);
    this.router.navigate(['/auth/login']);
  }

  /** Check if token is still valid */
  isTokenValid(): boolean {
    const token = this.storage.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  /** Get current auth token */
  getToken(): string | null {
    return this.storage.getToken();
  }

  /** Process successful auth */
  private handleAuthSuccess(response: AuthResponse): void {
    this.currentUser.set(response.user);
    this.storage.saveTokens(response.token, response.refreshToken);
    this.storage.saveUser(response.user);
    this.loading.set(false);
  }

  /** Restore user from localStorage on app init */
  private loadUserFromStorage(): void {
    const user = this.storage.getUser<User>();
    if (user && this.isTokenValid()) {
      this.currentUser.set(user);
    }
  }

  /** Simulate authentication for local development */
  private simulateAuth(email: string, name: string): Observable<AuthResponse> {
    const user: User = {
      id: uuidv4(),
      email,
      displayName: name || email.split('@')[0],
      createdAt: new Date().toISOString(),
      plan: 'free',
      resumeCount: 0,
    };

    // Create a simple mock JWT token
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        displayName: user.displayName,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 86400,
      }),
    );
    const mockToken = `${header}.${payload}.mock-signature`;

    const response: AuthResponse = {
      user,
      token: mockToken,
      refreshToken: uuidv4(),
      expiresIn: 86400,
    };

    return of(response).pipe(delay(800));
  }
}
