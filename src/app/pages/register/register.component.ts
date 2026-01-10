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
    username: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(20),
      Validators.pattern('^[a-zA-Z0-9_]*$')
    ]),
    password: new FormControl('', [Validators.required]),
  });

  register(): void {
    if (this.registerForm.valid) {
      console.log('Registering...', this.registerForm.value);
      this.authService.register(this.registerForm.value).subscribe((success) => {
        if (success) {
          this.router.navigate(['/login']);
        } else {
          alert("Ce nom d'utilisateur est déjà utilisé ou invalide.");
        }
      });
    }
  }
}
