import {ChangeDetectionStrategy, Component, inject, signal, Signal} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {AuthService} from '../../services/auth-service';
import { UserModel } from '../../models/user.model';
import {SearchInputComponent} from '../search-input/search-input.component';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    SearchInputComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  private readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);
  isAuthenticated: Signal<boolean> = this.authService.isAuthenticated;
  currentUser: Signal<UserModel | null> = this.authService.currentUser.asReadonly();

  isHomePage: Signal<boolean> = signal<boolean>(this.router.url.includes('home'))

  logout() {
    this.authService.logout()
    window.location.reload();
  }
}
