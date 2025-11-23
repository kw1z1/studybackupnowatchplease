import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>📝 Регистрация</h2>
        
        <form #registerForm="ngForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label>Имя *</label>
            <input type="text" [(ngModel)]="user.firstName" name="firstName" required>
          </div>

          <div class="form-group">
            <label>Фамилия *</label>
            <input type="text" [(ngModel)]="user.lastName" name="lastName" required>
          </div>

          <div class="form-group">
            <label>Email *</label>
            <input type="email" [(ngModel)]="user.email" name="email" required>
          </div>

          <div class="form-group">
            <label>Пароль *</label>
            <input type="password" [(ngModel)]="user.password" name="password" required minlength="3">
            <small>Минимум 3 символа</small>
          </div>

          <div class="form-group">
            <label>Подтвердите пароль *</label>
            <input type="password" [(ngModel)]="user.confirmPassword" name="confirmPassword" required>
          </div>

          @if (error) {
            <div class="error-message">
              ❌ {{ error }}
            </div>
          }

          @if (success) {
            <div class="success-message">
              ✅ {{ success }}
            </div>
          }

          <button type="submit" class="auth-button" [disabled]="isLoading || !registerForm.form.valid">
            {{ isLoading ? '⏳ Регистрация...' : '🚀 Зарегистрироваться' }}
          </button>

          <div class="auth-link">
            Уже есть аккаунт? 
            <a (click)="goToLogin()" class="link">Войдите здесь</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .auth-card {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      width: 100%;
      max-width: 400px;
    }

    .auth-card h2 {
      text-align: center;
      margin-bottom: 30px;
      color: #333;
      font-size: 1.8em;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #555;
    }

    .form-group input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 16px;
      box-sizing: border-box;
    }

    .form-group input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
    }

    .form-group small {
      color: #666;
      font-size: 0.8em;
    }

    .error-message {
      background: #fee;
      color: #c33;
      padding: 10px;
      border-radius: 4px;
      margin: 15px 0;
      text-align: center;
    }

    .success-message {
      background: #efe;
      color: #363;
      padding: 10px;
      border-radius: 4px;
      margin: 15px 0;
      text-align: center;
    }

    .auth-button {
      width: 100%;
      padding: 12px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      margin-top: 10px;
    }

    .auth-button:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .auth-button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .auth-link {
      text-align: center;
      margin-top: 20px;
      color: #666;
    }

    .link {
      color: #667eea;
      cursor: pointer;
      text-decoration: underline;
    }

    .link:hover {
      color: #5a6fd8;
    }
  `]
})
export class RegisterComponent {
  user = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  isLoading = false;
  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    if (this.user.password !== this.user.confirmPassword) {
      this.error = 'Пароли не совпадают';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.success = '';

    this.authService.register(
      this.user.email,
      this.user.password,
      this.user.firstName,
      this.user.lastName
    ).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.success = response.message;
        
        // Через 2 секунды переходим на логин
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        this.error = error.error?.errors?.[0]?.description || 'Ошибка регистрации';
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}