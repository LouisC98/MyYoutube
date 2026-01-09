import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  registerForm: FormGroup = new FormGroup({
    username: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  register(): void {
    if (this.registerForm.valid) {
      console.log('Registering...', this.registerForm.value);
      if (this.authService.register(this.registerForm.value)) {
        this.router.navigate(['/login']);
      } else {
        alert('Ce nom d\'utilisateur ou cet email est déjà utilisé.');
      }
    }
  }
}
