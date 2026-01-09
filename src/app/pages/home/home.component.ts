import {Component, inject, Signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {AuthService} from '../../services/auth-service';
import {SearchInputComponent} from '../../partials/search-input/search-input.component';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    SearchInputComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly authService = inject(AuthService);
  isAuthenticated: Signal<boolean> = this.authService.isAuthenticated;
}
