import {computed, inject, Injectable, Signal, signal, WritableSignal} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {UserModel} from '../models/user.model';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import {environment} from '../data/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = environment.apiBaseUrl;

  currentUser: WritableSignal<UserModel | null> = signal<UserModel | null>(null);

  isAuthenticated: Signal<boolean> = computed(() => this.currentUser() !== null);

  constructor() {
    this.checkSession().subscribe();
  }

  checkSession(): Observable<boolean> {
    return this.http.get<{ user: UserModel | null }>(`${this.API_URL}/auth/me`, { withCredentials: true }).pipe(
      tap((response) => {
        if (response.user) {
          this.currentUser.set(response.user);
        }
      }),
      map(response => !!response.user),
      catchError(() => {
        this.currentUser.set(null);
        return of(false);
      })
    );
  }

  register(user: UserModel): Observable<boolean> {
    return this.http.post(`${this.API_URL}/auth/register`, user).pipe(
      map(() => true),
      catchError((error) => {
        console.error('Registration failed', error);
        return of(false);
      })
    );
  }

  login(credentials: Partial<UserModel>): Observable<boolean> {
    return this.http.post<{ message: string; user: UserModel }>(`${this.API_URL}/auth/login`, credentials, { withCredentials: true }).pipe(
      tap((response) => {
        this.currentUser.set(response.user);
      }),
      map(() => true),
      catchError((error) => {
        console.error('Login failed', error);
        return of(false);
      })
    );
  }

  logout() {
    this.http.post(`${this.API_URL}/auth/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        this.currentUser.set(null);
      },
      error: () => {
        this.currentUser.set(null);
      }
    });
  }
}
