import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  color: string;
  forChildren: boolean;
  sport1: string;
  sport2: string;
  sport3: string;
}

@Component({
  selector: 'app-add-product-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>🎨 Создать новый товар</h3>
          <button class="close-btn" (click)="close()">×</button>
        </div>

        <form #productForm="ngForm" (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Название товара *</label>
            <input type="text" [(ngModel)]="newProduct.name" name="name" required 
                   placeholder="Футбольный мяч">
          </div>

          <div class="form-group">
            <label>Цена (₽) *</label>
            <input type="number" [(ngModel)]="newProduct.price" name="price" 
                   required min="1" placeholder="1500">
          </div>

          <div class="form-group">
            <label>Ссылка на изображение</label>
            <input type="url" [(ngModel)]="newProduct.image" name="image"
                   placeholder="https://via.placeholder.com/150?text=Товар">
          </div>

          <div class="form-group">
            <label>Цвет</label>
            <select [(ngModel)]="newProduct.color" name="color" class="color-select">
              <option value="">Выберите цвет</option>
              <option value="красный">🔴 Красный</option>
              <option value="синий">🔵 Синий</option>
              <option value="зеленый">🟢 Зеленый</option>
              <option value="желтый">🟡 Желтый</option>
              <option value="черный">⚫ Черный</option>
              <option value="белый">⚪ Белый</option>
            </select>
          </div>

          <div class="form-group">
            <label>Категории спорта</label>
            <div class="sports-inputs">
              <input type="text" [(ngModel)]="newProduct.sport1" name="sport1" 
                     placeholder="Футбол" class="sport-input">
              <input type="text" [(ngModel)]="newProduct.sport2" name="sport2" 
                     placeholder="Баскетбол" class="sport-input">
              <input type="text" [(ngModel)]="newProduct.sport3" name="sport3" 
                     placeholder="Теннис" class="sport-input">
            </div>
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="newProduct.forChildren" name="forChildren">
              <span class="checkmark"></span>
              🧒 Товар для детей
            </label>
          </div>

          @if (error) {
            <div class="error-message">
              ❌ {{ error }}
            </div>
          }

          <div class="form-actions">
            <button type="button" class="btn-cancel" (click)="close()">❌ Отмена</button>
            <button type="submit" class="btn-submit" [disabled]="!productForm.form.valid || isLoading">
              {{ isLoading ? '⏳ Создание...' : '✅ Создать товар' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
      backdrop-filter: blur(5px);
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      padding: 0;
      max-width: 500px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      animation: modalAppear 0.3s ease-out;
    }

    @keyframes modalAppear {
      from {
        opacity: 0;
        transform: scale(0.9) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      border-bottom: 1px solid #e9ecef;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px 12px 0 0;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 1.4rem;
    }

    .close-btn {
      background: rgba(255,255,255,0.2);
      color: white;
      border: none;
      font-size: 24px;
      cursor: pointer;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    }

    .close-btn:hover {
      background: rgba(255,255,255,0.3);
      transform: rotate(90deg);
    }

    .modal-form {
      padding: 24px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }

    .form-group input, .color-select {
      width: 100%;
      padding: 12px;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 14px;
      transition: all 0.3s ease;
      background: white;
    }

    .form-group input:focus, .color-select:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .color-select {
      cursor: pointer;
    }

    .sports-inputs {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .sport-input {
      margin-bottom: 0;
    }

    .checkbox-group {
      margin: 25px 0;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      font-weight: 500;
      color: #555;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .checkbox-label:hover {
      background: #e9ecef;
    }

    .checkbox-label input {
      display: none;
    }

    .checkmark {
      width: 20px;
      height: 20px;
      border: 2px solid #ddd;
      border-radius: 4px;
      position: relative;
      transition: all 0.3s ease;
    }

    .checkbox-label input:checked + .checkmark {
      background: #667eea;
      border-color: #667eea;
    }

    .checkbox-label input:checked + .checkmark::after {
      content: '✓';
      position: absolute;
      color: white;
      font-size: 14px;
      font-weight: bold;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .error-message {
      background: #fee;
      color: #c33;
      padding: 12px;
      border-radius: 6px;
      margin: 15px 0;
      text-align: center;
      border: 1px solid #f5c6cb;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 25px;
      padding-top: 20px;
      border-top: 1px solid #e9ecef;
    }

    .btn-cancel, .btn-submit {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .btn-cancel {
      background: #6c757d;
      color: white;
    }

    .btn-cancel:hover {
      background: #5a6268;
      transform: translateY(-1px);
    }

    .btn-submit {
      background: #28a745;
      color: white;
    }

    .btn-submit:hover:not(:disabled) {
      background: #218838;
      transform: translateY(-1px);
    }

    .btn-submit:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    @media (max-width: 768px) {
      .modal-content {
        margin: 10px;
        max-width: none;
      }
      
      .form-actions {
        flex-direction: column;
      }
      
      .btn-cancel, .btn-submit {
        width: 100%;
      }
    }
  `]
})
export class AddProductModalComponent {
  @Output() productAdded = new EventEmitter<Product>();
  @Output() closed = new EventEmitter<void>();

  newProduct: Product = {
    id: 0,
    name: '',
    price: 0,
    image: 'https://via.placeholder.com/150?text=Товар',
    color: '',
    forChildren: false,
    sport1: '',
    sport2: '',
    sport3: ''
  };

  isLoading = false;
  error = '';

  onSubmit() {
    if (this.newProduct.name && this.newProduct.price > 0) {
      this.isLoading = true;
      this.error = '';

      // Имитация загрузки
      setTimeout(() => {
        this.productAdded.emit({...this.newProduct});
        this.isLoading = false;
        this.close();
      }, 1000);
    } else {
      this.error = 'Заполните обязательные поля (название и цена)';
    }
  }

  close() {
    this.closed.emit();
  }
}