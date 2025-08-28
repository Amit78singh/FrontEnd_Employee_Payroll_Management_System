import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, firstValueFrom } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { User, AuthResponse, LoginCredentials, RegisterData } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'user';
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.getToken();
    const userJson = localStorage.getItem(this.USER_KEY);
    
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        this.logout();
      }
    }
  }

  // Robust resolver for employeeId across app
  async resolveEmployeeId(): Promise<number | null> {
    // 1) Try token claim
    const idFromToken = this.getEmployeeId();
    if (idFromToken) return idFromToken;

    // 2) Try cached user
    const user = this.currentUserSubject.value;
    if (user?.employeeId) return user.employeeId;

    // 3) Try backend lookup by email (if available)
    const email = user?.email;
    if (email) {
      try {
        const result = await firstValueFrom(this.http.get<any>(`${environment.apiUrl}/employees?email=${encodeURIComponent(email)}`));
        const found = Array.isArray(result) ? result.find((e: any) => (e.Email ?? e.email) === email) : null;
        const empId = found ? (found.EmployeeId ?? found.employeeId) : null;
        if (empId) {
          // cache it in user
          const updated: User = { ...(user || { email, roles: [], expiresAtUtc: '' }), employeeId: empId };
          localStorage.setItem(this.USER_KEY, JSON.stringify(updated));
          this.currentUserSubject.next(updated);
          return empId;
        }
      } catch (e) {
        console.warn('Employee lookup by email failed:', e);
      }
    }

    return null;
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          this.setAuthData(response);
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        })
      );
  }

  register(data: RegisterData): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/register`, data, { observe: 'response' })
      .pipe(
        // return the body for convenience
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tap(() => {}),
        // map to body
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        catchError(error => {
          // Normalize common error shapes so UI can show meaningful message
          console.error('Registration error:', error);

          let message = 'Registration failed. Please try again.';

          if (error?.error) {
            if (typeof error.error === 'string') {
              message = error.error;
            } else if (error.error.message) {
              message = error.error.message;
            } else if (error.error.errors) {
              // ASP.NET ModelState may return validation errors
              const errs = error.error.errors;
              const firstKey = Object.keys(errs)[0];
              if (firstKey && errs[firstKey]?.length) {
                message = errs[firstKey].join(' ');
              }
            }
          }

          return throwError(() => ({ status: error.status, message }));
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      // Check if token is expired
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationDate = new Date(payload.exp * 1000);
      const now = new Date();
      
      if (expirationDate <= now) {
        this.logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error validating token:', error);
      this.logout();
      return false;
    }
  }

  hasRole(role: string): boolean {
    const currentUser = this.currentUserSubject.value;
    return currentUser?.roles?.includes(role) || false;
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getEmployeeId(): number | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.employeeId ? parseInt(payload.employeeId) : null;
    } catch (error) {
      console.error('Error extracting employee ID from token:', error);
      return null;
    }
  }

  private setAuthData(authResponse: AuthResponse): void {
    // Store token
    localStorage.setItem(this.TOKEN_KEY, authResponse.token);
    
    // Extract employee ID from token
    const employeeId = this.getEmployeeId();
    
    // Create user object
    const user: User = {
      email: authResponse.email,
      roles: authResponse.roles,
      expiresAtUtc: authResponse.expiresAtUtc,
      employeeId: employeeId || undefined
    };
    
    // Store user data
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    
    // Update current user subject
    this.currentUserSubject.next(user);
  }

  refreshUserData(): void {
    // TODO: Implement user data refresh from API if needed
    const userJson = localStorage.getItem(this.USER_KEY);
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error refreshing user data:', error);
      }
    }
  }
}
