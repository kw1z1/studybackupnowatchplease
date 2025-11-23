import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>🔐 Вход в систему</h2>
        
        <form #loginForm="ngForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label>Email *</label>
            <input type="email" [(ngModel)]="credentials.email" name="email" required>
          </div>

          <div class="form-group">
            <label>Пароль *</label>
            <input type="password" [(ngModel)]="credentials.password" name="password" required>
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

          <button type="submit" class="auth-button" [disabled]="isLoading || !loginForm.form.valid">
            {{ isLoading ? '⏳ Вход...' : '🚀 Войти' }}
          </button>

          <div class="test-credentials">
            <strong>Тестовые данные:</strong>
            <br>Email: admin@sportshop.ru
            <br>Пароль: 123
          </div>

          <div class="auth-link">
            Нет аккаунта? 
            <a (click)="goToRegister()" class="link">Зарегистрируйтесь здесь</a>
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

    .test-credentials {
      background: #f0f8ff;
      border: 1px solid #667eea;
      border-radius: 6px;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
      font-size: 0.9em;
      color: #555;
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
export class LoginComponent {
  credentials = {
    email: 'admin@sportshop.ru',
    password: '123'
  };

  isLoading = false;
  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    this.isLoading = true;
    this.error = '';
    this.success = '';

    this.authService.login(
      this.credentials.email,
      this.credentials.password
    ).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.success = response.message;
        
        // Через 1 секунду переходим на главную
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1000);
      },
      error: (error) => {
        this.isLoading = false;
        this.error = error.error?.error || 'Ошибка входа';
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}