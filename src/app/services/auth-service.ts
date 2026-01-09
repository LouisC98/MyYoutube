import {computed, effect, inject, Injectable, Signal, signal, WritableSignal} from '@angular/core';
import { DataService } from './data-service';
import {UserModel} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly dataService = inject(DataService);
  private readonly USERS_KEY = 'users';
  private readonly CURRENT_USER_KEY = 'currentUser';

  currentUser: WritableSignal<UserModel | null> = signal<UserModel | null>(
    this.dataService.getItem<UserModel>(this.CURRENT_USER_KEY, sessionStorage)
  );

  users: WritableSignal<UserModel[] | null> = signal<UserModel[] | null>(
    this.dataService.getItem<UserModel[]>(this.USERS_KEY, localStorage)
  )

  isAuthenticated: Signal<boolean> = computed(() => this.currentUser() !== null);

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (user) {
        this.dataService.setItem(this.CURRENT_USER_KEY, sessionStorage, user);
      } else {
        this.dataService.removeItem(this.CURRENT_USER_KEY, sessionStorage);
      }
    });
  }

  register(user: UserModel): boolean {
    const users = this.dataService.getItem<UserModel[]>(this.USERS_KEY, localStorage) || [];

    // Vérifier si l'utilisateur existe déjà
    const userExists = users.some((u) => u.email === user.email);
    const usernameExists = users.some((u) => u.username === user.username);
    if (userExists || usernameExists) {
      return false;
    }

    users.push(user);
    this.dataService.setItem(this.USERS_KEY, localStorage, users);
    return true;
  }

  login(credentials: Partial<UserModel>): boolean {
    const users = this.dataService.getItem<any[]>(this.USERS_KEY, localStorage) || [];

    const user = users.find((user: UserModel) => user.username === credentials.username);

    if (user && user.password === credentials.password) {
      this.currentUser.set(user);
      return true;
    }
    return false;
  }

  logout() {
    this.currentUser.set(null);
  }
}
